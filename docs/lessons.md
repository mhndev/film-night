# Building Film Night on a real Samsung TV

[Home](../README.md) · [Setup](samsung.md) · [Troubleshooting](support.md) · [Architecture](design.md) · [Release history](../CHANGELOG.md)

The acceptance test was simple. Turn off the development computer, sit on the sofa, find a movie with the remote and play it with sound. Then press Back and land on the poster you chose. Several prototypes passed one part of that test and failed another.

These notes cover the decisions through version 2.33.0. The physical reference was a Samsung QN90F reporting Tizen 10.0. The earliest experiments predate the first Git snapshot. For later changes the links below point to code, repeatable checks and release notes. Measurements describe individual runs.

| What went wrong | Start here |
| --- | --- |
| The TV was online but the installer could not reach it | [Connection and signing](#two-addresses-and-two-certificates) |
| The screen went black or the TV asked for a login again | [Playback diagnosis](#four-different-black-screens) and [session checks](#when-http-200-meant-sign-in) |
| The picture moved but there was no sound | [Audio and track choices](#picture-without-sound) |
| The preview drifted, lagged or showed the catalog | [Seeking](#one-seek-per-hold) and [decoding](#when-the-preview-showed-the-app) |
| A season opened to a blank screen | [Season artwork](#why-we-stopped-opening-random-episodes) |
| A title disappeared from a shelf or search | [Catalog paging](#where-friends-went) and [search ranking](#rocky-versus-rockstar) |
| A person or poster moved while selected | [Focus stability](#keeping-the-selected-name-still) |
| A sequel was missing or an unrelated title appeared | [Collections and recommendations](#three-ways-to-group-movies) |
| A save looked successful and then vanished | [List reconciliation](#why-retrying-a-save-can-remove-it) |
| A fix worked on a laptop | [Device verification](#what-a-passing-test-proves) |

## Two addresses and two certificates

**The confusing part.** The TV asks for an IP while showing its own network settings elsewhere. The two values point in opposite directions. The TV needs the computer's local address in **Host PC IP**. The computer needs the TV's address in Device Manager or the install command.

On the reference TV, the number sequence **12345** worked in **Apps → App Settings**. The slim remote can bring up an on-screen number pad. Enable Developer Mode, fill the four fields, save and restart as prompted. Recheck both addresses after a network change. A router reservation can keep an address stable without changing the TV's automatic network settings.

**A successful connection only proves reachability.** Check the exact model and platform before signing. An update needs the original author identity. The distributor certificate needs to cover that physical TV. A public clone supplies neither. The [installer](../scripts/tv.py) checks the selected target, stages the runtime in a clean folder and compares packaged bytes with the source. It checks the device again before transferring the widget.

If an update fails, preserve the installed app while diagnosing it. Uninstalling can erase the saved login, lists cache and progress. To recover an older working version, check data compatibility and build that code with the original identity and a higher widget version. See [the complete signing sequence](samsung.md).

## Four different black screens

A photo of a dark panel was useful evidence of the symptom. The next useful fact was **what the viewer had just pressed**.

| Last action | First check | What it isolates |
| --- | --- | --- |
| Launched the widget | Can Home and the focus ring render after a cold start? | Packaging, script order and engine compatibility. The platform declared in the manifest alone cannot establish JavaScript support. |
| Selected Play | Can the blue profile button open **Test player**? Does a second authorized online title work? | Local decoding, account access, title availability and media startup are separate checks. |
| Entered a season | Can the episode list render with no external artwork? | The season picker should work without opening a stream. |
| Held an arrow while watching | Does the time label move? Does releasing land near that time? | Seek input and preview decoding have separate failure modes. |

The browser prototype could display the site. Its small controls, tab changes and separate player focus made it awkward from a remote. Embedding the site still left a separate origin in control of playback. A computer relay would have required the computer to stay awake for every viewing session.

The shipping widget owns focus, uses its own authorized session and sends supported sources to its own video element. It can start a second title with the Mac asleep. A listing may still lack an accessible stream. The app cannot supply missing provider access, unsupported codecs or DRM licenses.

**Diagnosis shortcut.** The [player](../app/playback.js) distinguishes a missing player choice (C1), a player page without a usable source (P2) and trouble starting or buffering video (V1 after 30 seconds at startup or 75 seconds during playback). Record the code and a public title. Never attach a raw provider page or signed media URL. See [the error table](support.md).

## When HTTP 200 meant sign in

A TV diagnostic displayed successful HTTP responses for several login-page requests. Each response still contained a sign-in form. The browser could already be signed in while the widget had a fresh session.

1. Check the returned page for the expected authenticated content. After submitting credentials, verify the next page. A form can arrive together with a newly established session.
2. Let simultaneous catalog and player requests share one renewal attempt. Otherwise several prompts can race for focus.
3. When saved credentials are rejected, stop automatic retries and let the viewer replace them. Keep the saved entry intact when verification is inconclusive.
4. Save only after successful sign-in. Read the encrypted entry back before claiming it was saved. Test restart, rejection, replacement and removal.

[The TV vault](../app/vault.js) stores encrypted data and a non-exportable key through IndexedDB. The app can use that key for renewal, so anyone using the signed-in TV may have account access. **Forget login** clears the saved pair. **Sign out** also attempts to close the website session. Neither is a reason to put a default password in the app.

Run [the account tests](../tests/auth.test.cjs) with synthetic data. Keep passwords, cookies and login captures off GitHub.

## Picture without sound

The viewer initially reported moving video without sound and later confirmed working sound. We did not isolate a single root cause. The local 30-second clip is deliberately silent, so it cannot settle that question.

Use a known audible online title. Check TV output, compare a second title, then try **Up** to cycle audio or **Down → Audio**. Track lists can arrive after the player starts. The app waits for available tracks and restores a matching label when possible. A stream can have different languages or resolutions from another version of the same movie.

For supported HLS, hls.js provides level and track controls. Native video playback may expose fewer choices. File captions and HLS subtitles take different paths. Check Persian text direction, timing, Off and switching back to Auto quality. A paused movie should remain paused after closing the menu. See [track handling](../app/options.js) and [menu tests](../tests/menu.test.cjs).

## One seek per hold

Holding Right generates many remote events. Sending a player seek for each event puts the network and decoder behind the viewer. Instead, the app remembers the starting point and playback state, moves a target using elapsed time and commits one main-player seek on release.

| Input | Expected behavior |
| --- | --- |
| Tap Left or Right | Skip ten seconds in that direction |
| Hold for half a second | Pause as needed and show a time target with a preview when possible |
| Hold for 2, 4, 6, 8 or 10 seconds | Show 2×, 4×, 8×, 16× or 32× respectively |
| Release | Commit the clamped target and restore the previous playing or paused state |

The multiplier scales the preview's base travel rate of twenty media seconds per real second. It does not change movie playback speed. A short sample reaches the end before the fastest stages. Test both directions in the middle of a long title, then repeat while paused and while reversing direction. [Hold tests](../tests/hold.test.cjs) check the boundaries. One early build advertised 32× while the implementation stopped at 16×. The hint and the timer now have a shared regression checklist.

## When the preview showed the app

![Widescreen preview attached to the timeline](seek-preview.png)

The first version moved a second muted video over the progress bar. On the TV, a hardware video layer could drift outside the rectangle or expose the catalog behind it. Copying that layer to a canvas returned black pixels. Desktop layout tests missed the issue.

**The fix took three changes.**

1. Hide the catalog while playing. Put the picture and timestamp in the same bordered card. Draw decoded pixels into a 320 × 180 canvas.
2. Use Mediabunny to locate a compressed keyframe and WebCodecs to decode it. For HLS, read the lowest variant and account for the first packet timestamp of each segment. For MP4, use the file index.
3. Keep one sample in flight. Drop superseded requests, hide a stale image after 700 ms and discard late results after release. The timestamp remains authoritative because the nearest keyframe may be earlier.

Unsupported sources may use a fixed muted preview or only the timestamp. This keeps seeking usable when a second decoder is unavailable. The app releases preview resources on exit.

**A misleading test.** A looped clip stalled after a jump. Repeating short segments with reset timestamps can break the timeline. Use a continuous test stream before diagnosing a player regression. One QN90F run measured 38 forward and 35 reverse updates without measured drift. See [keyframe tests](../tests/keyframes.test.cjs), [thumbnail tests](../tests/thumbnail.test.cjs) and [the release notes](../CHANGELOG.md).

## Why we stopped opening random episodes

The first series picker put every episode in one long list. The replacement groups choices by season, then by episode. Alternate versions share a row. **Left** and **Right** change the version, **OK** plays and **Back** restores the season selection.

We tried extracting a still from a random episode in each season. The user reported low-quality pictures and a black screen when entering a season. That experiment also made simple browsing depend on starting video. Version 2.10 moved the picker to static artwork.

- Render the show poster immediately. Keep it underneath the season image until the replacement has decoded. Use a locally rendered title card when the poster also fails.
- Compare artwork at actual TV size. A larger file can still show the wrong cast or crop the lettering. The [artwork review](artwork.md) records the source choices and the cases where the bundled image won.
- Limit the shared picture cache to 20 MiB and expire cached JPEGs after 30 days. This is the app's budget. A storage figure in Samsung App Settings cannot tell us the TV's available decoder memory.
- Use site episode names first. For gaps, look for a TVmaze ID match or one unambiguous title and premiere year. If names remain uncertain, keep the episode numbers. Only the movie site controls which episodes can play.

**Try it.** Move rapidly between seasons, open one before its cover finishes loading and press Back. A late picture or title must never overwrite the new selection. Check [series navigation](../tests/series.test.cjs), [poster fallback](../tests/posters.test.cjs) and [episode naming](../tests/titles.test.cjs).

## Where Friends went

Sorting a partial catalog made a familiar show look as if it had disappeared. The first five pages held 40 entries. *Friends* was number 82 in the site's Popular playlist. Loading 100 entries before comparing ratings brought it to position 13 on the reference TV. The website can change both membership and ratings.

| Row | What we learned | Current behavior |
| --- | --- | --- |
| Popular and New series | The first page says little about a show’s rank across the catalog | Load more pages and share a saved sort preference between Home and Shows |
| Iranian series | *Shahrzad* appeared on country page seven and Persian-language page one | Merge both sources by site ID. Parse Persian digits and rounded vote counts for popularity |
| Iranian movies | A Persian-language query also returned dubbed international films | Use the Iran country archive. Keep movie and series sort choices separate |
| Classics and Animation | The bundled rows had only eight and eleven films | Merge charts by ID and extend Animation from the archive |
| Drama and New releases | A fixed selection looked current even when it had stopped changing | Fetch both separately. Start Drama by rating and New releases by year |
| English and German practice | A language tag can describe one version of a multilingual production | Keep reviewed listening prompts on Home. Link to the larger language archives in Lists |

The [feed loader](../app/feeds.js) saves checkpoints, keeps existing results during refresh and pauses background work for playback. Catalog pages and rendered posters have different costs. Only mount nearby posters and preserve the selected ID when another batch changes its position. Test a failed page, restart and successful continuation. Counts from previous checks are [observations](design.md#live-catalog-rows), never fixed acceptance criteria.

## Rocky versus Rockstar

A rating sort alone let *Rise of Rockstar* and *Reel Rock* displace the movies the viewer meant. A strict website query had the opposite problem. Missing a space in *Home Alone* could leave the viewer with no useful result.

1. Search locally on each keypress. Normalize accents, spacing, punctuation, Arabic and Persian letter variants and digits. Compare title fragments and tolerate limited spelling errors.
2. Give a recognized collection, exact alternate name or matching year priority. Keep literal hits above approximate matches. Sort by IMDb score within each group. Preserve the user's filters.
3. After a short pause, query the site using the recognized name. If the first response is weak, try a distinctive word where applicable. Merge by ID and discard responses for old queries.
4. Preserve the typed title when a filter hides everything. **Reset filters** and **Clear all** solve different problems.

Try **homealone**, **Home Alnoe**, **Rocky 4**, **T2**, **Seven**, **Live Die Repeat** and **شهرزاد**. Then search **Home Alone** with the series-only filter enabled and use **Reset filters**. Alternate names share the same movie ID, progress and list membership. A name missing from both the site metadata and reviewed aliases may still fail.

[Ranking tests](../tests/rank.test.cjs) · [Playlist and filter tests](../tests/playlist-search.test.cjs) · [Alternate titles](../app/discovery.js)

## Keeping the selected name still

Typing **MI** briefly put Hayao Miyazaki first, then a later website response moved him. A debounce reduced traffic but could not protect a choice someone was about to select.

The picker ranks local surname prefixes immediately. It appends additional website names below visible matches, ignores replies for previous queries and remembers recent results during backspacing. On the reference TV, the list grew from six matches to twelve while the same button stayed focused. **Play/Pause** jumps to the first match. **Left** returns to the keyboard.

Choosing a director or producer checks the credit for that role. A mention in a description does not count. Selecting both roles intersects their title IDs. A useful cross-check is Christopher Nolan as director and Emma Thomas as producer for *Interstellar*.

**Regression test.** Delay a response, type another character, backspace and move focus before the response arrives. Assert the selected identity as well as the visible text. See [the stability test](../tests/people-stability.test.cjs) and [credit checks](../tests/people.test.cjs).

## Three ways to group movies

| Viewer intent | Data behind it | Boundary |
| --- | --- | --- |
| Find the next installment | **In this collection** uses reviewed IDs in release order and can discover numbered sequels | Ambiguous remakes, missing parts or renamed sequels can prevent automatic grouping |
| Explore the site's lists | **Lists** uses playlist membership and site order. Search can use the same list by name | Many playlists group genres or rankings. A playlist count cannot tell you the number of franchises |
| Find another film with a similar feel | **Similar movies** requests the site's suggestions and excludes recognized siblings | After an empty response, failure or timeout, matching genres from the TV catalog can supply alternatives |

A search for *The Avengers* also returned a 1998 film. *Doctor Strange* could mean an animated film from 2007. The 2.33.0 update uses [reviewed movie-site IDs](collections.md) to keep those releases separate. We used [Wikidata](https://www.wikidata.org/) as a discovery aid during development. The packaged index works without a runtime Wikidata request. Search terms alone still miss some films and the listings can change.

Some image sizes returned an HTML page with HTTP 200. If a standard poster fails to decode, the app tries a larger size from the same site, then displays the title. For missing artwork it checks the collection name and up to two film names when details open. Late replies cannot move focus or replace a new panel.

At 2.26.0 the app included 16 reviewed franchises covering 76 films. The site directory check covered 21 movie playlists and two TV charts. These counts overlap. Opening another film can discover a collection on demand. The app checks one search page for an unambiguous original and consecutive numbered parts in chronological order.

*Rocky Balboa* illustrates why the [reviewed index](../app/collections.js) still matters. A numbered-title rule misses it. The site also listed *Home Alone 4* under a longer title. Keep its verified path while presenting a shorter name. When adding a franchise, check the release year, site ID, poster and release order for each installment. Test a remake with the same title and verify that unrelated films stay out.

The [recommendations grid](similar.png) remembers where the user was. Open a recommendation and press Back twice. The first press should restore the selected recommendation and the second should return to **Similar movies** on the original page. On the QN90F, five search cases produced 36 loaded posters in total. That check exercised navigation without starting playback.

## Why retrying a save can remove it

The provider's list operation toggles membership. A response can disappear after the server has already applied a change. Sending the same action twice can therefore undo a successful save.

[The sync code](../app/sync.js) checks the current state, serializes writes and rereads the account list to confirm the outcome. If the result is uncertain, use **My List → Refresh** before retrying. An earlier local-only watchlist needed a one-time merge so that later removals on the website would stick.

| Control | Where to verify it |
| --- | --- |
| My List | Website Watchlist |
| Heart | Website Favorites |
| Watched | Separate site control that Film Night leaves alone |
| Resume | Local TV position for the selected title and stream. Starting another episode can replace the prior position |

Use a disposable test title, change the two lists independently and restore the original state. [The offline list suite](../tests/list.test.cjs) simulates ambiguous replies without touching an account.

## What a passing test proves

Run these commands from a checkout with Node 24 or newer. The first installs pinned development dependencies. The second runs the offline suite.

```sh
npm ci --ignore-scripts
npm test
```

For a targeted change, these commands exercise the failure modes described above.

```sh
node --test tests/auth.test.cjs tests/list.test.cjs
node --test tests/hold.test.cjs tests/keyframes.test.cjs tests/thumbnail.test.cjs tests/menu.test.cjs
node --test tests/series.test.cjs tests/artwork.test.cjs tests/posters.test.cjs tests/titles.test.cjs
node --test tests/feeds.test.cjs tests/iranian.test.cjs tests/iranian-movies.test.cjs tests/movie-collections.test.cjs
node --test tests/people-stability.test.cjs tests/collections.test.cjs tests/playlist-search.test.cjs tests/discovery.test.cjs
```

| Evidence | What it establishes | What still needs a check |
| --- | --- | --- |
| Offline fixtures | Parsing, order, timing, focus and error handling for known inputs | Current website behavior |
| Desktop preview | Layout, keyboard navigation and a repeatable screenshot | TV decoding, remote repeat events and actual audio |
| Signed installation and launch | The intended TV accepted the package and opened the app | Login, playback and actions inside the app |
| Temporary TV checks | Specific requests, counts, timing or focus transitions on that device | Physical appearance, what the viewer hears and other models |
| Viewer playback with the computer asleep | End-to-end use on the tested title and TV | Other codecs, firmware, accounts and titles |

Use the [device checklist](compatibility.md) before extending a compatibility claim. In a temporary test build, collect only the counts and pass/fail results needed for the question. Replace that build with a clean signed release and compare runtime files to the reviewed commit. Keep diagnostic endpoints out of the shipped code.

**For a public issue**, give the app version, TV model, platform, public title, exact button sequence, expected result and observed result. A synthetic example of a changed page is useful. Leave out personal photos, account details, cookies, device IDs, home addresses, raw site responses, signed media links, certificates and widgets.

## When the home screen lost its right half

The first Android emulator run had a 1920 × 1080 display and a pixel density of 2. A fixed viewport 1920 CSS pixels wide rendered much too large. [The build step](../scripts/build.py) now uses device width on the new web-based targets. The same layout fits the whole display and preserves the original Samsung viewport.

A second issue surfaced when pressing Pause as a frame loaded. The engine could emit a late waiting event, leave the loading label over a paused picture and eventually report a timeout. The player now clears the timer on Pause and waits again on Resume only if the video actually needs data. The [emulator captures](ports.md#android-emulator-checks) show the corrected layout and paused clip.

## Why the same catalog has several packages

The shared part is easiest to test with a bundled title list, local posters and a silent clip. Account access depends on where a platform stores cookies. Android can share its WebView jar with a native page client. LG needs an on-TV service with its own jar. A hosted Titan page still needs permission from the provider to read responses from another origin. Apple TV uses native views and an exported catalog. This is why the [verification checklist](ports.md#verify-a-model) records local playback, real sign-in and movie playback separately.

## A download can fail while video is still ready

An HLS segment request can exhaust its retries even when the viewer has several minutes left to play. Closing the player on every fatal network error threw that reserve away. [The player](../app/playback.js) now keeps the media source for temporary network failures after startup, waits and resumes loading at the current position. It reports the playable range under the playhead, ignoring later segments across a gap.

To reproduce the test, loop the silent clip into a local HLS VOD playlist longer than ten minutes. Serve the fixture on loopback. Pause near the start, confirm the counter advances and switch from five to ten minutes. Block new requests and verify that playback and a ten-second skip work inside the buffered range. In a separate run, limit one segment to 32,000 bytes per second and return HTTP 503 seven times on the next one before restoring it. The desktop test continued playing from the earlier segments and filled the buffer again without changing the paused position. Real footage may use the TV's available memory much sooner than the low-bitrate test video.

## A saved episode can have several versions

Keep the stream identifier when saving a position. A season and episode number can have multiple edits or audio versions, and the site's display order can change. Refresh the links before resuming and check the identifier. A separate resume action keeps the ordinary season picker accessible.

A plain local HTTP server returned the whole MP4 with status 200 and clamped the initial seek to zero. A server with byte-range support returned 206 and resumed correctly. Compare the first playing position with the requested timestamp and protect the bookmark if the seek failed. Test both servers as well as a segmented HLS playlist.

## Rewinding can reveal a gap

The old bar hid every section during a seek. Once the remote button was released, it showed only the range containing the new position. A jump just before the earliest retained segment made the entire bar go dark. Inspect every buffered interval to distinguish eviction from a gap.

With a low-bitrate local HLS fixture, pause at 1:42 with five minutes ready. Block further media requests and press Left five times. Previously, playback stalled after crossing the 30-second rewind window. With the new window the browser resumed at 0:52 with 5:58 playable and zero new requests. A jump beyond available history can still require network access. The timeline keeps later intervals visible while the missing part loads.

## A television display profile can still run a phone operating system

A widescreen Android emulator caught the density bug, but that run used a general Android system image. The next test installed the official Android TV API 36 image, verified `android.hardware.type.television` and `android.software.leanback_only`, resolved each TV launcher activity and sent remote keys. We verified the pictures after each step. An APK can install while its launcher or Back behavior still needs work.

Both APKs passed in that environment. They share a WebView host. Amazon-specific behavior needs a separate Fire TV check. Similarly, a browser can exercise the LG menu without proving its webOS service works. These differences are the reason the [test instructions](adapters.md) name the actual system used.

## Two seconds in a different episode erased the resume card

A single position per show created two problems. Sampling an episode overwrote the old position, and Home hid the new position if it was less than ten seconds. Now the TV saves each stream separately and keeps one pointer for the Home card. A two-second preview leaves that pointer alone. A deliberate seek can update it immediately. Deleting a card only changes row membership. Reproduce this with [the viewing tests](../tests/viewing.test.cjs) before changing storage keys.

The same test tracks storage writes. A later checkpoint inside the same episode writes one position record. With 1,000 synthetic shows the Home row creates 35 buttons and the grid creates 84. Focus can move hundreds of items without creating the whole list. The background feed scheduler queues the selected archive ahead of idle archives and cancels work when playback begins.

## A safe next episode needs more than a number

The next link in the page can be a different cut of the same episode. Use the original category key and require one unambiguous successor. A special, a gap or an unavailable version ends automatic playback. The optional intro shortcut uses a viewer-selected time for one show and requires an explicit press each time.

## Test what the remote actually did

A test once waited for the Apple TV library button to disappear. A player can cover the library while the button remains in the accessibility tree. The revised test waits for the playback clock, presses Menu and checks the restored focus. A screenshot and the simulator result bundle help separate media failures from focus issues.

For the TV web player, local HLS fixtures let us test without a movie login. A synthetic three-level playlist advertised 360p, 720p and 1080p. Choosing the adaptive ceiling kept automatic selection enabled, limited the maximum index to one after reopening and returned the index to unrestricted on Auto. This tests the selection logic. The actual network, supported audio tracks and available bitrates still depend on the stream and TV.
