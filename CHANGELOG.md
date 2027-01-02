# Film Night change history

## Unreleased — Touch and mouse for the new screens

- Scroll the full-screen Home, its wide first row, the season and episode strips and the related titles by swipe, wheel or drag again.
- Open Subtitles, Audio, Quality and Next episode by pressing their buttons under the timeline. They replace the separate Audio and CC buttons.
- Open the episode row with a swipe up or its own button, slide it and press an episode to play it.
- Hide the on-screen Back on Home, where there is nothing to go back to.
- All 69 tests passed, six of them new for the touch layer. Swipes, taps, mouse clicks and the wheel were simulated in a desktop browser with the mobile build and the silent test clip. This has not been run on a phone, in the desktop app or with an online title.

## Unreleased — Phone, tablet and desktop apps

- Run the TV app on phones, tablets and Android TV with Expo, and on computers with Electron. The screens are the same; `app/` is unchanged.
- Add swipe, tap, wheel and mouse input, with on-screen Back and player buttons.
- All 58 tests passed. Browsing and the silent test clip were checked on an Anker Nebula (D2431), an iPhone simulator, Android phone and TV emulators, and macOS. Sign-in and an online movie have not been tested on the phone and TV apps. iPad, Windows, Linux, the desktop installers and physical phones have not been tested.


## Unreleased — Player buttons and episode row

- Show Subtitles, Audio, Quality and Next episode as buttons under the timeline. Open them with Down or Up. Up no longer switches audio directly.
- Press Down again during a series to choose another episode of the season. The version you are watching is kept unless the episode has its own saved position.
- Keep the title's artwork on screen from Play until the first frame.
- Show the time left and when the title ends. The buffered time and target are now under Load ahead in Quality.
- All 60 tests and a debug Android build passed. The loading artwork, buttons, episode row, episode switching and loading Farsi subtitles were checked with online titles on an Anker Nebula P1. The new player has not been run on a Samsung TV.

## Unreleased — Full-screen Home, side menu and title pages

- Fill Home with artwork and details for the selected title. Browse one row at a time and open the menu with Left at the start of a row.
- Give movies and shows a full-screen page. Show related titles under movies, and seasons with episode pictures, lengths, dates and summaries under shows.
- Continue a series from its page with one press.
- Shrink large pictures on Android and Fire OS and keep the smaller copies on the device.
- Read a title's page quietly after a short stay, at most four a minute, and reuse it for Play.
- Remove the sort shortcut from Home. Use the filters in Shows and Movies. Home keeps the same order.
- All 56 tests, a debug Android build and random remote input in a desktop browser passed. Home, a movie page, a series page, picture shrinking and the start of one online episode were checked on an Anker Nebula P1. This layout has not been run on a Samsung TV or an emulator.

## Unreleased — Sign-in, playback and posters on Google TV

- Open the site's sign-in page on Android, where the first-visit cookie could not be saved. Show a short reason when a page fails to load.
- Continue sign-in when the site asks for another detail, such as a mobile number. Show the site's own message.
- Respect the site's request limit. Fill the shelves with one page a minute, wait after a 429 and then open the chosen movie without another press.
- Load playlists and captions without cookies on Android and Fire OS, whose web engine rejected them.
- Load site posters with the signed-in session on Android and keep them on the device. Leave posters in place while scrolling on every web build.
- All 55 tests passed. Sign-in, two movies and poster scrolling were checked on an Anker Nebula P1. These changes have not been run on a Samsung TV.

## 2.40.0 — Three-letter search and actor posters

- Index actor titles before a profile opens. [Generate a personal Samsung index](docs/design.md#prefix-lookup) for 2,000 movies and 2,000 series by IMDb vote count. The reference build has 1,680 saved site links and 2,320 titles that require a live lookup.
- Add *Constantine* (2005) and 45 Shah Rukh Khan credits. Check for shared titles when two profiles have the same name.
- Repair missing actor artwork and replace all ten *Friends* season covers. Refresh the cached covers on next use.
- All 49 tests passed. The Samsung QN90F reported 2.40.0 running and visible after installation. Prefix searches and remote navigation were checked in a browser preview. Online playback was not tested.

## 2.39.1 — The complete Ocean’s collection

- Include the 1960 original alongside the trilogy and *Ocean’s Eight*. Add poster references for all five films and label the original, remake and spin-off.
- Find all five with **Ocean 11**, **Occean Eleven** or **یاران اوشن**. Search by year to distinguish the two versions. **Ocean 8**, **Ocean 12** and **Ocean 13** prioritize the corresponding films.
- Passed 48 automated tests. Verified all five posters, search, changing editions and Back in a browser preview. The Samsung QN90F reported 2.39.1 running and visible after installation. Playback of the five films was not tested.

## 2.39.0 — Captain Tsubasa and Digimon

- Browse six Captain Tsubasa listings and 25 Digimon listings under **Shows → Collections** or **Movies → Collections**. Type **tsu** or **digi** to put these titles first.
- Show the format and year in release order. Open a movie with Play or choose a show's seasons. Keep separate site editions and progress.
- Verified all 31 poster images in a browser preview and passed 48 automated tests. See [the listings](docs/collections.md#movies-and-shows).
- The Samsung QN90F returned the site listings and reported version 2.39.0 running and visible after installation. Playback of these listings remains untested.

## 2.38.0 — Browse movies by actor

- Open **Actors** after **Lists** to explore [200 featured performers](docs/actors.md). Search by part of a name in English or Persian. Pick a portrait to see films by IMDb rating.
- Include 1,942 credits for 1,150 distinct movie-site listings. The TV web app checks for more matches and acting credits as you browse. Back restores your selection.
- Add the featured directory, name search and bundled credits to Apple TV. The native preview uses the packaged profiles only.
- All 47 automated tests passed. Checked all 200 profiles locally and added three [screenshots](README.md#screenshot-gallery).
- Installed [v2.38.0](https://github.com/mhndev/film-night/tree/v2.38.0) in place on the Samsung QN90F. The TV reported version 2.38.0 running and visible. Live actor searches and movie playback on this release still need a TV check.

## 2.37.0 — Short searches and automatic movie collections

- Type **parano** or **Paranormal Activities** to see eight films first, including *Tokyo Night*. The collection name and count appear above the results. Numbered searches keep the main films in sequence.
- Add 57 groups with movie-site IDs, including *The Omen*, *Evil Dead*, the *Dollars Trilogy* and *Ekhrajiha*. The shared catalog now covers 893 films in 264 groups.
- Check 1,182 more candidate groups as titles arrive in the TV web app. Open a film for additional matches. Newly confirmed collections appear on the next visit to **Movies → Collections**.
- Include a [coverage report](docs/collection-coverage.md) and a repeatable Wikidata import. The live catalog can change and a listing alone cannot establish playback.

## 2.36.0 — Spider-Man in release order

- Browse 11 Spider-Man films together or pick a single series in **Movies → Collections**. The four series share watch progress and saved items with the combined collection.
- Search for **Spider Man**, **Spiderman** or **مرد عنکبوتی**. Narrow the results with a release year, actor and title, or a shortcut such as **TASM 2**.
- Find *Venom* under **Similar movies** from any Spider-Man film and follow the link back from any Venom film.

## 2.35.0 — Zorro in Movies and Search

- Add a Zorro card under **Movies → Collections** in the TV web app. Search also understands **Zoro**, **زورو** and **Zoro 2**.
- Look for *The Mask of Zorro* (1998) and *The Legend of Zorro* (2005) on the movie site. Skip ambiguous matches, other adaptations and TV series.
- Use the first available release when the site only lists one. Keep the card selected on return and ignore responses after Back.

## 2.34.0 — Spin-offs and originals in Similar

- Prioritize 49 TV relationships and 11 pairs of film collections. Use the same Similar button to travel in either direction. Gold badges identify spin-offs, originals, prequels, sequels and crossovers.
- Check the current catalog and the movie site for a unique series title and premiere year. Preserve ordinary recommendations when a linked title is unavailable.
- Recognize **Better Call Sal** as a search for **Better Call Saul**.

## 2.33.3 — Ninja Turtles and Resident Evil

- Find all 11 indexed Ninja Turtles titles with **TMNT** or **Turtle Ninja**. The collection includes the 2007 animated film, crossovers and one short.
- Find eight live-action titles with **RE** and four animated films with **RE animated**. The two additions are *Welcome to Raccoon City* and the 2026 listing.
- Use the year to pick an edition. Search shows the year alongside the rating when two entries in the same collection share a name.
- Use working poster sizes for the Turtles films and retry smaller site artwork before displaying a title card.

## 2.33.1 — Find Doctor Strange while typing

- Recognize **Dr** and **Doctor** as whole words in title searches. Both live-action films lead from **DR S** through **DR STRANGE**, even without spaces. **Dr Str 2** selects the sequel.
- Use the full collection name for the website search and preserve literal film titles such as *Dr. No*.
- Check every keystroke, backspace, a delayed set of unrelated results, release years and the shared native catalog search.

## 2.33.0 — Browse movie collections

- Open **Movies → Collections** to browse [205 groups with 719 films](docs/collections.md). The 189 additions include Avengers, Doctor Strange, the Spider-Man series, James Bond and Iranian films.
- Search by collection, alias, episode or installment. Try **Dr Strange 2**, **Infinity War** or **Star Wars Episode 4**. Release order stays consistent on the film page.
- Keep alternate versions and unrelated namesakes separate. Retry missing film posters and retain the selected card while artwork loads.
- Share the index with the Apple TV catalog and load its rows lazily.

## 2.32.0 — Episode history, profiles and playback controls

- Keep a separate bookmark and watched state per version. Import previous positions into Home. Use **Up** on Continue watching for more actions, including removal with Undo. Open the saved season directly.
- Offer Up Next with an optional ten-second countdown. Preserve the stream version and stop at gaps, specials or ambiguous choices. Use the episode menu to set a manual intro shortcut.
- Add five local profiles, optional PINs and Guest. Separate clearing history, forgetting a login and signing out. Website lists remain shared.
- Add caption size, contrast, delay, rewind replay and adaptive quality up to 720p for eligible streams.
- Limit rendered posters, prioritize visible feed pages and suspend catalog work for playback. Fill short recommendation rows with labelled genre matches.
- Restrict page scripts and frames, disable Android third-party cookies and add shared pull request checks.
- Passed 43 automated checks, eight build checks and the [Apple TV simulator remote test](https://github.com/mhndev/film-night/actions/runs/52137187422). Verified remote interaction on the web interfaces in Chromium and a local HLS fixture. Installed and launched on the Samsung QN90F. Online playback and sign-in on this release still need verification on hardware.

## 2.31.0 — One-click resume and Similar shows

- Select a poster in **Continue watching** with OK or Play to resume the saved movie or exact episode version. Back returns to the selected poster. If the video cannot seek, the player pauses before starting over.
- Open **Similar shows** beside Favorite to see up to twelve series. The app filters out movies and duplicates and uses matching genres when site recommendations are unavailable.
- Passed 36 automated checks. Verified both resume paths in a browser with local HLS and seekable MP4 fixtures. Tested a non-seekable MP4 and local show recommendations. Installed and launched on the Samsung QN90F. Signed-in show recommendations and online resume still need physical testing.

## 2.30.0 — Short rewinds and compact player titles

- Request up to 90 seconds of HLS history within a bitrate-sensitive budget. Draw separate buffered ranges while seeking. Count only uninterrupted video ahead.
- Keep the player title on one line. Show the series, season and episode numbers and episode title. Full season names remain in the browser.
- All 35 automated checks passed. In a desktop browser, [five 10-second rewinds](docs/lessons.md#rewinding-can-reveal-a-gap) and playback worked with new media requests blocked. Checked the overlay at 720p and 1080p.
- Installed and launched on the Samsung QN90F. Live rewind behavior on the TV remains unverified.

## 2.29.0 — Shared catalog and TV adapters

- Select one adapter per web build from [the target registry](platforms/targets.json). Apple TV uses the same search, aliases, fuzzy matches and collection ranking through JavaScriptCore while keeping its native interface and player.
- Built eight targets and passed 35 automated checks. Verified both APKs on the [Android TV emulator](docs/ports.md#android-emulator-checks) with a silent clip. Checked details and Back in the Samsung simulator and exercised five staged interfaces in desktop Chromium.
- Added repeatable remote checks for Android TV and Apple TV. The [adapter guide](docs/adapters.md) records the limits of each check. This release has no new physical TV or live streaming results.

## 2.28.0 — Buffer video while paused

- Choose a one, five or ten minute rolling target in the web player. The default is five minutes. The progress bar shows how much is actually ready. On Apple TV the native player requests five minutes from the system.
- Keep playable video while retrying temporary HLS failures. Use conservative Auto quality changes, a short back buffer and an estimated forward byte budget.
- All 32 automated checks passed. In a desktop browser the low-bitrate test stream buffered 5:10 and 10:10 while paused. Playback and a short skip worked with new requests blocked. In a separate run the player recovered from seven consecutive HTTP 503 responses.
- Installed and launched on the Samsung QN90F. The TV reported the app running. The online buffer duration on that TV has yet to be measured.

## 2.27.0 — Build for multiple TV operating systems

- Select targets with [one build command](docs/ports.md). Keep Samsung signing, add Android TV and Fire OS debug APKs, an LG webOS IPK with a local service, and hosted Titan OS and web builds.
- Export the shared catalog to a native tvOS preview with local lists, search, collection links, episode groups and AVKit playback. Device signing and physical testing remain open.
- Open the silent test directly from the profile on new web-based targets. Scale layouts to the device width and avoid a loading timeout while deliberately paused.
- All 31 automated checks passed. Verified remote navigation and silent video in an Android emulator and the Titan package in a desktop browser. Both Apple targets compiled. No new physical TV or online streaming session was verified for this release.

## 2.26.0 — Alternate movie titles and Similar movies

- Match international names and nicknames, preserve alternate labels as listings change and show the matched alias in details.
- Browse site recommendations separately from sequels. Use local genre matches when the site cannot provide suggestions.
- All 25 automated test files passed. On the QN90F, simulated remote input found the expected first result for Seven, Live Die Repeat, Zootropolis, T2 and Home Alone. All 36 displayed recommendation posters loaded. Opening details and returning restored the selected poster in each case. The checks did not start playback.

## 2.25.0 — Search collections and recover filtered results

- Normalize spacing and minor spelling errors for known film collections. Reset filters without retyping the title, or choose Clear all for a fresh search.
- Search all 21 published movie playlists and both TV charts. Add Mountains, Animals and National Theatre Live to Lists. Check the directory for additional movie playlists at launch.
- All 24 automated test files passed. The QN90F found the expected local results for 16 curated collection names and returned live items for 23 film and TV playlists. The remote input checks verified four Home Alone spellings, opening details, filter recovery and returning to the results.

## 2.24.0 — More collections and sequel discovery

- Add Terminator, Home Alone, Back to the Future, Die Hard, Indiana Jones, Shrek, Jurassic Park and Lethal Weapon. Try T2, Terminator 5 or Home Alone 6.
- Check the movie site for numbered sequels in the background when opening other films. Leave playback available during the lookup. Ignore responses after the viewer has moved on.
- All 23 automated test files passed. The QN90F displayed all 40 new posters. The six movies in each of Terminator and Home Alone led the local and live results. The TV checks confirmed switching films and returning to search. They covered browsing only.

## 2.23.0 — Movie collections and title relevance

- Keep recognized collections and literal title matches ahead of spelling suggestions. Rank each group by IMDb rating. Search for Rocky, Rocky 4 or Batman.
- Browse installments in release order under the movie’s details. Eight collections have reviewed IDs. Other numbered sequels can be grouped from the loaded catalog.
- All 23 automated test files passed. On the QN90F, Rocky and Batman kept the intended films first after live search. The checks verified nine posters, moving between films and returning to the original poster.

## 2.22.0 — Live Drama and New releases

- Bring the site’s drama chart, drama archive and new films into Home, Movies and Search. Save separate sort preferences, with IMDb rating for Drama and newest year for New releases by default.
- All 22 automated test files passed. On the QN90F the diagnostic build checked sort menus, opening details, returning to the same poster and Home navigation. After an extra five pages per collection it saved 260 dramas and 200 new releases. These checks cover browsing and catalog storage.

## 2.21.1 — Simpler movie browsing

- Remove the Dubbed in Persian category from Home and Movies. All eight films remain available in other collections. Audio choices are unchanged.

## 2.21.0 — Movie classics and Animation

- Keep the original eight classics and eleven animated films. Merge the site's daily charts by film ID and continue into the animation archive as the viewer scrolls.
- Remember each collection's order separately. Start with the highest IMDb ratings. Keep the selected movie in focus when another page changes its position.
- All 22 test files passed. Desktop keyboard checks covered Home, Movies, sorting, details and returning to the same poster after the list grew. The website check covered both charts and 25 pages of animated movies.

## 2.20.0 — Widescreen seek preview

- Keep the picture inside a compact moving card by decoding a nearby video keyframe. Hide the catalog during playback. Center the hardware fallback and retain the target time if a picture is unavailable.
- The QN90F produced 38 distinct forward updates and 35 reverse updates across all speeds through 32× with no measured misalignment. A repeated test clip stalled after one jump. With a continuous one-hour HLS pattern, playback resumed after both jumps. Desktop checks also covered MP4 with HTTP range support. All 21 test files passed.
- Replace a German listing that had no episode links with *Maxton Hall*. The TV found original episode links for all 14 practice picks. This check covers links, not playback of individual episodes.

## 2.19.0 — English and German listening practice

- Add two Home rows with seven picks each. Show a listening topic on every poster and a tip in details. Search for *Extra English* or *آموزش زبان انگلیسی* to find *Extr@*.
- Press Left on the first poster to browse the site's English or German series archive. Both are also in Lists.
- All 20 test files passed. Desktop keyboard checks covered both rows, poster loading, details, navigation to Lists and return focus. The catalog checks verified listings and language labels. Playback availability depends on each episode.

## 2.18.0 — Iranian movies

- Find the site's Iran film archive on Home and in Movies. The TV remembers the preferred order separately from Iranian series. Search recognizes Persian and English names for selected films.
- Save the initial sync in stages and keep the last complete list during weekly updates. Limit the number of posters on screen while preserving focus.
- All 19 test files passed. A QN90F check confirmed 960 unique films in vote order at the first 120-page checkpoint. Desktop remote tests with 2,400 sample entries confirmed that Back restores the selected poster in the grid and on Home. These checks cover browsing. Individual streams depend on the site and the account.

## 2.17.0 — Scene previews through 32×

- Keep the muted preview open at 8×, 16× and 32× in both directions. Continue sampling one position at a time and jump to the displayed target on release.
- All 18 test files passed. A temporary QN90F check recorded preview updates at every speed and successful playback after both holds on a one-hour silent HLS test stream. The screenshot is from a desktop preview. No test server or reporting code ships in the release.

## 2.16.0 — Scene previews on the timeline

- Hold either direction for half a second to see a muted video preview above the seek target on compatible streams. The box follows the playhead through 4×. Faster speeds and unsupported streams keep the time label.
- Keep the main player in place while sampling scenes. Remove the preview on release, Back, a media error or a stall. Preserve the existing tap distance, speed steps and paused state.
- All 18 test files passed. The desktop preview used the silent test clip repeated as HLS. Temporary checks on the QN90F exercised MP4 and HLS playback, preview seeks, cleanup and resuming playback. No test server or reporting code ships in the release.

## 2.15.0 — Stable director and producer search

- Prioritize featured surname prefixes, recognize initials and append website suggestions below existing names. Reuse matching suggestions as the viewer types or deletes letters.
- Press Play/Pause to highlight the first suggestion. Press Left to continue typing from the last key.
- All 17 test files passed. With simulated remote input on the QN90F, MI put Hayao Miyazaki first and kept the same button focused as six matches became twelve. Selecting him returned 19 directing credits in the first five pages, including *Spirited Away*. The release excludes the diagnostic code.

## 2.14.0 — Iranian series and Popular loading

- Combine the Persian-language and Iran archives, save a weekly copy and sort by vote count by default. Keep this order independent of the other Shows filters.
- Load the current Popular playlist automatically. This brings later entries like *Friends* into the IMDb sort without requiring a long scroll.
- All 16 test files passed. On the QN90F a temporary verification build restored 183 distinct shows, 47 with reported vote counts. It opened three seasons with 59 episodes for *Shahrzad*, restored focus on Back and found *Friends* at position 13 of 100. The release excludes the diagnostic code.

## 2.13.0 — Show sorting and people search

- Default Popular and New series to highest IMDb rating. Save the selected order across Home and Shows. Offer both year directions, title and original site order.
- Add Director and Producer filters with 100 featured choices each, a remote keyboard and role checks on the site’s profile pages. Support both roles together.
- All 15 test files passed. A temporary QN90F check verified descending ratings on both screens, a typed name lookup, shared film credits and a producer’s series credits. The release excludes the test instrumentation.

## 2.12.0 — Live Popular and New series

- Replace the two fixed selections with paginated website categories. Place them together on Home and use the same collections in Shows. Update the counts, preserve remote focus and include new titles in search.
- Keep a local copy and refresh stale categories after six hours. Fall back to the last complete selection on a failed request.
- All 13 test files passed. An instrumented QN90F check verified 56 cached shows per category and retained grid focus. The release excludes diagnostic code.

## 2.11.0 — Series posters and alternatives

- Reviewed all 37 bundled shows. Load selected artwork for 36 and retain the clearer packaged edition of *Hatef*. See the [poster sources](docs/artwork.md).
- Keep a local poster underneath season art. Use an on-device title card for a missing series image. Look up additional live titles on demand when opening details.
- All 12 test files passed. An instrumented QN90F run loaded 14 grid posters and verified a cache hit, an alternate host and a local fallback for *Friends*. The release excludes the test instrumentation.

## 2.10.0 — Season artwork and local cache

- Use portrait season covers and a shared backdrop in the carousel and episode list. The picker no longer opens video streams. See the [37-show comparison](docs/artwork.md).
- Add 56 TMDB image references across 22 series and use live TVmaze and MetaHub matches. Cache up to 20 MiB of JPEGs for 30 days on the TV.
- All 11 offline test files passed. Rapid navigation reached Season 10 in the desktop preview. An instrumented QN90F check confirmed that the Season 2 cover loaded alongside 24 titled rows and that Back restored the picker. Physical screen appearance awaits viewer confirmation. The release was installed and the TV reported Film Night running and visible.

## 2.9.0 — Season and episode titles

- Display season names and episode titles in the carousel, episode list and player. Keep the site’s names and look up missing titles with TVmaze. Episode stills remain the source of season covers.
- Verified remote navigation with a live TVmaze lookup and sample video in a desktop preview. All ten offline test files passed. The reference TV confirmed installation and launch. Live title display on the TV awaits viewer confirmation.

## 2.8.1 — Episode stills

- Replaced external season artwork with a silent still from a random episode in each season. The widescreen carousel and episode list reuse that frame until you leave the show. The series poster handles missing frames.
- Tested preview loading with MP4 and HLS clips locally, including no playback or progress changes during browsing. Installed and launched on the reference QN90F. Live episode artwork still needs a viewer check.

## 2.8.0 — Series navigation

- Select a season poster, then an episode. Use Left and Right on a row to select an available version. Back restores focus. Returning to a series highlights the saved episode.
- Added matching [TVmaze](https://www.tvmaze.com/) posters with show artwork as a fallback. Kept playback inside Film Night.
- Verified grouping on four series pages and tested navigation in a desktop preview. Installed the signed 2.8.0 update on the reference QN90F. The TV reported Film Night running and visible with the browser closed. Season navigation and episode playback still need a viewer check on the TV.
- Added the [Film Night TV skill](skills/film-night-tv/SKILL.md) for future development and installation.

## 2.7.5 — Faster seeking

- Hold Left or Right for 2× at 2 seconds, 4× at 4, 8× at 6, 16× at 8 and 32× at 10. The same timing applies to rewind and fast-forward keys.
- Updated the player hint, screenshot and timing tests. Short taps still skip 10 seconds.

## 2.7.4 — Repository build

- Updated the on-screen seek hint to match the 16× cap. Seek behavior is unchanged.
- Added a portable installer with explicit device selection, a clean staging area and package checks.
- Added eight offline test suites, a locked development environment, screenshots and installation, compatibility, design, support and porting guides.
- Built and signed locally. The reference TV remained on 2.7.3 during this documentation update.

## 2.7.3 — Reference TV snapshot

- Typed searches sort by IMDb rating as each batch arrives. The focused result follows its title.
- The [v2.7.3 source](https://github.com/mhndev/film-night/tree/v2.7.3) matches the app installed and launched on the reference TV.

## 2.7.2 — Remote seeking

- Hold either direction to double preview speed every two seconds, with a 16× maximum. Taps still skip ten seconds.

## 2.7.1 — Website lists

- Linked My List to Watchlist and the heart to Favorites. Added one-time migration, membership checks, refresh and local caching. Watched remains separate.

## Earlier development

The project moved from browser experiments to a standalone TV widget. In-app playback, encrypted sign-in renewal, track selection, Persian captions, resume, collections, filters and tolerant search were added before the first Git snapshot. Temporary diagnostics and private session data are intentionally excluded.
