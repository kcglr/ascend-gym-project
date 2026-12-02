#!/bin/bash
# The steps that send the iPhone app to TestFlight, for the build on GitHub (.github/workflows/native.yml,
# which also says what the repository has to hold for this). One step per call:
#   testflight.sh key       writes the App Store Connect key to the place Apple's tools look in
#   testflight.sh ask       asks Apple whether it takes the key, and whether the app exists under its identifier
#   testflight.sh register  registers the app's identifier in the developer account, when it is not there yet
#   testflight.sh testers   gives the app an internal tester group, when it has none, with the account's users in it
#   testflight.sh report    asks Apple what TestFlight has: the builds and their states, the tester groups and
#                           the builds in each, and what the account holds for signing. It only reads
#   testflight.sh archive   builds the app for real phones, with a build number made of the date and time
#   testflight.sh sign      lets Apple sign it with the certificate it keeps for the team, and makes the .ipa
#   testflight.sh check     looks at the signature Apple put on it, the way App Store Connect will. When Apple's
#                           signing got the team's name wrong in it, it says so to the steps after it (RESIGN=yes)
#   testflight.sh own       signs the app again with a certificate made for this build (own-certificate.js says
#                           what that leaves in the developer account), and checks that signature. When it fails
#                           after the certificate was made, it takes the certificate away again. It does
#                           nothing but stop unless ALLOWED is "yes", which the workflow sets from the owner's switch
#   testflight.sh send      sends the .ipa to App Store Connect, where it shows up in TestFlight
#   testflight.sh publish   (after "own" with KIND=adhoc) puts the .ipa and its manifest on a pre-release of the
#                           repository and prints the link that installs it on the registered iPhones
#   testflight.sh forget    removes the key again
# The app is built without a certificate on the machine and signed only in the "sign" step, so a run leaves
# no new certificate behind in the developer account. The one exception is "own", which runs only when the
# signature of that step fails its check.
# Reads TEAM, KEY_ID, ISSUER_ID and, for "key", PRIVATE_KEY from the environment.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)" # whole, so that node finds a file beside this script wherever the job stands
PROJECT="$(cd "$HERE/../ios/App" && pwd)"
WORK="${RUNNER_TEMP:-/tmp}/testflight"
KEYS="$HOME/.appstoreconnect/private_keys"
# A space or a line end that came along when a value was pasted is taken off.
for name in TEAM KEY_ID ISSUER_ID; do
  if [ -n "${!name:-}" ]; then printf -v "$name" '%s' "$(printf '%s' "${!name}" | tr -d '[:space:]')"; fi
done

# What Xcode printed, with the ids, the name on a certificate and anything like a pass taken out: this log can
# be read by anyone.
shown() {
  sed -E -e "s/${TEAM:-@no team@}/(team)/g" -e "s/${KEY_ID:-@no key id@}/(key id)/g" -e "s/${ISSUER_ID:-@no issuer@}/(issuer id)/g" \
    -e 's/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/(pass)/g' -e 's/(Bearer|Authorization:?) +[^ ]+/\1 (hidden)/g' \
    -e 's/((Apple|iPhone|iOS) (Distribution|Development)): [^("]*/\1: (name) /g' | cut -c1-600
}
# Xcode's short notes about an export that failed. Only the short ones: the long ones can name the people of the team.
notes() {
  local dir; dir="$(sed -n 's/.*Created bundle at path "\(.*\.xcdistributionlogs\)".*/\1/p' "$1" | head -1)"
  if [ -n "$dir" ] && [ -s "$dir/IDEDistribution.critical.log" ]; then echo "--- Xcode's short notes (the last 40 lines) ---"; tail -40 "$dir/IDEDistribution.critical.log" | shown; fi
}

need() {
  for name in "$@"; do
    if [ -z "${!name:-}" ]; then
      echo "::error::$name is missing. The top of .github/workflows/native.yml lists what the repository needs for TestFlight."
      exit 1
    fi
  done
}

case "${1:-}" in
  key)
    need TEAM KEY_ID ISSUER_ID PRIVATE_KEY
    # The three ids have fixed shapes. One that looks different is said here, without the value, and the run
    # goes on: Apple's answer decides.
    odd() { echo "::warning::$1 does not look like $2. If Apple refuses the key further down, look at this value first."; }
    TEN='^[A-Z0-9]{10}$'; GROUPS5='^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$'
    [[ "$TEAM" =~ $TEN ]] || odd APPLE_TEAM_ID "a team id (ten capital letters and digits, it has ${#TEAM} characters)"
    [[ "$KEY_ID" =~ $TEN ]] || odd APPSTORE_KEY_ID "a key id (ten capital letters and digits, it has ${#KEY_ID} characters)"
    [[ "$ISSUER_ID" =~ $GROUPS5 ]] || odd APPSTORE_ISSUER_ID "an issuer id (36 characters in five groups, it has ${#ISSUER_ID} characters)"
    mkdir -p "$KEYS"
    # p8.js checks that the secret is a key and writes it as the file Apple's tools want. It never prints the key.
    if ! (umask 077; node "$HERE/p8.js" > "$KEYS/AuthKey_$KEY_ID.p8"); then rm -f "$KEYS/AuthKey_$KEY_ID.p8"; exit 1; fi
    echo "The key is in place."
    ;;

  ask)
    need TEAM KEY_ID ISSUER_ID
    node "$HERE/ask-apple.js"
    ;;

  report|register|testers)
    need TEAM KEY_ID ISSUER_ID
    node "$HERE/ask-apple.js" "$1"
    ;;

  archive)
    need TEAM
    mkdir -p "$WORK"
    xcodebuild -version
    # The packages are fetched first, with more than one try, and into a folder a build before this one in
    # the same job may have filled already.
    PACKAGES="${RUNNER_TEMP:-/tmp}/packages"
    bash "$HERE/resolve-packages.sh" "$PACKAGES"
    xcodebuild archive -quiet \
      -project "$PROJECT/App.xcodeproj" -scheme App -configuration Release \
      -destination 'generic/platform=iOS' \
      -archivePath "$WORK/App.xcarchive" -derivedDataPath "$WORK/derived" \
      -clonedSourcePackagesDirPath "$PACKAGES" \
      DEVELOPMENT_TEAM="$TEAM" CODE_SIGN_STYLE=Automatic CODE_SIGN_IDENTITY=- AD_HOC_CODE_SIGNING_ALLOWED=YES \
      CURRENT_PROJECT_VERSION="$(date -u +%y%m%d%H%M)"
    INFO="$WORK/App.xcarchive/Info.plist"
    echo "Built $(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleIdentifier' "$INFO")," \
         "version $(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleShortVersionString' "$INFO")," \
         "build $(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleVersion' "$INFO")"
    # What the store looks for inside the app: the privacy file, the icon, and the page with its pictures.
    BUILT="$WORK/App.xcarchive/Products/Applications/App.app"
    plutil -lint "$BUILT/PrivacyInfo.xcprivacy"
    ls "$BUILT" | grep -q '^AppIcon' || { echo "::error::The built app carries no icon."; exit 1; }
    [ -f "$BUILT/public/index.html" ] || { echo "::error::The built app does not carry its page."; exit 1; }
    codesign -dv "$BUILT" 2>&1 | grep -E 'Identifier|Signature|TeamIdentifier' || true
    du -sh "$BUILT" | awk '{ print "The app is " $1 " before Apple signs and packs it." }'
    ;;

  sign)
    need TEAM KEY_ID ISSUER_ID
    cat > "$WORK/export.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>export</string>
  <key>teamID</key><string>$TEAM</string>
  <key>signingStyle</key><string>automatic</string>
  <key>manageAppVersionAndBuildNumber</key><false/>
  <key>uploadSymbols</key><true/>
</dict>
</plist>
PLIST
    # Xcode says little when the signing fails ("No Account for Team") and keeps the reasons in a folder of
    # notes. On a failure its short notes are shown.
    if ! xcodebuild -exportArchive \
      -archivePath "$WORK/App.xcarchive" -exportOptionsPlist "$WORK/export.plist" -exportPath "$WORK/out" \
      -allowProvisioningUpdates \
      -authenticationKeyPath "$KEYS/AuthKey_$KEY_ID.p8" -authenticationKeyID "$KEY_ID" -authenticationKeyIssuerID "$ISSUER_ID" \
      > "$WORK/export.log" 2>&1; then
      shown < "$WORK/export.log"
      notes "$WORK/export.log"
      echo "::error::Apple did not sign the app. The lines above say why."
      exit 1
    fi
    shown < "$WORK/export.log"
    ls -l "$WORK/out"
    ;;

  check)
    IPA="$(find "$WORK/out" -maxdepth 1 -name '*.ipa' | head -1)"
    if [ -z "$IPA" ]; then echo "::error::The signing step left no .ipa file to look at."; exit 1; fi
    rm -rf "$WORK/look"; mkdir -p "$WORK/look"
    unzip -q "$IPA" -d "$WORK/look"
    BUILT="$(find "$WORK/look/Payload" -maxdepth 1 -name '*.app' | head -1)"
    code=0; node "$HERE/check-signature.js" "$BUILT" "$WORK/out/DistributionSummary.plist" || code=$?
    if [ "$code" = 0 ]; then exit 0; fi
    if [ "$code" = 3 ] && [ "${2:-}" != final ]; then
      echo "::warning::Apple's cloud signing wrote the team's name into the signature in other bytes than the certificate has, so App Store Connect would refuse this upload. The app is signed again with a certificate made for this build."
      echo "RESIGN=yes" >> "${GITHUB_ENV:-/dev/null}"
      exit 0
    fi
    echo "::error::The signature on the app is not one App Store Connect takes. The lines above say what is wrong with it."
    exit 1
    ;;

  own)
    need TEAM KEY_ID ISSUER_ID
    # This step makes a certificate and a profile in the developer account, so it runs only where the owner
    # has switched it on (the workflow says how and sets ALLOWED).
    if [ "${ALLOWED:-no}" != yes ]; then
      echo "::error::Apple's cloud signing wrote the team's name wrong into the signature, and the way around it is switched off. It would make a certificate and a profile in the developer account for each build (ascend66/native/ci/own-certificate.js says exactly what). The owner switches it on with the repository variable BUILD_CERTIFICATE set to allowed, or for one pull request with the label build-certificate."
      exit 1
    fi
    ID="$(node -p "require('$HERE/../capacitor.config.json').appId")"
    OWN="$WORK/own"; KEYCHAIN="$WORK/own.keychain-db"
    SSL=/usr/bin/openssl # the Mac's own: the keychain can read the .p12 it writes, which is not so for every newer one
    rm -rf "$OWN"; (umask 077; mkdir -p "$OWN")
    # A new private key, which never leaves this machine, and the request for a certificate to go with it.
    if ! (umask 077; "$SSL" req -new -newkey rsa:2048 -nodes -keyout "$OWN/own.key" -out "$OWN/own.csr" -subj "/CN=Better by Day build/C=US" > "$OWN/req.log" 2>&1); then
      tail -5 "$OWN/req.log"; echo "::error::The request for a certificate could not be made."; exit 1
    fi
    # KIND=adhoc: an Ad Hoc profile with the iPhones registered in the account, for installing from a link.
    KIND="${KIND:-store}"
    node "$HERE/own-certificate.js" make "$OWN" "$KIND"
    # From here on the account holds a certificate and a profile of this build. If this step does not reach its
    # end, they are of no use to anyone, and are taken away again at once.
    trap 'if [ "$?" != 0 ]; then node "$HERE/own-certificate.js" undo "$OWN" || true; fi' EXIT
    PROFILE="$(node -p "require('$OWN/own.json').name")"; UUID="$(node -p "require('$OWN/own.json').uuid")"
    # Key and certificate go into a keychain of this build's own, which "forget" deletes.
    PW="$(uuidgen)"
    "$SSL" x509 -inform DER -in "$OWN/own.cer" -out "$OWN/own.pem"
    (umask 077; "$SSL" pkcs12 -export -inkey "$OWN/own.key" -in "$OWN/own.pem" -out "$OWN/own.p12" -passout "pass:$PW" -name "Better by Day build")
    security delete-keychain "$KEYCHAIN" > /dev/null 2>&1 || true
    security create-keychain -p "$PW" "$KEYCHAIN"
    security set-keychain-settings -lut 3600 "$KEYCHAIN"
    security unlock-keychain -p "$PW" "$KEYCHAIN"
    security import "$OWN/own.p12" -k "$KEYCHAIN" -P "$PW" -T /usr/bin/codesign -T /usr/bin/security > /dev/null
    security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$PW" "$KEYCHAIN" > /dev/null
    # shellcheck disable=SC2046
    security list-keychains -d user -s "$KEYCHAIN" $(security list-keychains -d user | tr -d '"')
    rm -f "$OWN/own.key" "$OWN/own.p12" "$OWN/own.pem"
    # A certificate counts only with Apple's certificate above it. The machines of GitHub have that one; if this
    # one does not, it is fetched from Apple.
    usable() { security find-identity -v -p codesigning "$KEYCHAIN" | grep -c 'Distribution' || true; }
    if [ "$(usable)" = 0 ]; then
      for g in G3 G6 G2 G4 G5; do
        if curl -fsSL --max-time 30 "https://www.apple.com/certificateauthority/AppleWWDRCA$g.cer" -o "$OWN/wwdr-$g.cer"; then security import "$OWN/wwdr-$g.cer" -k "$KEYCHAIN" > /dev/null 2>&1 || true; fi
      done
    fi
    echo "The keychain of this build holds $(usable) usable signing certificate with its key."
    for dir in "$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles" "$HOME/Library/MobileDevice/Provisioning Profiles"; do
      mkdir -p "$dir"; cp "$OWN/own.mobileprovision" "$dir/$UUID.mobileprovision"
    done
    cat > "$WORK/export-own.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key><string>$([ "$KIND" = adhoc ] && echo release-testing || echo app-store-connect)</string>
  <key>destination</key><string>export</string>
  <key>teamID</key><string>$TEAM</string>
  <key>signingStyle</key><string>manual</string>
  <key>signingCertificate</key><string>Apple Distribution</string>
  <key>provisioningProfiles</key><dict><key>$ID</key><string>$PROFILE</string></dict>
  <key>manageAppVersionAndBuildNumber</key><false/>
  <key>uploadSymbols</key><true/>
</dict>
</plist>
PLIST
    rm -rf "$WORK/out"
    if ! xcodebuild -exportArchive \
      -archivePath "$WORK/App.xcarchive" -exportOptionsPlist "$WORK/export-own.plist" -exportPath "$WORK/out" \
      > "$WORK/export.log" 2>&1; then
      shown < "$WORK/export.log"
      notes "$WORK/export.log"
      echo "::error::The app could not be signed with the certificate made for this build. The lines above say why."
      exit 1
    fi
    shown < "$WORK/export.log"
    ls -l "$WORK/out"
    bash "$0" check final
    ;;

  send)
    need KEY_ID ISSUER_ID
    IPA="$(find "$WORK/out" -maxdepth 1 -name '*.ipa' | head -1)"
    if [ -z "$IPA" ]; then echo "::error::The signing step left no .ipa file to send."; exit 1; fi
    xcrun altool --upload-app --type ios --file "$IPA" --apiKey "$KEY_ID" --apiIssuer "$ISSUER_ID"
    echo "Sent. The build shows up in TestFlight once Apple has processed it, usually within half an hour."
    ;;

  publish)
    need HEAD_SHA GH_TOKEN
    IPA="$(find "$WORK/out" -maxdepth 1 -name '*.ipa' | head -1)"
    if [ -z "$IPA" ]; then echo "::error::The signing step left no .ipa file to publish."; exit 1; fi
    INFO="$WORK/App.xcarchive/Info.plist"
    ID="$(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleIdentifier' "$INFO")"
    VERSION="$(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleShortVersionString' "$INFO")"
    BUILD="$(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleVersion' "$INFO")"
    TAG="install-$BUILD"; NAME="BetterByDay-$BUILD.ipa"
    BASE="https://github.com/$GITHUB_REPOSITORY/releases/download/$TAG"
    cp "$IPA" "$WORK/$NAME"
    # The file iOS reads when the link is opened in Safari: where the app is, and what it is.
    cat > "$WORK/manifest.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>items</key>
  <array>
    <dict>
      <key>assets</key>
      <array><dict><key>kind</key><string>software-package</string><key>url</key><string>$BASE/$NAME</string></dict></array>
      <key>metadata</key>
      <dict>
        <key>bundle-identifier</key><string>$ID</string>
        <key>bundle-version</key><string>$VERSION</string>
        <key>kind</key><string>software</string>
        <key>title</key><string>Better by Day</string>
      </dict>
    </dict>
  </array>
</dict>
</plist>
PLIST
    plutil -lint "$WORK/manifest.plist"
    LINK="itms-services://?action=download-manifest&url=$BASE/manifest.plist"
    gh release create "$TAG" "$WORK/$NAME" "$WORK/manifest.plist" --repo "$GITHUB_REPOSITORY" --target "$HEAD_SHA" --prerelease \
      --title "Better by Day $VERSION ($BUILD), for the registered iPhones" \
      --notes "Installs only on the iPhones registered in the developer account. On such an iPhone, paste this into Safari's address bar: $LINK"
    echo "Install link (paste it into Safari on a registered iPhone): $LINK"
    ;;

  forget)
    rm -rf "$KEYS" "$WORK/own"
    if [ -e "$WORK/own.keychain-db" ]; then security delete-keychain "$WORK/own.keychain-db" || true; fi
    ;;

  *)
    echo "Use: testflight.sh key | ask | register | testers | report | archive | sign | check | own | send | publish | forget"; exit 2 ;;
esac
