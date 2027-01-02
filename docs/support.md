# Troubleshooting Film Night

[Home](../README.md) · [Engineering field notes](lessons.md) · [Remote controls](../Remote%20guide.md) · [Installation](samsung.md)

## Start with the local test

Open **Profile and settings** in the side menu and choose **Test player**. If the site is unavailable, the error panel also offers the test. The bundled 30-second clip is **intentionally silent**. It checks basic video decoding and navigation. It cannot verify online access, HLS, subtitles or audio.

| Symptom | First action | Next check |
| --- | --- | --- |
| TV missing in Device Manager | Verify both IPv4 addresses and restart after enabling Developer Mode. | Confirm the Mac address is in Host PC IP, the TV address is in SDB and both are on a network that permits local device connections. |
| Install rejected | Check the selected profile, original author and target DUID. | Review certificate validity, widget version, available space and install permission. Preserve the existing installation while investigating. |
| Blank screen immediately after launch | Press Home, reopen and record the model and platform. | Check the [engine table](compatibility.md). Inspect startup syntax errors with SDK tools using a test account. |
| Asked to sign in again | Sign in inside Film Night. The TV browser session is separate. | Check whether the app confirms that login was saved. Rejected credentials, verification challenges or unavailable storage can prevent automatic renewal. |
| C1 | Open a different title. | No supported player link was found for this title. Check availability and the provider's current title page. |
| P2 followed by letters | Verify that your account can play this title on the service. | The player page loaded but yielded no compatible source. Letters describe page features, not a password or a code to enter. A site change may require an adapter update. |
| Frequent short stalls | Pause with OK. Check the buffered time in **Down → Quality**. Try Auto up to 720p on adaptive streams. | [Adjust the buffer](../Remote%20guide.md#when-the-connection-slows-down) for brief outages. A longer buffer cannot sustain a stream that continuously exceeds the connection speed. |
| V1 | Retry after checking connectivity. | The player allows 30 seconds for startup and 75 seconds for a midstream stall. Try Auto or a lower tier if playback starts. |
| V2 or another V code | Try the local clip, then a different movie. | The video element rejected playback or raised a media error. The same number can have multiple causes. Check device codec support and stream availability. |
| Video plays without sound | Use **Down → Audio** to choose a track. | Check TV output and sound on another online title. The local sample carries no audio. |
| No subtitles or quality choices | Press **Down** and open **Subtitles** or **Quality**. | Some streams expose a single quality, no alternate audio or no supported caption file. A fixed tier cannot add resolution. |
| Missing search result | Clear filters, remove the year and type a distinctive word. | Visit Lists to load more chart titles. The site's partial matches and the TV's cached catalog are incomplete. |
| Watchlist looks stale | Open **My List → Refresh** and reload the website tab. | Check the same account and correct tab. Refresh after an unconfirmed save before trying the toggle again. |
| Playback resumes unexpectedly | Check the profile and episode version. On Continue watching, press Up and choose Start over. | Signing out keeps history. To erase this profile’s history, open **Profile and settings** and select Manage profile → Clear viewing data. |
| A title disappeared from Continue watching | Check whether a movie or the last available episode finished, or the card was removed. | Reopen the title from search. Removing a card keeps its position. Marking watched clears that version’s position. |
| No countdown at the end of an episode | Enable Autoplay next episode in **Profile and settings**. | Only consecutive episodes with the same version qualify. Arrow presses and hiding the app cancel the timer. |
| Subtitle delay has no effect | Check whether the selected track comes from a subtitle file. | Timing adjustments apply to file subtitles. The device may control embedded tracks. |
| PIN unavailable | Check that the device supports Web Crypto in the installed app. | Use HTTPS for a hosted build. Never post PINs in issue reports. |
| Seeking stops at 16× | Hold continuously for ten seconds on a long movie with room to seek. | Version 2.7.5 adds 32×. Versions 2.7.2–2.7.4 stop at 16× even if an older hint shows 32×. |

## When reporting an issue

Include the app version, TV model, Tizen version, actions on the remote, error code and whether the local clip played. If relevant, include a non-sensitive example title and whether the failure occurs on a second title.

Never include account details, cookies, signing data, a device ID, raw HTML, screenshots of login screens or complete stream URLs. A cropped picture of just the error text is usually enough.
