# How Film Night works

[Home](../README.md) · [Development](development.md) · [Troubleshooting](support.md)

## Why the TV owns playback

A web page inside a frame can own its controls and focus. A parent app cannot reliably drive a separate origin's player or read its playback state. Opening the browser also loses the app's remote navigation. A computer proxy would require a running computer for each movie. We chose a packaged app that makes its own authenticated requests and hands compatible media to a video element on the TV. No background service runs on the Mac.

```mermaid
flowchart LR
    R[TV remote] --> UI[Film Night]
    UI --> C[Catalog and search]
    UI --> L[Watchlist and Favorites]
    UI --> V[Film or episode]
    C --> S[Site session]
    L --> S
    V --> S
    K[(TV login vault)] -->|Renew session| S
    S <-->|HTTPS| W[lisa.andrei-tarkovsky.net]
    S -->|Supported media URL| P[Video element and hls.js]
    P <-->|Media and tracks| M[Site or media host]
    P --> D[(Local resume and settings)]
    C <--> D
    L --> D
```

The packaged web runtime is still a web engine. The viewer stays inside Film Night. No browser tabs or mouse are required. The app does not share the TV browser's login.

## Website contract

[The movie site](https://lisa.andrei-tarkovsky.net/) supplies movie pages, user account features and the player. These integration points were observed in the site's own pages. Treat them as changeable. There is no separate IMDb API connection or guarantee of a stable third-party interface.

| Task | Site surface | What to check when it changes |
| --- | --- | --- |
| Account | `/user/login/` and home | The site can return a login form alongside a fresh cookie. Verify the next authenticated page. HTTP 200 alone proves little. |
| Search | `/search/`, `/archive/advancedSearch/` | Results, title links, score text in Persian digits, genre text and the next-page link. Exclude sidebars. |
| Collections | `/archive/playlist/show/` and archive pages | Slugs in `charts`, pagination and order. The Top 250 is the site's snapshot. |
| Film or series | `/post/film/` or `/post/series/` | Player choices for the selected title. The STREAM object maps versions, seasons and episode numbers to stream IDs. |
| Playback | The selected stream page | Supported HTTPS video references, tracks and quality levels. Dynamically assembled or protected players may fail. |
| Lists | `/user/watchlist/` and title-page controls | Check Watchlist and Favorites separately. Read current membership before toggling. Confirm the result by rereading the account list. |

If the website changes domains, review ownership and authorization before any migration. The origin appears in network checks, sign-in copy, tests and the encrypted login context. Changing it blindly could send account information to the wrong service. Require a fresh login for a different origin.

## From the series page to the remote

The app parses the JSON assigned to `STREAM` without executing the website script. It matches IDs to the current title’s player links, combines duplicate resolutions and sorts seasons and episodes numerically. Multiple cuts become Left and Right choices on a single row. A lone season numbered zero appears as Season 1. Unmatched links stay accessible in a separate group. Playback and resume still use the site stream ID.

Season covers use the existing series poster while the TV samples an episode. Each season selects one episode uniformly from its numbered rows, regardless of how many versions it has. The normal player link is preserved. The preview prefers the smallest advertised resolution of that episode's first version.

The focused season loads first, followed by neighboring cards. A single muted, detached video element seeks to an early frame and draws it onto an in-memory canvas. HLS uses the bundled player where supported. The preview never calls play or writes Film Night progress. Opening an episode page and fetching video segments can still use bandwidth and appear in the provider’s access logs. No separate artwork provider is queried.

Preview work stops on playback, leaving the series, hiding the app or a ten-second timeout. The show poster remains available when metadata is missing, a stream fails or the TV cannot provide a frame. Stills stay in memory while navigating the show. No frame or signed video URL is saved to disk by the app.

## Season and episode names

The site’s numbered stream records, data attributes and labeled playback buttons take priority. For missing names, the app checks [TVmaze](https://www.tvmaze.com/api) by IMDb ID. With no ID it looks for one matching catalog title and premiere year. It requests a show’s season list and gets episode names when you open a season. It matches regular episodes by the exact season and episode numbers. It skips unnumbered groups, specials and ambiguous matches. Different release orderings on the two sites can still yield different names for the same number.

The title service receives public show identifiers or a catalog title, season identifiers and the network IP. Requests omit credentials and referrers. Website credentials, stream addresses and viewing positions stay out of these requests. TVmaze supplies names only. It never determines the video, thumbnail or selected version. Metadata loads asynchronously, so you can start watching immediately. Failure leaves numbered choices available.

[TVmaze](https://www.tvmaze.com/) provides fallback metadata under [CC BY-SA](https://www.tvmaze.com/api#licensing). Display labels may omit a repeated season prefix.

## One search, from keypress to results

1. The input changes immediately. Local search examines the 84-title bundled catalog, loaded chart data and other known titles. It normalizes case, whitespace, Persian and Arabic characters and digits. It checks prefixes, fragments, optional years and limited spelling errors including adjacent transpositions.
2. After 500 ms without another edit, queries of at least two characters also reach the site. A distinctive word can provide a second chance for an incomplete multiword title. A sequence number prevents an older response from replacing a newer query.
3. Results merge by site ID. Active IMDb threshold, type, genre and year filters still apply. The score for matching the typed title determines which items qualify. When local matching fails, the app may offer up to eight website suggestions.
4. Typed results sort by IMDb rating descending, then available Top 250 position, title match and website membership. Missing scores sort last. Later pages enter the same order. The focused poster is retained when possible.
5. A blank search keeps the normal browsing order. The Top 250 screen preserves the site's chart ranking. A partially loaded catalog cannot guarantee a complete list of all matches on the service.

The reference TV loaded all 250 entries over 32 pages. A clean install starts with bundled shelves and fetches chart pages while browsing Lists. A completed local chart is a snapshot and can become stale. It is not a permanent feed of live IMDb changes.

## What lives where

| Data | Location | Behavior |
| --- | --- | --- |
| TV session | TV app cookie store | Sent with account requests to the configured site. The app can renew an expired session. |
| Saved login | IndexedDB `FilmNightPrivate` on this TV | AES-GCM ciphertext and a non-exportable Web Crypto key. Available to the app for renewal. No default credentials in source. |
| My List and heart | Website Watchlist and Favorites, with TV cache | Shared with other signed-in devices on refresh. The site's Watched control is left alone. |
| Playback position | TV local storage | Last position and stream ID per title. Starting another episode can replace the prior episode's position. |
| Player preferences | TV local storage | Subtitle label and audio choice per title, quality tier across titles. Applied when present. |
| Search and poster data | Packaged catalog, memory, selected local caches | Live result cache is bounded. The Top 250 snapshot and some remote title metadata persist. |

The site uses a toggle operation. Blindly retrying a request after a lost response could undo the intended save. Film Night serializes writes, checks the title first and reads the collection afterward. When confirmation fails, use **Refresh** before trying again. Legacy local saves are merged once into Watchlist. An unconfirmed legacy save can remain visible locally. The app does not continuously re-add titles removed on another device.

List checks run on startup, resume, opening My List, explicit Refresh and approximately once a minute while browsing that screen. There is no push notification service. Concurrent edits from two devices can still race.

## Media path and controls

For supported HLS on a compatible runtime, the bundled hls.js player handles adaptive levels and tracks. Otherwise the app assigns the source to the HTML video element. Native fallback may have fewer controls. File subtitles use same-origin SRT or WebVTT cues rendered as text. HLS tracks are handled separately. A title can have only one language or quality. A 4K panel cannot create a missing 4K stream.

A tap skips 10 seconds. A hold previews a position, pauses the video as needed and commits one seek on release. The multiplier applies to a base preview rate of 20 media seconds per real second. At 2, 4, 6, 8 and 10 seconds the multiplier becomes 2×, 4×, 8×, 16× and 32×. It stays at 32× until release. The preview clamps at the start and end. Paused playback stays paused. This avoids starting a new network seek on every repeat event.

## Trust boundaries and limitations

- The app needs to decrypt the stored login to renew a session. A non-exportable key does not prevent code running as the app from using it. Treat the TV, source and signing keys as trusted. Anyone with the remote may use the active account.
- Account page requests check the configured origin. The widget permits network access to multiple origins because media and artwork may be hosted elsewhere. Media URLs can contain temporary access parameters. Never record them, cookies or page dumps in issues.
- **Sign out** removes the saved login and attempts website logout. Verified sign-out clears the local list cache. **Forget login** alone can leave a session active. Viewing progress persists on the TV and is shared by people using this app installation.
- The app does not provide DRM licenses, defeat access controls or solve verification challenges. Use the provider's supported player if the site requires one.
