# Watch together: design

Status: design approved. The room server, shared player code and Android link are built and tested on a Mac. The server is online and passed the same checks there. This repository has no server address, so a normal build hides the feature. To run the server, see [server](../server/README.md).

## Goal

Friends in different homes watch the same movie or episode in step. When one pauses, everyone pauses.

**Not included:** voice or text chat, sending video through our server, sharing logins, public rooms.

## What people see

**Start a room.** On a title page or in the player, choose **Watch together**. The screen shows a 6-character code, a link and a QR code.

**Join a room.** On a TV, open the side menu, choose **Join a friend** and type the code. On a phone or computer, tap the link. Film Night opens the same title, episode and version. If the friend isn't signed in, they sign in first and then continue into the room.

**Watch.** Playback starts when everyone in the room is ready.

| What happens | What everyone sees |
| --- | --- |
| Someone pauses, plays or skips | The same thing on every screen, with "Paused by Sara" |
| Someone picks another episode | Every screen opens it and waits until all are ready |
| Someone's video stops to load | Everyone pauses: "Waiting for Sara, slow connection" |
| They are still loading after 20 seconds, with 3 or more people | The others continue. The slow person rejoins at the group's position |
| The same, with 2 people | An alert: **Keep waiting** or **Continue alone** |

## When someone leaves

**Two people.** Pressing Back to leave the video pauses the other screen and shows an alert:

> **Sara left**
> Paused at 24:10
>
> **Wait for Sara** · **Continue alone**

- **Wait for Sara** keeps the room open. The same code brings Sara back to 24:10, and both continue.
- **Continue alone** ends the room. The video carries on as normal playback and the code stops working.
- Pressing Back on the alert means Wait. It never ends the room by accident.

**The person who left** sees **Return to room** on the title page while the room is open.

**Lost internet.** The app reconnects by itself for 20 seconds under the "slow connection" message. After that, the same alert appears.

**Three or more people.** A short "Sara left" note appears and the video keeps playing. The alert appears only when one person remains.

## How it works

Each app loads its own video from the movie site with its own sign-in. The server only passes messages.

- **Server:** a Cloudflare Worker with one Durable Object per room, connected over WebSockets. It sleeps between messages to stay within the free plan.
- **Address:** a new `workers.dev` address, separate from any other site on the account.
- **Room state:** title number, page path, name and year, episode version number, position, playing or paused, and who is ready.
- **Same title:** the movie site's title and version numbers are the same for every account, so both apps can open the same version. The app checks the page path before opening it, because it came from someone else.
- **Staying in step:** the server's clock is the reference. Apps compare their position every few seconds. Under 1 second apart, nothing changes. From 1 to 3 seconds, playback speeds up or slows down by 5%. Above 3 seconds, it jumps.
- **Only deliberate actions are shared.** A pause caused by loading, opening a menu or following the room is never sent as "Paused by".

## Links

The link opens a small page on the server with **Open Film Night** and the code. The button opens `filmnight://join/CODE`, which the Android app will handle. Phones and computers get the same link after they are combined with pull request 2.

## Privacy and safety

- The server never receives logins, cookies, video links, subtitles or watch history.
- It receives the profile name shown to the others. A profile still called "Home" is shown as "Friend".
- Rooms hold up to 6 people. A room is deleted when it ends, or 3 hours after the last person leaves.
- Codes use 31 clear characters without 0, O, 1, I or L, giving about 890 million combinations. Wrong guesses are limited per connection.
- Anyone with the code can join while the room is open.

## Approaches considered

| Way | Trade-off |
| --- | --- |
| **TV first, then phones and computers** (proposed) | Can be tried soonest. A friend on a phone waits for step two |
| Every device at once | The 5 files that clash with pull request 2 must be fixed before anything can be tried |
| Direct connection between devices, no room server | Often fails on home networks and still needs a server to connect people |

## Order of work

1. Server, with tests for joining, pausing, leaving and expiry.
2. Shared player code and the alerts, with two simulated viewers.
3. Android TV screens and link, then a check with the P1 and a second copy on the Mac.
4. Combine with pull request 2 for phones and computers.
5. Samsung, LG and Fire TV use the same shared code but need their own device check. Apple TV is a separate app and needs its own version.

## To check early

- Whether the movie site allows one account to play on two devices at once. If it doesn't, each person needs their own account.
- Whether a 5% speed change is smooth on the P1. If it isn't, use small jumps instead.
