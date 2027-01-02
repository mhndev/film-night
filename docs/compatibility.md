# Which TVs can run Film Night?

[Home](../README.md) · [Samsung installer](samsung.md) · [Other operating systems](ports.md)

**One Samsung model and one Google TV projector have been verified.** A model year is a clue to the web engine. An updated TV may run a different platform version. Samsung lists QN90F in its 2025 Tizen 9.0 model groups. The particular unit used here reported Tizen **10.0** through Smart Development Bridge (SDB).

| Device or platform | Evidence | Recommendation |
| --- | --- | --- |
| Samsung GQ85QN90FATXZG, QN90F, Tizen 10.0 | The TV reported Film Night 2.39.1 running and visible after an in-place update. Earlier versions played movies with sound, synced Watchlist entries and loaded 250 chart titles. | Reference configuration. Exact regional model and runtime matter. |
| Other Samsung Tizen 10 or 9 TVs, including other QN90F variants | Samsung lists Chromium M130 and M120 respectively. No other physical unit tested. | Strong candidates. Repeat the device checklist. |
| Samsung Tizen 8 or 7, generally 2024 or 2023 | Chromium M108 or M94. | Plausible. Verify the bundled player, storage, decoding and remote repeat behavior. |
| Samsung Tizen 6.5, generally 2022 | Chromium M85. | Experimental. Test the actual package before relying on it. |
| Samsung Tizen 6.0 with the original 2021 engine | Chromium M76. The app uses optional chaining and nullish coalescing, which this generation cannot parse. | Expect startup failure on the original engine. A compatibility build and separate testing would be needed. |
| Samsung Tizen 5.5 or earlier, legacy Smart Hub, signage | Below the widget's platform declaration or a different device profile. | Outside the current target. |
| Anker Nebula P1 (D2431), Google TV, Android 14 | WebView 159. Sign-in with a mobile number step, two online movies and signed-in posters worked on the projector. Sound was decoded but not checked by ear. Series, subtitles, seeking, resume and lists were not tested. | Use the [Android build](ports.md#android-tv-and-fire-os). |
| Other Android TV and Google TV devices, Fire OS, LG webOS TV, Titan OS, web and Apple TV | Experimental builds. No other verified physical devices on these platforms yet. | Use the [platform guide](ports.md) for test results and installation. |
| Panasonic and other multi-OS brands | The installed OS decides which package can run. | [Choose your TV](../README.md#choose-your-tv) by OS. There is no native Roku, TiVo, Vega or My Home Screen build. |

The widget declares `required_version="6.0"` in [config.xml](../app/config.xml). This controls platform eligibility. It cannot guarantee that scripts parse, credentials persist or a particular stream plays. Samsung's [TV model groups](https://developer.samsung.com/smarttv/develop/specifications/tv-model-groups.html) and [web engine table](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html) are the sources for the model and engine mapping. The compatibility judgments above are project estimates.

## Check another Samsung TV

1. **Identify it.** Find the full model under Support → About This TV. After [connecting](samsung.md), run `sdb -s "$TV_IP:26101" capability` and note only the profile and platform version. Verify the DUID is covered by the distributor certificate.
2. **Cold start.** Launch twice. Check for a visible focus ring, no cropped main controls, Back returning from detail, and usable English and Persian keyboards.
3. **Local playback.** Play the bundled silent H.264 clip. Verify pause, Back and a short skip. Use a longer online title for acceleration because the clip ends too soon.
4. **Account.** Use a test account with access. Confirm restart and session renewal. If protected storage fails, expect a prompt on a future sign-in.
5. **Network playback.** Try a supported movie and series. Check sound, buffering, alternate audio, Persian subtitle shaping, Auto quality and a fixed tier when available. Sleep the Mac and start another title.
6. **Remote behavior.** Test taps, 2/4/6/8/10-second holds in both directions, release, paused seeking, Back during loading and Home followed by reopening.
7. **Persistence.** Resume the same stream. With a disposable title, test Watchlist and Favorites independently, refresh the website and restore the original state. Verify Watched is untouched.

Record results without account names, device identifiers, IPs or signed URLs.

| Model | Platform | App version | Local clip | Online audio/video | Subtitles | Remote | Resume | Sign-in | Lists |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fill in after testing | | | | | | | | | |
