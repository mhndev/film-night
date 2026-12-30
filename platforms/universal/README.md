# Phones, tablets, Android TV and desktop

The same screens as the TV app, in two shells:

| Device | Shell | Folder |
| --- | --- | --- |
| iPhone, iPad, Android phones and tablets, Android TV | Expo | [platforms/expo](../expo) |
| macOS, Windows, Linux | Electron | [platforms/desktop](../desktop) |

Samsung, LG, Titan OS and Apple TV keep their existing [builds](../../docs/ports.md).

## Run

Install once in each folder with `npm install`. Every command below refreshes the pages from `app/` first.

- **Desktop:** `cd platforms/desktop && npm start`
- **iPhone or iPad:** `cd platforms/expo && npm run ios`. Needs Xcode and CocoaPods. Add `-- --device` for a connected device, which also needs an Apple signing team.
- **Android or Android TV:** `cd platforms/expo && npm run android`. Needs JDK 17 and the Android SDK, with `ANDROID_HOME` set.
- **Android APK:** `npm run apk` in `platforms/expo`. The file is `android/app/build/outputs/apk/release/app-release.apk`. It is signed with the development key, so use it for your own devices only.
- **Desktop installers:** `npm run dist:mac`, `dist:win` or `dist:linux` in `platforms/desktop`. Files go to `dist/desktop-apps`. They are unsigned. Build each one on its own system.

Expo Go cannot open this app because it includes a native view.

## How it fits together

- `adapter.js` connects the shared pages to each host. `touch.js` and `touch.css` turn touch, mouse and trackpad input into the moves the remote already makes. `scripts/build.py mobile desktop` adds them. TV builds do not include them.
- Each host allows requests only to the movie site, refuses redirects elsewhere and accepts a form only for sign-in. Android compiles the TV app's own `Site.java` and `Posters.java`.
- Screens are drawn for 16:9, so phones stay in landscape. Playback fills the display.

## Check

```sh
npm test
python3 scripts/build.py mobile desktop
python3 scripts/check-builds.py mobile desktop
cd platforms/desktop && npm test
```
