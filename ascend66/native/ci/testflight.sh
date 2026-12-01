#!/bin/bash
# The steps that send the iPhone app to TestFlight, for the build on GitHub (.github/workflows/native.yml,
# which also says what the repository has to hold for this). One step per call:
#   testflight.sh key       writes the App Store Connect key to the place Apple's tools look in
#   testflight.sh archive   builds the app for real phones, with a build number made of the date and time
#   testflight.sh sign      lets Apple sign it with the certificate it keeps for the team, and makes the .ipa
#   testflight.sh send      sends the .ipa to App Store Connect, where it shows up in TestFlight
#   testflight.sh forget    removes the key again
# The app is built without a certificate on the machine and signed only in the "sign" step, so a run leaves
# no new certificate behind in the developer account.
# Reads TEAM, KEY_ID, ISSUER_ID and, for "key", PRIVATE_KEY from the environment.
set -euo pipefail
PROJECT="$(cd "$(dirname "$0")/../ios/App" && pwd)"
WORK="${RUNNER_TEMP:-/tmp}/testflight"
KEYS="$HOME/.appstoreconnect/private_keys"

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
    case "$PRIVATE_KEY" in
      *"BEGIN PRIVATE KEY"*) ;;
      *) echo "::error::APPSTORE_PRIVATE_KEY is not the text of a .p8 file: the line BEGIN PRIVATE KEY is not in it."; exit 1 ;;
    esac
    mkdir -p "$KEYS"
    (umask 077; printf '%s\n' "$PRIVATE_KEY" > "$KEYS/AuthKey_$KEY_ID.p8")
    ;;

  archive)
    need TEAM
    mkdir -p "$WORK"
    xcodebuild -version
    xcodebuild archive -quiet \
      -project "$PROJECT/App.xcodeproj" -scheme App -configuration Release \
      -destination 'generic/platform=iOS' \
      -archivePath "$WORK/App.xcarchive" -derivedDataPath "$WORK/derived" \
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
    xcodebuild -exportArchive \
      -archivePath "$WORK/App.xcarchive" -exportOptionsPlist "$WORK/export.plist" -exportPath "$WORK/out" \
      -allowProvisioningUpdates \
      -authenticationKeyPath "$KEYS/AuthKey_$KEY_ID.p8" -authenticationKeyID "$KEY_ID" -authenticationKeyIssuerID "$ISSUER_ID"
    ls -l "$WORK/out"
    ;;

  send)
    need KEY_ID ISSUER_ID
    IPA="$(find "$WORK/out" -maxdepth 1 -name '*.ipa' | head -1)"
    if [ -z "$IPA" ]; then echo "::error::The signing step left no .ipa file to send."; exit 1; fi
    xcrun altool --upload-app --type ios --file "$IPA" --apiKey "$KEY_ID" --apiIssuer "$ISSUER_ID"
    echo "Sent. The build shows up in TestFlight once Apple has processed it, usually within half an hour."
    ;;

  forget)
    rm -rf "$KEYS"
    ;;

  *)
    echo "Use: testflight.sh key | archive | sign | send | forget"; exit 2 ;;
esac
