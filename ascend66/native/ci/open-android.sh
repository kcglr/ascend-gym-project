#!/bin/bash
# Opens the Android app that was just built in the emulator that is running, waits for the line the app
# writes when its first screen is up (see src/native.js), asks the page what its first screen looks like,
# takes pictures of the screen and keeps the log.
# It fails when the app does not come up, comes up without one of its three plugins, reports an error, or
# is no longer the app in front at the end.
# The phone's log is written to a file as it comes, so it is still there if the emulator itself stops.
#   open-android.sh <the built .apk> <folder for the pictures and the log>
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APK="$1"; OUT="$2"
ID=$(node -p "require('$HERE/../capacitor.config.json').appId")
mkdir -p "$OUT"
LOG="$OUT/android.log"
ours() { grep -E 'Capacitor|AndroidRuntime|chromium|ActivityManager.*'"$ID" "$LOG" | tail -n 200; }
fail() {
  echo "::error::$1"
  echo "---- what the phone wrote about the app ----"; ours
  echo "---- the last lines the phone wrote at all ----"; tail -n 40 "$LOG"
  exit 1
}
picture() {   # picture <name>: a picture of the screen now, kept as a file and as a small copy in the log
  timeout 60 adb exec-out screencap -p > "$OUT/$1.png" || fail "No picture of the screen could be taken."
  node "$HERE/show-picture.js" "$OUT/$1.png" "$1" || echo "::warning::No small copy of the picture $1 could be written into the log."
}

sleep 15                                                   # a phone that has just started is busy with itself
adb install -r "$APK" || fail "The Android app could not be installed."
adb logcat -c || true
adb logcat > "$LOG" 2> /dev/null &
SCREEN=$(adb shell cmd package resolve-activity --brief -c android.intent.category.LAUNCHER "$ID" | tail -n 1 | tr -d '\r')
timeout 60 adb shell am start -n "$SCREEN" || fail "The Android app could not be started ($SCREEN)."

for _ in $(seq 1 90); do
  grep -q 'Ascend 66 is up' "$LOG" && break
  [ "$(adb get-state 2> /dev/null)" = device ] || fail "The emulator stopped while the app was starting."
  sleep 2
done
sleep 5                                                    # the opening animation of the first screen
picture android-early

# What the page itself says about its first screen, asked through the web view's debugging port. The
# emulator draws without a graphics chip and can be many seconds behind, so the page's own word counts.
SOCKET=$(adb shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -n 1)
echo "---- what the page says about its first screen ----"
if [ -n "$SOCKET" ] && adb forward tcp:9222 "localabstract:$SOCKET" > /dev/null; then
  node "$HERE/look-android.js" 9222 | tee "$OUT/android-page.json" || echo "::warning::The page could not be asked."
else
  echo "::warning::The web view has no debugging port to ask the page through."
fi

sleep 15
picture android
FRONT=$(adb shell dumpsys activity activities | grep -E 'ResumedActivity' | head -n 3 | tr -d '\r')

echo "---- what the phone wrote about the app ----"
ours
echo "----"
grep -q 'Ascend 66 is up: version [0-9a-f]\{10\}, android, with Haptics, Filesystem, Share' "$LOG" \
  || fail "The Android app did not report that its first screen came up with its three plugins."
# One error is the bridge's own and is let through: it tries to set the safe areas before the page exists,
# says so, and sets them again once the page is there (SystemBars.java in @capacitor/android).
if grep ' E Capacitor/Console\|FATAL EXCEPTION' "$LOG" | grep -qv 'Error injecting safe area CSS'; then
  fail "The Android app reported an error while it started."
fi
case "$FRONT" in
  *"$ID"*) ;;
  *) fail "The Android app was no longer in front half a minute after it opened. In front: ${FRONT:-nothing}" ;;
esac
echo "The Android app opened: $(grep -o 'Ascend 66 is up.*' "$LOG" | head -1)"
