# One catalog core and separate TV adapters

[Choose a system](../README.md#choose-your-tv) · [Build and install](ports.md) · [Device test plan](compatibility.md)

Use the TV's operating system to pick a build. A Panasonic with Google TV and a Sony with Google TV can use the same Android package. A different Panasonic might need the Fire OS package, or run a system that has no Film Night installer.

## What runs where

```text
Catalog, aliases, families, search and ranking             app/core.js + catalog data
  ├─ Web interface, focus, history, site parsing, video    app/*.js
  │    └─ TV adapter contract                              app/platform.js
  │         ├─ Samsung or offline desktop                  app/adapter.js
  │         ├─ Android TV, Google TV, Fire OS              platforms/android/adapter.js
  │         ├─ LG webOS                                   platforms/webos/adapter.js
  │         ├─ Titan OS                                   platforms/hosted/titan.js
  │         └─ Generic browser                            platforms/hosted/web.js
  └─ Apple TV via JavaScriptCore                          platforms/apple/Provider.swift
       └─ SwiftUI, URLSession, AVKit                       platforms/apple/FilmNight.swift
```

[The shared catalog code](../app/core.js) handles English and Persian text, aliases, year suffixes, spelling, collections and ranking. Web builds can enrich the starting catalog using the live site. The [native exporter](../scripts/catalog.cjs) creates a snapshot of the same starting data for Apple TV. Swift passes data and search queries as values to the bundled JavaScript. No movie-site script is evaluated by that search engine. The device session, media controls, rendering and some catalog features still differ on Apple TV.

The web app loads [platform.js](../app/platform.js) and a single local adapter before starting. The [target registry](../platforms/targets.json) selects the adapter at build time. The Samsung source tree doubles as the offline desktop preview. For other web targets, [the builder](../scripts/build.py) stages the selected file as `adapter.js`. There is no runtime plugin URL or host computer. Hosted targets still need a web server.

## Shared playback rules

[Core](../app/core.js) exposes three side-effect-free functions for adapters. The [viewing tests](../tests/viewing.test.cjs) exercise them through the web app. The Apple TV preview currently calls the search functions only.

| Function | Inputs and return value |
| --- | --- |
| `progressState` | Position and duration in seconds, ended and deliberate-seek flags. Returns `ignore`, `continue` or `watched`. |
| `nextRegular` | Ordered seasons, current season index and episode index. Seasons and episodes have numeric `number` fields. Episodes carry `selected` and `versions` with a stable `cut` key. Returns zero-based `si`, `ei`, `version` or null when ambiguous. |
| `genreScore` | Two genre-code lists, candidate rating and absolute year gap. Returns a higher score for closer matches or null without overlap. |

[Shared CI](../.github/workflows/tests.yml) runs the common tests and checks both hosted builds on pushes and pull requests.

## What we tested in 2.33.0

- All 43 local tests passed. The catalog checks covered 205 collections, 719 unique film IDs, aliases, release order, namesakes, missing art, focus and Back.
- Chromium at 1440 × 810 showed the Collections grid, the five Avengers listings and the two Doctor Strange listings. Keyboard arrows and Enter exercised the remote actions.
- All eight targets built and passed local package, staging or bundle checks. The Apple TV device and simulator bundles contained the same catalog as the shared export.
- The Samsung QN90F installed the signed build and reported the app running and visible. Playback and physical remote controls were outside this check.

## What we tested in 2.32.0

- The [shared checks](https://github.com/mhndev/film-night/actions/runs/52137187410) passed. Local builds and package checks covered all eight targets. Samsung confirmed the installed app was running and visible on the QN90F.
- Chromium exercised remote navigation, local playback, pause and return focus for the web interfaces of Android TV, Fire OS, webOS, Titan and generic web. Separate local HLS fixtures exercised resume, the intro shortcut, episode transition and the adaptive quality cap.
- The [Apple TV simulator test](https://github.com/mhndev/film-night/actions/runs/52137187422) passed. The playback clock advanced beyond one second. Menu dismissed the player and focus returned to Test player. This uses a bundled clip. Live provider playback on Apple hardware remains unverified.

## What we tested in 2.29.0

| Environment | Result | Still needs verification |
| --- | --- | --- |
| Android TV emulator, API 36 at 1080p | Both [Android and Fire OS APKs](ports.md#android-emulator-checks) installed and launched. The remote opened details, played and paused the local clip, and returned focus with Back. | Real Fire OS and Google TV launchers, accounts, streaming and hardware decoding |
| Samsung TV Web Simulator 10.0.6 | An offline test copy opened details and Back returned focus to More Info. | Video in the simulator and this release on hardware |
| Desktop Chromium at 720p and 1080p | The Android, Fire OS, LG, Titan and generic web interfaces opened details, played and paused the local clip, and handled Back. | Manufacturer services, partner packaging and real TV behavior |
| Apple TV | Device and simulator apps compiled, as did the UI test. JavaScriptCore ran the shared catalog queries on macOS. | [Simulator remote test result](https://github.com/mhndev/film-night/actions/runs/52127817242), signing, installation and playback on hardware |

All these checks used local data. They require no movie-site credentials. We have yet to run the LG simulator or Titan DevView.

## Add a hosted target

Use this route only when a platform supports a hosted HTML5 app with a compatible browser. It produces a site folder and ZIP. A launcher, certification or partner agreement may be needed on the TV.

1. Add `platforms/hosted/example.js` following [the generic adapter](../platforms/hosted/web.js). Declare only keys and features documented by that platform.

```js
'use strict';
const tvPlatform=createTVPlatform({
 hosted:true,
 keys:{461:10009,179:10252},
 exit:()=>window.close()
});
```

2. Add a property to [targets.json](../platforms/targets.json).

```json
{
  "example": {"builder":"hosted","adapter":"platforms/hosted/example.js"}
}
```

3. Run `npm test`, `python3 scripts/build.py example` and `python3 scripts/check-builds.py example`. Serve only `dist/example/site` from a trusted HTTPS origin. Confirm that the provider permits credentialed requests. Test with the manufacturer's launcher before claiming compatibility.

## Adapter contract

| Hook | Role |
| --- | --- |
| `keys` | Map manufacturer key codes to existing actions. The shared core handles arrows, Enter, Escape, named media keys and key release. |
| `registerKey(name)` | Register media keys on hosts that require it. |
| `exit(transport)` | Close the app through the supported system API. |
| `connected()` | Enable online catalog work. The Samsung desktop preview stays offline. |
| `connect(receive)` | Optional native transport. Return an object with `send(request, finish)`. The request carries an ID, path and optional form body. Reply by ID with `receive(json)` or directly with `finish(reply)`. The reply contains `returnValue` and page `text`. Return a cleanup function from send when needed. |
| `mediaCookies` | Set to `false` when the host enforces browser origin rules on media. Playlists and captions then load without site cookies. |
| `hosted` | Select hosted connection guidance. Every web build exposes the silent clip through the profile menu. |
| `animatePreview()`, `introduceSync()` | Enable the moving preview workaround and first-run list introduction on the appropriate device. |

Keep automatic timeouts, cancellation and response handling in the contract. The native transport must also enforce the allowed app identity and provider, including redirects and form destinations. Keep account data out of messages to third parties and logs. Review the [Android activity](../platforms/android/src/main/java/io/github/mhndev/filmnight/MainActivity.java) and [LG service](../platforms/webos/service/provider.js) before adding another native bridge.

## Add a packaging system

The current builders are Tizen WGT, Gradle APK, webOS IPK, hosted ZIP and Xcode. For a new package format, add a builder for the manufacturer's SDK, an entry in the registry and package checks. APK variants also need the matching Gradle flavor and asset path. Use the existing host API where possible. If the OS has no suitable web runtime, a native client must provide rendering, focus, network access and media playback. Use the shared search module through a supported JS engine or export catalog data and test a native implementation against the same examples.

A new adapter cannot make a closed platform accept unsigned software. Roku TV, TiVo OS, My Home Screen and Vega OS still lack native packages.

## Repeat the checks

Run only the builds for which you have the tools. The verification command checks an existing package against your current source. For LG it checks the staged files, while the CLI inspects the IPK during the build.

```sh
npm ci --ignore-scripts
npm test
python3 scripts/build.py android fireos webos titan web
python3 scripts/check-builds.py android fireos webos titan web
```

For physical devices use the [model checklist](ports.md#verify-a-model). Keep emulator checks separate from physical streaming results.

### Android TV emulator

In Android Studio Device Manager create a dedicated Android TV device at 1080p with an **Android TV** system image. API 36 x86_64 was used on an Intel Mac. Select the compatible architecture on your computer. An ordinary phone image with a wide display misses the TV-specific launcher and remote behavior. Wait for startup, then identify the emulator serial.

```sh
adb devices -l
python3 scripts/emulator.py android --serial emulator-5588
python3 scripts/emulator.py fireos --serial emulator-5588
```

Substitute your actual emulator serial. The [test driver](../scripts/emulator.py) rejects hardware, checks the television feature, installs the selected debug APK, resolves its TV launcher activity and opens it. It sends D-pad, Select, Back and Pause. It stops if the app loses focus. Use a disposable device without a personal account. Review the six local PNGs under `dist/checks/TARGET/`. Check that the selected button returns to More Info after leaving details, that the silent clip time advances before Pause, and that Back restores focus to the profile. A successful command alone cannot judge picture quality.

### Apple TV simulator

On a Mac with a matching Xcode installation and a tvOS 17+ simulator runtime, run `bash scripts/test-tvos.sh`. This [runner](../scripts/test-tvos.sh) builds the app from the current catalog and creates its own simulator. The [XCTest](../platforms/apple/RemoteTests.swift) uses the virtual remote to open the silent player. A test-only indicator appears after the playback clock advances past one second. Menu must dismiss the player and restore focus. The workflow retains test diagnostics on failure. The runner deletes only the simulator it created. Inspect the captured frame in the local test results under `dist/apple-tests`.

The [Apple TV action](https://github.com/mhndev/film-night/actions/workflows/tvos.yml) runs on relevant changes to main. It can also be started manually. It uses a fresh GitHub-hosted Mac with read-only repository access. It never uses the viewer's login, Samsung signing keys or home network.

### Other targets

- Follow [LG's simulator instructions](https://webostv.developer.lge.com/develop/tools/simulator-installation) with the appropriate architecture and license. Load the staged `dist/webos/app` for interface testing. Verify the bundled service, cookies and streams separately on the TV.
- Follow the [Titan DevView guide](https://docs.titanos.tv/devviewinstall) to pair a supported device and open your test URL.
- Check Fire OS on a physical Fire TV. [Amazon documents emulator limitations](https://developer.amazon.com/docs/fire-tv/differences-from-android-tv-development).
