#!/bin/bash
# Opens the Android app that was just built in the emulator that is running, waits for the line the app
# writes when its first screen is up (see src/native.js), takes a picture of the screen and keeps the log.
# It fails when the app does not come up, comes up without one of its three plugins, or reports an error.
#   open-android.sh <the built .apk> <folder for the picture and the log>
set -euo pipefail
APK="$1"; OUT="$2"
ID=$(node -p "require('$(cd "$(dirname "$0")/.." && pwd)/capacitor.config.json').appId")
mkdir -p "$OUT"

adb install -r "$APK"
adb logcat -c
adb shell monkey -p "$ID" -c android.intent.category.LAUNCHER 1 > /dev/null
for _ in $(seq 1 90); do adb logcat -d -s 'Capacitor/Console:V' | grep -q 'Ascend 66 is up' && break; sleep 2; done
sleep 5                                                    # the opening animation of the first screen
adb exec-out screencap -p > "$OUT/android.png"
adb logcat -d -s 'Capacitor:V' 'Capacitor/Console:V' 'Capacitor/Plugin:V' 'AndroidRuntime:E' > "$OUT/android.log" || true

echo "---- what the app wrote ----"
cat "$OUT/android.log"
echo "----"
if ! grep -q 'Ascend 66 is up: version [0-9a-f]\{10\}, android, with Haptics, Filesystem, Share' "$OUT/android.log"; then
  echo "::error::The Android app did not report that its first screen came up with its three plugins."; exit 1
fi
if grep -q 'E Capacitor/Console\|FATAL EXCEPTION' "$OUT/android.log"; then
  echo "::error::The Android app reported an error while it started."; exit 1
fi
echo "The Android app opened: $(grep -o 'Ascend 66 is up.*' "$OUT/android.log" | head -1)"
