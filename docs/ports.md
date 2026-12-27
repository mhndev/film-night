# Bringing Film Night to another TV

[Home](../README.md) · [Current design](design.md) · [Tested hardware](compatibility.md)

**This is an implementation guide.** The working project targets Samsung Tizen. There is no Android APK in this repository. A Samsung widget cannot be renamed into an APK. An Android TV version would run on an existing Android TV or Google TV device. It does not require replacing the operating system on the Samsung.

## What to keep

Retain the remote behavior, catalog data, artwork where permitted, list semantics, search cases and error recovery. Give each platform its own implementation of focus, lifecycle, secure storage, network sessions and video playback. First reproduce the offline experience. Then connect a permitted test account. The finished app should play with the development machine switched off.

| Samsung behavior | Android TV or Google TV implementation |
| --- | --- |
| Home, shelves, search, details | Kotlin and Compose for TV. Stable item keys by site ID. Restore focus by screen, row and ID. |
| Website session | One scoped HTTPS client and cookie jar for the authorized account. Keep the provider behind a repository interface. |
| HTML parsing | Prefer the provider's documented API where available. Otherwise, when permitted, port the small page parsers and validate against synthetic fixtures. |
| Local state | Room for titles, chart and progress. DataStore for small preferences. Protect secret material with Android Keystore. |
| hls.js and HTML video | Media3 ExoPlayer with HLS support and a MediaSession. Use native subtitle and track selection. |
| Key events | D-pad and media buttons. Handle press and release for seeking. Let system Home, volume and accessibility controls work normally. |
| Tizen signing and SDB | Android signing, APK and ADB for local tests. Keep the signing identity for subsequent updates. |

## Android TV implementation sequence

### 1. Create a TV application

In Android Studio create a Kotlin TV project with [Compose for TV](https://developer.android.com/training/tv/playback/compose). Use an application ID you control. Provide a banner, icon, TV theme and an exported launcher activity. For a TV-only application merge the relevant entries below into the generated manifest. The activity and drawable names must exist in the project.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-feature android:name="android.software.leanback" android:required="true" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
    <application android:banner="@drawable/tv_banner" android:usesCleartextTraffic="false">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

Check Google's [TV project setup](https://developer.android.com/training/tv/get-started/create) and [D-pad navigation guide](https://developer.android.com/training/tv/get-started/navigation). Make every action reachable without touch. Test focus restoration when the results reorder and when the player closes.

### 2. Get the local clip working

Copy the silent `app/test.mp4` into the prototype's `app/src/main/assets/test.mp4`. Add the same compatible release of `androidx.media3:media3-exoplayer`, `media3-exoplayer-hls`, `media3-ui` and `media3-session` to the Android app. Start with a player bound to a PlayerView. This Kotlin fragment assumes an existing view and activity context.

```kotlin
val player = ExoPlayer.Builder(context).build()
playerView.player = player
val session = MediaSession.Builder(context, player).build()
player.setMediaItem(MediaItem.fromUri("asset:///test.mp4"))
player.prepare()
player.play()
```

Create one player for the active screen. On teardown detach the view, release the session and release the player. Preserve position before leaving playback. Respect pause and audio focus on backgrounding. Follow [Media3 setup](https://developer.android.com/media/media3/exoplayer/hello-world), [HLS playback](https://developer.android.com/media/media3/exoplayer/hls) and [MediaSession integration](https://developer.android.com/media/media3/session/control-playback).

### 3. Implement a small provider interface

Define operations for search, chart pages, title details, playback choices, account lists and membership updates. Keep opaque IDs and temporary media URLs separate. Start with a fake provider backed by test data. Reproduce the English and Persian cases in [rank tests](../tests/rank.test.cjs) and the incremental ordering in [sort tests](../tests/sort.test.cjs).

For real playback, use a supported account flow and a media URL the account is authorized to play. Keep sign-in requests on the trusted site origin. Configure the player to send credentials only to origins that require and are allowed to receive them. Do not copy browser cookies, persist temporary stream links or forward account headers across arbitrary redirects. Use [Android Keystore](https://developer.android.com/privacy-and-security/keystore) for key protection. Clear account data on sign-out.

### 4. Match the playback and sync behavior

- Offer Auto and stream-provided quality tiers. Use [Media3 track selection](https://developer.android.com/media/media3/exoplayer/track-selection) for languages and quality. Attach available external subtitles as MediaItem subtitle configurations and test Persian shaping and text direction.
- On a tap jump ten seconds. On hold, use elapsed time from a monotonic clock, pause if necessary and update only the preview. Commit one seek on key-up. Restore the prior play state. Check the distances in [hold tests](../tests/hold.test.cjs), including preview moves of 40 seconds at two seconds, 600 seconds at eight seconds and 1,240 seconds at ten seconds for long videos. The 32× cap begins at ten seconds.
- Save the stream identifier with resume position. Do not apply a previous episode's offset to a new one. The current Samsung client stores one checkpoint per title.
- Keep Watchlist, Favorites and Watched independent. Read before a toggle, verify the collection afterward and never retry an uncertain toggle blindly. Use [list tests](../tests/list.test.cjs) for interrupted responses.

### 5. Validate an Android build

Use a TV emulator first, then a real TV for remote repeat timing, codecs, subtitles, sleep and audio routing. In the **new Android project**, enable debugging only on the intended test device and use Android Studio Run or [ADB](https://developer.android.com/tools/adb). For a conventional debug variant, replace the serial with the one reported by ADB.

```sh
./gradlew :app:assembleDebug
adb devices
adb -s YOUR_DEVICE_SERIAL install -r app/build/outputs/apk/debug/app-debug.apk
```

Test with the developer computer offline. A successful emulator run does not establish hardware decoder support. Record the device, OS, app version and results using the [checklist](compatibility.md).

## Other platforms

| Platform | First milestone | Main work before parity |
| --- | --- | --- |
| LG webOS | Start a [webOS web app](https://webostv.developer.lge.com/develop/getting-started/build-your-first-web-app) and load the packaged Home interface. Use LG's [Developer Mode app](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) for testing. | Supply appinfo.json and IPK packaging. Replace Tizen key registration, lifecycle and exit. Test storage, credentialed requests, HLS and remote focus on each engine. |
| Apple TV | Build a tvOS project and play the local clip with [AVPlayer](https://developer.apple.com/documentation/avfoundation/avplayer) and [AVPlayerViewController](https://developer.apple.com/documentation/avkit/avplayerviewcontroller). | Recreate navigation in SwiftUI or UIKit, adapt focus and Siri Remote input, use Keychain for secrets and implement an authorized networking layer. |
| Roku | Build a [SceneGraph and BrightScript app](https://developer.roku.com/docs/dev/getting-started) with a poster grid and the local playback test. | Reimplement the UI and player integration. Validate the provider's sign-in model, supported stream formats and account storage before investing in full search. |

A platform port is complete only after testing real remote navigation, sign-in renewal, online sound and video, subtitle rendering, resume and independent list changes. Distribution outside personal testing also needs a review of provider permissions, artwork rights and platform policies.
