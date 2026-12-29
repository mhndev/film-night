# Build Film Night for your TV

[Choose your TV](../README.md#choose-your-tv) · [Samsung installer](samsung.md) · [Compatibility](compatibility.md) · [Development](development.md)

## Before you build

1. Open Settings on the TV. Record the OS, version and model. Keep serial numbers, account details and pairing codes private.
2. Check the [OS table](../README.md#choose-your-tv). For example, a Panasonic with Google TV takes the Android build. One with Fire OS takes the Fire OS build. [Panasonic also sells other platforms](https://television.panasonic.com/en-gb/pages/faqs). Stop if the OS is unknown or unsupported.
3. Use a local checkout, Python 3.10+ and the tools for your target only. The development tests use Node 24 and npm. From the repository root run the following.

```sh
npm ci --ignore-scripts
npm test
python3 scripts/build.py --help
```

Choose one or more targets. For example, this builds both Android variants.

```sh
python3 scripts/build.py android fireos
```

The [builder](../scripts/build.py) stages runtime files into `dist/`, replaces the selected generated folders, prints the output paths and returns a failure if any target failed. Build multiple targets in one command to avoid concurrent access to shared resources. The builder does not install, publish or host anything. Keep personal files out of `dist/`. Use the same signing identity for subsequent installations. Deleting the app to change signatures may erase local data.

**What has been verified** — All eight target names built on a Mac. Only the Samsung QN90F has verified real movie playback, on a prior release. The Android TV emulator ran both APKs. A browser checked the staged interfaces for Android, Fire OS, LG, Titan and generic web at 16:9. See [adapter tests](adapters.md) for what each check proves. The Android build has since signed in and played online titles on an Anker Nebula P1 projector with Google TV. No other new target has passed an end-to-end account and online playback test on a physical TV. A working home screen alone cannot prove this.

## Samsung Tizen

Use the [Samsung signing and installation guide](samsung.md) for Tizen Studio, the Samsung certificate extension, TV Developer Mode and registration. The **Host PC IP** is the computer. The installer targets the TV. Once your signing profile exists, build locally.

```sh
python3 scripts/build.py samsung --profile FilmNightTV
```

The output is `dist/FilmNight.wgt`. The [existing installer](../scripts/tv.py) remains available. A widget signed for one TV may exclude a friend's TV. Build a fresh widget using the appropriate certificate. Once installed, the Samsung app can run with your computer asleep.

## Android TV and Fire OS

Use `android` for [Android TV and Google TV](https://developer.android.com/training/tv/get-started/create). Use `fireos` for [Android-based Fire OS](https://developer.amazon.com/docs/fire-tv/fire-os-overview). These builds require API 26+ and a recent [WebView](https://developer.android.com/reference/android/webkit/WebView) that can run modern JavaScript, IndexedDB and HTML video. An older WebView may fail even when the APK installs. Amazon's [Vega OS](https://developer.amazon.com/docs/vega/latest/run-apps) requires a separate target.

Install JDK 17, Gradle 8.11.1 and Android SDK Platform 35, Build Tools 35.0.1 and Platform Tools. Set `ANDROID_HOME` to the SDK location. Put `gradle` and `adb` on PATH or set `GRADLE` to the Gradle executable. The first build downloads the Gradle plugin and dependencies. For an already populated cache, set `GRADLE_OFFLINE=1`.

```sh
python3 scripts/build.py android
adb devices -l
adb -s YOUR_DEVICE_SERIAL install -r dist/android/FilmNight-android-debug.apk
adb -s YOUR_DEVICE_SERIAL shell am start -n io.github.mhndev.filmnight/.MainActivity
```

Enable developer debugging and pair your own TV before the ADB steps. Confirm the TV's prompt. Replace YOUR_DEVICE_SERIAL with the exact device shown by ADB. For Fire OS use these commands instead.

```sh
python3 scripts/build.py fireos
adb -s YOUR_DEVICE_SERIAL install -r dist/fireos/FilmNight-fireos-debug.apk
adb -s YOUR_DEVICE_SERIAL shell am start -n io.github.mhndev.filmnight.fire/io.github.mhndev.filmnight.MainActivity
```

Disable debugging after testing. Both APKs are locally debug-signed development packages. Store distribution needs separate release signing and review. The [activity](../platforms/android/src/main/java/io/github/mhndev/filmnight/MainActivity.java) serves bundled content inside the app, keeps the top-level page local and sends it a dedicated message port. A [site client](../platforms/android/src/main/java/io/github/mhndev/filmnight/Site.java) shares the WebView cookie store and restricts page requests and redirects to the movie provider. The WebView disables third-party cookies. The native client still reads and stores provider cookies for same-site requests. The app sets the site's display-scale cookie itself because Android blocks that write in a cross-site frame. Site posters load through [a small client](../platforms/android/src/main/java/io/github/mhndev/filmnight/Posters.java) that adds the session and keeps up to 80 MB for 30 days. Playlists and captions load without cookies. Playback uses the device web engine, including its codec limits.

### Android emulator checks

| Home after Back | Silent test paused with the remote |
| --- | --- |
| ![Android emulator home screen](android-home.png) | ![Android emulator with the silent clip paused](android-playback.png) |

| Android TV details | Fire OS APK on the Android TV emulator |
| --- | --- |
| ![Details panel on Android TV](android-details.png) | ![Fire OS APK playing the local video on the Android TV emulator](fireos-on-android.png) |

These captures use the official Android TV API 36 x86_64 image at 1920 × 1080. The device reported the television and Leanback-only features. Both packages resolved the TV launcher activity and responded to D-pad, Select, Pause and Back. The captures use a silent local clip. No Fire OS system image, Google TV launcher, real remote or provider login was tested. [Repeat the checks](adapters.md#android-tv-emulator).

## LG webOS TV

Start with webOS TV 24 or 25. The [bundled service](../platforms/webos/service) targets the [Node 16 runtime](https://webostv.developer.lge.com/develop/guides/js-service-basics). LG documents that [packaged web apps lack browser cookie support](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine). A private JavaScript service handles the app's movie pages with an in-memory cookie jar. Closing the service loses that session. A first-visit page that requires browser JavaScript or a stream requiring the service's cookies can still block playback.

Install the [LG CLI](https://webostv.developer.lge.com/develop/getting-started/build-your-first-web-app). These commands keep the CLI outside the source tree's dependencies on macOS and Linux.

```sh
npm install --prefix dist/lg-tools @webos-tools/cli@3.2.6
export PATH="$PWD/dist/lg-tools/node_modules/.bin:$PATH"
python3 scripts/build.py webos
```

On the TV follow [LG Developer Mode](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app), including Key Server. Add the TV as `livingroom` using the connection values in LG's guide. Use the actual IPK filename printed by the builder.

```sh
ares-setup-device
ares-novacom --device livingroom --getkey
ares-install -d livingroom dist/webos/io.github.mhndev.filmnight_2.39.1_all.ipk
ares-launch -d livingroom io.github.mhndev.filmnight
```

Monitor the developer session expiry. Check [Back](https://webostv.developer.lge.com/develop/guides/back-button) on a dialog and at Home. Confirm the service accepts its own app's requests before relying on live lists.

## Titan OS and web

```sh
python3 scripts/build.py titan web
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/titan/site
```

Open [the local preview](http://127.0.0.1:8080/) on the computer. Stop it with Ctrl+C. This loopback server is only for local testing. The two archives, `dist/titan/FilmNight-titan.zip` and `dist/web/FilmNight-web.zip`, contain static site files. They cannot be installed by copying the ZIP onto a TV.

For [Titan OS](https://docs.titanos.tv/introduction), serve only the contents of `dist/titan/site/` on a trusted HTTPS origin. Follow [DevView](https://docs.titanos.tv/devviewinstall) to configure the test URL and pair a supported TV through the partner sandbox. Check the [remote keys](https://docs.titanos.tv/remote-control). A public listing requires a separate distribution process. A hosted build needs a reachable host whenever it loads. Your computer can sleep if another trusted server hosts it. No site is deployed by this repository.

For the generic web preview, use `dist/web/site/` on a modern 16:9 browser. This fallback requires opening the browser. Native app launch is unavailable there.

**Account limitation** — Hosted versions use credentialed browser requests. The movie provider must permit the exact hosted origin and cookies, and media servers must allow playback. A desktop test encountered blocked cross-origin requests. Expect only bundled browsing and the silent clip until the provider permits access. Never enter login details on an untrusted host, disable browser security or forward credentials through a public proxy.

## Apple TV

Use a Mac with Xcode and the tvOS SDK. The project was built with Xcode 26.2 for tvOS 17+. It uses SwiftUI and [AVKit](https://developer.apple.com/documentation/avkit/videoplayer). This targets an Apple TV device.

```sh
python3 scripts/build.py appletv appletv-sim
open platforms/apple/FilmNight.xcodeproj
```

The command exports the shared catalog, artwork and silent clip to `dist/apple-res/`. Keep that directory when running Xcode. Device and simulator bundles are `dist/appletv/FilmNight.app` and `dist/appletv-sim/FilmNight.app`. Both command-line builds have signing disabled. For hardware choose your team and a unique bundle ID in Signing & Capabilities, pair your Apple TV in Xcode and run the target. For a simulator install the matching runtime and choose a tvOS simulator. Distribution also needs production art, signing and review.

Online playback requests a five-minute buffer from AVPlayer. The web player’s Buffer tab is unavailable on tvOS. The [shared search code](../app/core.js) runs inside JavaScriptCore. [Run the remote test](adapters.md#apple-tv-simulator). The [native preview](../platforms/apple/FilmNight.swift) supports poster rows, local search and aliases, related collection entries, on-device My List, episode groups, a silent test and an experimental [site client](../platforms/apple/Provider.swift) for direct HTTPS MP4 or HLS sources. The app keeps its session in memory. Use **Clear session** to remove it. No password is bundled. Live catalog refresh, website list sync, the Samsung season carousel and custom seek previews are absent. First-visit JavaScript and media requiring special headers or cookies may prevent streaming.

## Verify a model

1. With no account, cold launch twice. Check all four edges, readable text and a visible focus indicator.
2. Open details, press Back, search for Home Alone and confirm focus returns to the correct control.
3. Select the profile icon → **Test player**, or **Test player** at the top on Apple TV. Start, pause, wait 30 seconds, resume and exit the silent clip. The other web-based builds put account settings under **Movie site**.
4. Only on a trusted build, use your own authorized account. Confirm a real title plays with sound, try an episode, subtitles and seeking, then relaunch and check session behavior. Test signing out. Put the development computer to sleep during playback if the build is intended to be standalone.
5. Record model, OS version, app version and which steps passed. Redact network details, serial numbers, passwords, cookies, account names and stream URLs. Record only the steps actually verified.
