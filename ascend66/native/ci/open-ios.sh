#!/bin/bash
# Opens the iPhone app that was just built in a simulator, waits for the line the app writes when its first
# screen is up (see src/native.js), takes a picture of the screen and keeps what the app wrote.
# It fails when the app does not come up, comes up without one of its three plugins, or reports an error.
#   open-ios.sh <the built App.app> <folder for the picture and the log> <id of the simulator>
set -euo pipefail
APP="$1"; OUT="$2"; PHONE="$3"
mkdir -p "$OUT"
ID=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")

xcrun simctl boot "$PHONE" 2>/dev/null || true
xcrun simctl bootstatus "$PHONE" -b
xcrun simctl install "$PHONE" "$APP"

# The app writes with print(), which holds its lines back unless it writes to a terminal: so it gets one,
# and is told not to hold anything back.
SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --console-pty "$PHONE" "$ID" > "$OUT/iphone.log" 2>&1 &
for _ in $(seq 1 90); do grep -q 'Ascend 66 is up' "$OUT/iphone.log" && break; sleep 2; done
sleep 5                                                    # the opening animation of the first screen
xcrun simctl io "$PHONE" screenshot "$OUT/iphone.png"
xcrun simctl terminate "$PHONE" "$ID" || true
node "$(dirname "$0")/show-picture.js" "$OUT/iphone.png" iphone || echo "::warning::No small copy of the picture could be written into the log."

echo "---- what the app wrote ----"
cat "$OUT/iphone.log"
echo "----"
if ! grep -q 'Ascend 66 is up: version [0-9a-f]\{10\}, ios, with Haptics, Filesystem, Share' "$OUT/iphone.log"; then
  echo "::error::The iPhone app did not report that its first screen came up with its three plugins."; exit 1
fi
if grep -q 'STARTUP JS ERROR\|\[error\]\|WebView failed\|FATAL ERROR' "$OUT/iphone.log"; then
  echo "::error::The iPhone app reported an error while it started."; exit 1
fi
echo "The iPhone app opened: $(grep -o 'Ascend 66 is up.*' "$OUT/iphone.log" | head -1)"
