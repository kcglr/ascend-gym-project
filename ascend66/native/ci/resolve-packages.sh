#!/bin/bash
# Gets what the iPhone project needs before it is built: the plugins' Swift packages and the two frameworks
# of Capacitor, which are files on a release page. A download that fails is tried again (four tries, waiting
# longer each time), so one bad answer from that server does not cost a whole run. It did once: the server
# answered 618 for both frameworks and the build stopped there.
# Use: resolve-packages.sh <folder that keeps the packages>   (the builds are given the same folder)
set -uo pipefail
PROJECT="$(cd "$(dirname "$0")/../ios/App" && pwd)"
PACKAGES="${1:?Use: resolve-packages.sh <folder that keeps the packages>}"
LOG="${RUNNER_TEMP:-/tmp}/resolve-packages.log"
mkdir -p "$PACKAGES"
for try in 1 2 3 4; do
  if xcodebuild -resolvePackageDependencies -project "$PROJECT/App.xcodeproj" -scheme App \
    -clonedSourcePackagesDirPath "$PACKAGES" > "$LOG" 2>&1; then
    echo "The packages are in place (try $try of 4)."
    exit 0
  fi
  grep -E 'error|failed' "$LOG" | head -8 | cut -c1-400 || true
  if [ "$try" = 4 ]; then break; fi
  echo "Getting the packages failed (try $try of 4). Waiting $((try * 20)) seconds before the next try."
  sleep $((try * 20))
done
tail -20 "$LOG" | cut -c1-400
echo "::error::The packages of the iPhone project could not be downloaded in four tries."
exit 1
