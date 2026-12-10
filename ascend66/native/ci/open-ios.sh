#!/bin/bash
# Opens the iPhone app that was just built in a simulator, waits for the line the app writes when its first
# screen is up (see src/native.js), takes a picture of the screen and keeps what the app wrote.
# Then it puts a copy of a save into the app's own folder and opens the app again: the app must take the save
# back, open on that journey, and write its own copy.
# It fails when the app does not carry its privacy file, does not come up, comes up without one of its three
# plugins, reports an error, or does not take the save back.
#   open-ios.sh <the built App.app> <folder for the pictures and the logs> <id of the simulator>
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APP="$1"; OUT="$2"; PHONE="$3"
mkdir -p "$OUT"
ID=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")

# Apple asks every app to carry a file that says which of the phone's protected features it touches and why.
# An upload without it is turned away, so a build that lost the file fails here already.
if ! plutil -lint "$APP/PrivacyInfo.xcprivacy"; then
  echo "::error::The built iPhone app does not carry its privacy file (ios/App/App/PrivacyInfo.xcprivacy)."; exit 1
fi

# iOS asks "Open in ...?" before a link from outside opens an app, and on a simulator nobody is there to tap Open.
# The answer is written into the simulator's own settings before it starts, as if Open had been tapped once
# (the link check at the end of this script needs it).
APPROVE="$HOME/Library/Developer/CoreSimulator/Devices/$PHONE/data/Library/Preferences/com.apple.launchservices.schemeapproval"
mkdir -p "$(dirname "$APPROVE")"
defaults write "$APPROVE" "com.apple.CoreSimulator.CoreSimulatorBridge-->betterbyday" -string "$ID"
xcrun simctl boot "$PHONE" 2>/dev/null || true
xcrun simctl bootstatus "$PHONE" -b
xcrun simctl install "$PHONE" "$APP"

# The app writes with print(), which holds its lines back unless it writes to a terminal: so it gets one,
# and is told not to hold anything back.
open_app() {   # open_app <name>: starts the app, waits for its line, takes the picture <name>.png, stops the app
  SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --console-pty "$PHONE" "$ID" > "$OUT/$1.log" 2>&1 &
  for _ in $(seq 1 90); do grep -q 'Ascend 66 is up' "$OUT/$1.log" && break; sleep 2; done
  sleep "$2"                                               # the opening animation, and what the app writes after it
  xcrun simctl io "$PHONE" screenshot "$OUT/$1.png"
  xcrun simctl terminate "$PHONE" "$ID" || true
  node "$HERE/show-picture.js" "$OUT/$1.png" "$1" || echo "::warning::No small copy of the picture $1 could be written into the log."
  echo "---- what the app wrote ($1) ----"
  cat "$OUT/$1.log"
  echo "----"
  if ! grep -q 'Ascend 66 is up: version [0-9a-f]\{10\}, ios, with Haptics, Filesystem, Share' "$OUT/$1.log"; then
    echo "::error::The iPhone app did not report that its first screen came up with its three plugins ($1)."; exit 1
  fi
  if grep -q 'STARTUP JS ERROR\|\[error\]\|WebView failed\|FATAL ERROR' "$OUT/$1.log"; then
    echo "::error::The iPhone app reported an error while it started ($1)."; exit 1
  fi
}

open_app iphone 5
if grep -q 'took its save back' "$OUT/iphone.log"; then
  echo "::error::A fresh install of the iPhone app says it took a save back."; exit 1
fi
echo "The iPhone app opened: $(grep -o 'Ascend 66 is up.*' "$OUT/iphone.log" | head -1)"

# ---- the second copy of the save ----
# The app keeps a copy of the save in its own folder, because a phone may clear the storage of a web view, and
# takes it back at the start when web storage is empty (src/native.js). This install has saved nothing yet, so
# its web storage is empty: a copy is put into its folder, and the next start must open on that journey. The
# copy is written in a way the app itself never writes, so the app then writes its own into the second file.
LIBRARY="$(xcrun simctl get_app_container "$PHONE" "$ID" data)/Library"
node "$HERE/make-copy.js" > "$LIBRARY/ascend66-save-a.json"
open_app iphone-again 8
echo "---- the app's own folder ----"
ls -l "$LIBRARY"
if ! grep -q 'Ascend 66 took its save back' "$OUT/iphone-again.log"; then
  echo "::error::The iPhone app did not take the save back from its own folder."; exit 1
fi
if ! node -e 'const m = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); const s = JSON.parse(m.save); if (!(m.n > 1) || s.name !== "Mika" || /\n/.test(m.save)) { console.error(JSON.stringify({ n: m.n, name: s.name })); process.exit(1); }' "$LIBRARY/ascend66-save-b.json"; then
  echo "::error::The iPhone app did not write its own copy of the save into its folder."; exit 1
fi
echo "The iPhone app took its save back from its own folder and wrote its own copy."

# ---- the rep counter from outside the app (A-125) ----
# A link betterbyday://count, which is also where the icon's menu, Siri and the Action Button lead, reaches the page of
# a running app: the page writes that it was asked.
SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --console-pty "$PHONE" "$ID" > "$OUT/iphone-count.log" 2>&1 &
for _ in $(seq 1 90); do grep -q 'Ascend 66 is up' "$OUT/iphone-count.log" && break; sleep 2; done
sleep 4
xcrun simctl openurl "$PHONE" "betterbyday://count" || echo "::warning::The simulator would not open the link."
for _ in $(seq 1 15); do grep -q 'Asked from outside: count' "$OUT/iphone-count.log" && break; sleep 2; done
sleep 2
xcrun simctl io "$PHONE" screenshot "$OUT/iphone-count.png"
xcrun simctl terminate "$PHONE" "$ID" || true
node "$HERE/show-picture.js" "$OUT/iphone-count.png" iphone-count || echo "::warning::No small copy of the picture iphone-count could be written into the log."
echo "---- what the app wrote (iphone-count) ----"; cat "$OUT/iphone-count.log"; echo "----"
if ! grep -q 'Asked from outside: count' "$OUT/iphone-count.log"; then
  echo "::error::The link betterbyday://count did not reach the page of the running iPhone app."; exit 1
fi
echo "The link betterbyday://count reached the page: $(grep -o 'Asked from outside: count.*' "$OUT/iphone-count.log" | head -1)"
sleep 5                                                    # the runner gets the time to take in the last lines
