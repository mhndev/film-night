#!/bin/bash
# Use a clean, disposable Apple TV simulator. No developer account or hardware.
set -euo pipefail
cd "$(dirname "$0")/.."
runtime=$(xcrun simctl list runtimes -j | python3 -c '
import json,sys
r=[t for t in json.load(sys.stdin)["runtimes"] if t["isAvailable"] and ".tvOS-" in t["identifier"] and int(t["version"].split(".")[0])>=17]
if not r:sys.exit("Install a tvOS 17+ simulator runtime in Xcode first")
print(max(r,key=lambda t:tuple(map(int,t["version"].split("."))))["identifier"])')
python3 scripts/build.py appletv-sim
device=$(xcrun simctl create "Film Night Test" com.apple.CoreSimulator.SimDeviceType.Apple-TV-4K-3rd-generation-1080p "$runtime")
cleanup(){
 xcrun simctl shutdown "$device" || true
 xcrun simctl delete "$device"
}
trap cleanup EXIT
xcrun simctl bootstatus "$device" -b
xcodebuild test -scheme FilmNight -project platforms/apple/FilmNight.xcodeproj \
 -destination "platform=tvOS Simulator,id=$device" -derivedDataPath "$PWD/dist/apple-tests" \
 -parallel-testing-enabled NO -only-testing:FilmNightUITests/RemoteTests/testPlayAndReturn
