#!/bin/bash
# Opens the Android app that was just built in the emulator that is running, waits for the line the app
# writes when its first screen is up (see src/native.js), asks the page what its first screen looks like,
# takes a picture of the screen and keeps the log.
# Then it puts a copy of a save into the app's own folder and opens the app again: the app must take the save
# back, open on that journey, and write its own copy.
# It fails when the app does not come up, comes up without one of its three plugins, reports an error, does
# not have its opening screen laid out and visible, does not take the save back, or is no longer the app in
# front at the end.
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
ups() { grep -c 'Ascend 66 is up' "$LOG" || true; }
open_app() {   # open_app <how often the app has come up so far>: starts the app and waits for its line
  timeout 60 adb shell am start -n "$SCREEN" || fail "The Android app could not be started ($SCREEN)."
  for _ in $(seq 1 90); do
    [ "$(ups)" -gt "$1" ] && break
    [ "$(adb get-state 2> /dev/null)" = device ] || fail "The emulator stopped while the app was starting."
    sleep 2
  done
  [ "$(ups)" -gt "$1" ] || fail "The Android app did not report that its first screen came up."
  sleep 5                                                  # the opening animation of the first screen
}
# What the page itself says about its screen, asked through the web view's debugging port. The emulator draws
# without a graphics chip, about two frames a second, so the page's own word is what counts, and the picture
# is taken a while later (five seconds after the start it still showed an empty background).
look() {       # look <name> [journey]: asks the page, keeps the answer as <name>.json, fails when it is not as expected
  local SOCKET
  SOCKET=$(adb shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -n 1)
  [ -n "$SOCKET" ] || fail "The web view of the app has no debugging port to ask the page through."
  adb forward tcp:9222 "localabstract:$SOCKET" > /dev/null || fail "The web view's debugging port could not be reached."
  echo "---- what the page says about its screen ($1) ----"
  node "$HERE/look-android.js" 9222 ${2:-} > "$OUT/$1.json"; local LOOKED=$?
  cat "$OUT/$1.json"
  [ "$LOOKED" = 0 ] || fail "The screen of the Android app is not as it should be (see above)."
}

open_app 0
look android-page
sleep 15
picture android
grep -q 'took its save back' "$LOG" && fail "A fresh install of the Android app says it took a save back."

# ---- the second copy of the save ----
# The app keeps a copy of the save in its own folder, because a phone may clear the storage of a web view, and
# takes it back at the start when web storage is empty (src/native.js). This install has saved nothing yet, so
# its web storage is empty: a copy is put into its folder, and the next start must open on that journey. The
# copy is written in a way the app itself never writes, so the app then writes its own into the second file.
adb shell am force-stop "$ID"
node "$HERE/make-copy.js" > "$OUT/copy.json"
put() { adb "$1" "run-as $ID sh -c 'mkdir -p files && cat > files/ascend66-save-a.json'" < "$OUT/copy.json" > /dev/null 2>&1 || true; }
there() { [ "$(adb exec-out "run-as $ID cat files/ascend66-save-a.json" 2> /dev/null | wc -c)" = "$(wc -c < "$OUT/copy.json")" ]; }
put exec-in; there || put shell
there || fail "The copy of a save could not be put into the app's folder."
open_app 1
echo "---- the app's own folder ----"
adb exec-out "run-as $ID sh -c 'ls -la files 2>&1'" | tr -d '\r'
grep -q 'Ascend 66 took its save back' "$LOG" || fail "The Android app did not take the save back from its own folder."
look android-again-page journey
sleep 15
picture android-again
adb exec-out "run-as $ID cat files/ascend66-save-b.json" > "$OUT/copy-b.json" || true
node -e 'const m = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); const s = JSON.parse(m.save); if (!(m.n > 1) || s.name !== "Mika" || /\n/.test(m.save)) { console.error(JSON.stringify({ n: m.n, name: s.name })); process.exit(1); }' "$OUT/copy-b.json" \
  || fail "The Android app did not write its own copy of the save into its folder."
echo "The Android app took its save back from its own folder and wrote its own copy."
FRONT=$(adb shell dumpsys activity activities | grep -E 'ResumedActivity' | head -n 3 | tr -d '\r')

echo "---- what the phone wrote about the app ----"
ours
echo "----"
[ "$(grep -c 'Ascend 66 is up: version [0-9a-f]\{10\}, android, with Haptics, Filesystem, Share' "$LOG")" = 2 ] \
  || fail "The Android app did not report twice that its first screen came up with its three plugins."
# One error is the bridge's own and is let through: it tries to set the safe areas before the page exists,
# says so, and sets them again once the page is there (SystemBars.java in @capacitor/android).
if grep ' E Capacitor/Console\|FATAL EXCEPTION' "$LOG" | grep -qv 'Error injecting safe area CSS'; then
  fail "The Android app reported an error while it started."
fi
case "$FRONT" in
  *"$ID"*) ;;
  *) fail "The Android app was no longer in front at the end. In front: ${FRONT:-nothing}" ;;
esac
echo "The Android app opened: $(grep -o 'Ascend 66 is up.*' "$LOG" | head -1)"
sleep 5                                                    # the runner gets the time to take in the last lines
