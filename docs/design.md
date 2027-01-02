# How Film Night works

[Home](../README.md) · [Engineering field notes](lessons.md) · [Development](development.md) · [Troubleshooting](support.md)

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

## Live catalog rows

[The feed loader](../app/feeds.js) restores each saved collection on startup. If no copy exists, bundled posters appear while the TV fetches the catalog. Home, Shows, Movies and Search share the results. Each All filter combines live and bundled titles of the same type by site ID. Sorting uses copies so the website order and page cursor stay intact. The app preserves the focused ID when possible.

| Row | Data source | Refresh policy |
| --- | --- | --- |
| Popular series | [Most Popular TV Shows](https://lisa.andrei-tarkovsky.net/archive/playlist/show/most-popular-tv-shows/) | Six hours. Load up to 20 pages automatically, then continue on demand. |
| New series | [New TV Show](https://lisa.andrei-tarkovsky.net/archive/category/new-tv-show/) | Six hours. Load five pages first, then two at a time near the end. |
| Iranian series | [Persian-language series by votes](https://lisa.andrei-tarkovsky.net/archive/advancedSearch/?genre=all&genre2=all&country=all&language=1&type=series&imdb=all&subtitle=both&dubbed=both&quality=all&order=votes&from=1894&to=2026) plus [Iran by country](https://lisa.andrei-tarkovsky.net/archive/series/country/iran/) | Seven days. Read both archives automatically, with a safety limit of 64 pages per source. |
| New releases | [New films](https://lisa.andrei-tarkovsky.net/archive/category/new-films/) | Six hours. Load 20 pages and fetch five more at a time near the end. |
| Drama | [Top 100 Drama Movies](https://lisa.andrei-tarkovsky.net/archive/playlist/show/top-100-drama-movies/) and the drama film archive by votes | Daily. Combine six picks, the chart and the first 20 archive pages. Fetch five more pages within 16 titles of the end. |
| Movie classics | [Top 100 Classic Movies](https://lisa.andrei-tarkovsky.net/archive/playlist/show/top-100-classic-movies/) | Daily. Combine the complete chart with eight bundled picks. |
| Animation | [Top 100 Animation Movies](https://lisa.andrei-tarkovsky.net/archive/playlist/show/top-100-animation-movies/) and the animation film archive sorted by votes | Daily. Combine the chart and eleven bundled picks with the first 20 archive pages. Load five more pages within 16 titles of the end. |
| Iranian movies | [Movies from Iran by votes](https://lisa.andrei-tarkovsky.net/archive/advancedSearch/?genre=all&genre2=all&country=1&language=all&type=film&imdb=all&subtitle=both&dubbed=both&quality=all&order=votes&from=1894&to=2026) | Seven days. Follow the film archive automatically, up to 512 pages. |

Popular and New default to the highest IMDb score and share the general Shows sort preference. The previous five-page initial load left *Friends* outside the first 40 titles. It was number 82 in the site's playlist and number 13 after sorting all 100 on the reference TV. The website controls membership and these positions can change.

Iranian series starts with the Persian-language chart. The country archive fills gaps including titles with missing dates. The combined row can include international productions tagged Persian by the site. Its separate popularity setting compares IMDb vote counts as reported by the site, including rounded Persian thousands and millions. Equal totals keep source order and missing counts follow known ones. The app has no viewing figures. Film Night uses the current year for the upper search bound.

On the reference TV the two sources yielded 183 unique IDs across 46 pages. *Shahrzad* appeared on page seven of the country archive and page one of the Persian-language chart. The app recognizes alternative spellings locally. A search result alone does not establish playback availability. For example, the site's *The Lion Skin* and *The Frog* pages returned no episode links during testing. The app does not open every title page during refresh.

Iranian movies uses the country field because the Persian-language filter also returned *Bad Boys* and *The Godfather Part III*. The site can include co-productions. Its Iran film query reported 297 pages during testing. The first 120 pages on the QN90F yielded 960 distinct movies, led by *A Separation*, *Children of Heaven* and *The Salesman*. Counts and placement can change. Both Iranian collections default to vote count and store independent sort choices.

Movie classics and Animation each default to IMDb rating and have separate sort settings. During a website check, both charts spanned 13 pages. Combining the displayed film IDs with bundled picks gave 106 classics and 110 animated films. Including the first 20 animation archive pages raised the second count to 205. A diagnostic run on the QN90F confirmed both counts, preserved every bundled pick and verified rating order. Five additional pages brought Animation to 238 distinct movies saved on the TV. Counts vary with the site. The vote ranking controls which archive pages arrive first. The selected sort applies to all titles loaded so far.

New releases uses the site's New films listing. The eight bundled picks give way to the live selection on page one. Newest sorts by year, preserving website order within a year. Drama uses genre 8 and defaults to IMDb rating. The QN90F saved 160 new releases and 228 dramas in the initial load. Five further pages per row raised the counts to 200 and 260 respectively.

The initial load saves each complete chart and the first New releases page. It then saves each archive every five pages or at the end. The TV stores up to 80 pages per collection including the chart. Browsing can continue in memory beyond that point. A refresh adds new titles from its first page at once and keeps the rest of the previous selection until the initial pages and any chart arrive. Duplicate IDs count once even when an entire archive page overlaps the chart.

The TV reads Iranian movie pages sequentially, waiting at least 350 ms between requests. The first load saves catalog entries and the page number after pages 1, 5, every 20 pages and on completion. Restarting within a week resumes after the last saved page. A weekly refresh keeps the previous complete selection visible until it finishes. Playback pauses fetching. Movies draws at most 84 posters at once, Search draws 48, and each live Home movie row draws up to 35. The app keeps the full list of IDs and moves the visible range as the viewer scrolls.

Home builds up to 35 posters per row. Shows and Movies keep a window of 84 buttons around the selection. Page merges preserve the selected ID. The background feed queue starts at most two page requests at once and prioritizes the selected row. At one page a minute a full refresh of every row takes hours, so each row that is due gets its first page before the most overdue row is finished. After a request limit the pace returns to normal step by step. Opening playback cancels pending feed work. Closing the panel resumes eligible feeds. Search reuses bounded, normalized title and alias entries.

Checks run on startup, return to the app, opening Home, Shows or Movies and every 15 minutes while browsing. The loader uses the TV session, follows only the expected next page and drops wrong types and duplicate IDs. It retains up to 20 completed pages each for Popular and New and saves both Iranian collections separately. An interrupted refresh can resume in the same session. A failed refresh keeps the last saved selection and allows another attempt after 30 seconds. Catalog data is separate from artwork, watch progress and website favorites.

## Language practice

The [catalog](../app/catalog.js) pairs two curated Home rows with the website’s [English](https://lisa.andrei-tarkovsky.net/archive/series/language/english/) and [German](https://lisa.andrei-tarkovsky.net/archive/series/language/german/) series archives. The site uses language tags for multilingual productions too. Searching “learn English” returned unrelated titles such as *The English Patient*. The [Extr@ listing](https://lisa.andrei-tarkovsky.net/post/series/5663109/extr%40/) specifically describes a language-learning sitcom. Searches for a German course including *Nicos Weg* produced no clear match. The German row instead offers listening practice, starting with [Maxton Hall](https://lisa.andrei-tarkovsky.net/post/series/5725491/maxton-hall-the-world-between-us/). The QN90F found original episode links for all fourteen recommendations, including 18 for *Maxton Hall* and 30 for *Extr@*. The previous first German pick, *Türkisch für Anfänger*, had a catalog entry without player links.

Each Home pick has a site ID, a topic and a listening prompt. The app reuses bundled entries where possible and loads the other posters from stable site image paths. Only the Home practice rows show the prompts. The broader Lists views use the site’s current order and load additional pages as the viewer scrolls. A page must stay in the selected language archive and advance by one page. Film Night filters out films and duplicate IDs and returns to the originating row on Back.

The user still chooses an episode and audio version. A listing does not guarantee in-app streaming, any particular subtitle language or original audio on every episode. Review the site listing, image and available player links when changing a pick.

## From the series page to the remote

The app parses the JSON assigned to `STREAM` without executing the website script. It matches IDs to the current title’s player links, combines duplicate resolutions and sorts seasons and episodes numerically. Multiple cuts become Left and Right choices on a single row. A lone season numbered zero appears as Season 1. Unmatched links stay accessible in a separate group. Playback and resume still use the site stream ID.

The TV shows the series poster immediately and keeps it under a sharper cover until the cover loads. The same image follows the selection into the episode list. Browsing uses static images and leaves the video decoder free until the viewer selects an episode. See [artwork selection and local caching](artwork.md) for providers, size limits and the per-show comparison.

## Continue watching

The Home row dispatches a separate resume action for OK and Play. It reads the saved stream ID and position, resolves fresh links through the normal account session and selects that exact version. For series the season model still groups and selects the episode behind the scenes. Normal detail pages keep their season browser. The app persists no media URL. A missing stream requires a new selection. A seek that lands more than five seconds early at initial playback pauses for confirmation before replacing the bookmark.

Back cancels any in-flight requests and restores focus by title ID. This matters because saving progress moves a title to the front of the row. [Regression checks](../tests/resume.test.cjs) cover both remote keys, cuts, timestamps, stale links, retry and cancellation.

Each profile stores an ordered row, a pointer to the most recently played version per title and a separate position for each stream. The upgrade imports legacy positions into Home. A checkpoint usually changes a single record. An accidental preview under ten seconds leaves the pointer alone. Pause and exit flush progress. Finished versions have their own watched flags. Removing a card keeps its point record, so selecting the version again can still resume.

The player offers **Up next** only for consecutive positive episode numbers or episode one of the immediately following season. It requires a unique match for the source version. The ten-second countdown is opt-in. Navigation, hiding the app or leaving the panel cancels it. A per-show intro offset applies only to **Play past intro**.

## Season and episode names

The site’s numbered stream records, data attributes and labeled playback buttons take priority. For missing names, the app checks [TVmaze](https://www.tvmaze.com/api) by IMDb ID. With no ID it looks for one matching catalog title and premiere year. It requests a show’s season list and gets episode names when you open a season. It matches regular episodes by the exact season and episode numbers. It skips unnumbered groups, specials and ambiguous matches. Different release orderings on the two sites can still yield different names for the same number.

The title service receives public show identifiers or a catalog title, season identifiers and the network IP. Requests omit credentials and referrers. Website credentials, stream addresses and viewing positions stay out of these requests. TVmaze can also supply artwork. Only the movie site controls the available videos and versions. Metadata loads asynchronously, so you can start watching immediately. Failure leaves numbered choices available.

[TVmaze](https://www.tvmaze.com/) provides fallback metadata under [CC BY-SA](https://www.tvmaze.com/api#licensing). Display labels may omit a repeated season prefix.

## Prefix lookup

Public builds search the bundled catalog, actor directory, starter examples and site results. For a personal Samsung build, download title.basics.tsv.gz and title.ratings.tsv.gz from the [IMDb non-commercial datasets](https://data.imdb.com/non-commercial-datasets/) and run the following from the repository root.

```sh
python3 scripts/search-index.py /path/to/title.basics.tsv.gz /path/to/title.ratings.tsv.gz
npm test
python3 scripts/tv.py build --profile FilmNightTV
python3 scripts/check-builds.py samsung
```

The Samsung packager automatically substitutes the ignored `search-index.local.js` for the starter file. The optional ignored `search-links.local.json` maps reviewed IMDb IDs to arrays of site ID and optional slug. Without it the generator checks the bundled catalog. Keep both files out of Git. Hosted and shared web builds always use the starter file.

The 2.40.0 reference build indexed the 2,000 most voted movies and 2,000 most voted series including miniseries in the 26 December 2026 [IMDb non-commercial datasets](https://data.imdb.com/non-commercial-datasets/). This snapshot is for personal use. Keep the data and the signed widget private. Join title.basics and title.ratings by tconst, exclude adult and undated entries and order each group by descending numVotes. Match only unique site listings by type, normalized name or original title, and year. Keep unconfirmed rows without a site ID or slug.

Search also indexes actor credits at startup. The prefix index includes forms with and without leading articles. Search merges these matches with regular ranking and live responses. A **Check site** card has an IMDb ID only. Selection queries the provider by full title and, when available, original name. Confirm the type, year, site path and either matching IMDb identifier or exact name before opening details. Lists and playback only use numeric provider IDs. Network failures, duplicates and unavailable titles keep a Back or retry action.

## Browse by actor

[Actors](actors.md) uses a separate search state so typing a name leaves title filters alone. The shared web UI mounts at most two rows of portraits, twelve while browsing and eight beside the keyboard. It filters names immediately, waits 420 ms after three characters before looking for site profiles and appends additional matches below local results. A sequence check ignores old responses.

Opening a portrait adds the selected film records to the local catalog in memory. An unambiguous site profile can extend the poster grid three pages at a time. Only the acting banner counts. Credits merge by film ID and the selected ID keeps focus through a rating sort, including when a page arrives behind Details. Native tvOS reads the same starter credits from the build export.

## Director and producer search

[The name pickers](../app/people.js) offer 100 shortcuts per role. We used 98 usable profiles from the movie site’s [director collection](https://lisa.andrei-tarkovsky.net/archive/playlist/show/best-movie-directors-of-all-time/) and added Asghar Farhadi and Abbas Kiarostami. The producer list is a curated selection across cinema and television. It has no official popularity ranking. Some shortcuts resolve a profile only when selected. The service may omit people or roles.

The picker checks the 100 featured names first. Exact names and surnames lead, followed by surname prefixes, full name prefixes, other word prefixes, substrings and initials. Ties keep the curated order. For example, **MI** puts Hayao Miyazaki ahead of Vincente Minnelli and Michael Mann. This order is a shortcut for the remote. It does not measure popularity.

After 350 ms with at least two characters, the picker searches the movie site. Only the current query in the current picker can add rows. Website matches append below visible choices without replacing the selected button. The picker retains up to 16 queries in memory for refinements and backspacing. Closing it clears that cache. Play/Pause moves to the first name and Left returns to the last key.

Only same-origin profile links matching the expected person path are accepted. Choosing a person loads up to five pages per batch. For each title the role comes from that profile’s credit banner. General crew names in the description or a matching film title alone do not qualify. Producer results can include executive producers. Both roles together require the same title ID on both lists. The app applies the other active filters and orders the matching titles by IMDb rating. Incomplete pages, absent labels and namesakes can limit coverage. The profile selections last for the current app session.

The QN90F check found *Interstellar* in the shared Christopher Nolan and Emma Thomas credits, and *Breaking Bad* among Vince Gilligan’s producer credits. Counts vary with the website.

## One search, from keypress to results

1. The input changes immediately. Local search examines the 84-title bundled catalog, loaded chart data and other known titles. It normalizes case, whitespace, Persian and Arabic characters and digits. It checks prefixes, fragments, optional years and limited spelling errors including adjacent transpositions.
2. After 500 ms without another edit, queries of at least two characters also reach the site. A distinctive word can provide a second chance for an incomplete multiword title. A sequence number prevents an older response from replacing a newer query.
3. Results merge by site ID. Active IMDb threshold, type, genre and year filters still apply. The score for matching the typed title determines which items qualify. When local matching fails, the app may offer up to eight website suggestions.
4. A recognized collection query or matching year takes priority. Literal matches come before spelling suggestions. Within each group, results sort by IMDb rating descending, then Top 250 position, title match and website membership. Missing ratings come last within each group. Later pages keep the same rules and preserve the focused poster when possible.
5. A blank search keeps the normal browsing order. The Top 250 screen preserves the site's chart ranking. A partially loaded catalog cannot guarantee a complete list of all matches on the service.

The reference TV loaded all 250 entries over 32 pages. A clean install starts with bundled shelves and fetches chart pages while browsing Lists. A completed local chart is a snapshot and can become stale. It is not a permanent feed of live IMDb changes.

## Website playlists in Search

The [Top Films directory](https://lisa.andrei-tarkovsky.net/page/top-films/) includes 21 movie playlists. The series menu adds two TV charts. The app indexes English names, slugs, Persian labels and selected shortcuts. On startup it checks the directory for new same-site playlist links, skipping the separate actor and director rankings. The packaged names remain available if the directory request fails.

An exact list name follows the playlist directly so a query like *James Bond* can return films without those words in the title. Search reads up to three pages at a time and checks the next path and item type. Moving down near the end requests the next batch. Search sorts the loaded entries by score. Lists keeps the source order. The details panel favors known franchises, then shows up to eight nearby films from the active list. TV results retain the season picker.

The QN90F returned entries for all 23 film and TV playlists. This checks the initial search batches, not every film or stream. The remote input check found all six Home Alone movies with a space, no space, extra space and an adjacent letter swap. The website returned unrelated results for the joined spelling. Film Night now sends the recognized name with normal spaces. A Shows-only filter produced an empty local search and resetting the filters restored the six movies without changing the query.

## Alternate movie names and recommendations

[Search](../app/catalog.js) normalizes spacing, punctuation, accents and Persian digits while retaining letters from other scripts. A site entry can supply Persian text, secondary labels and an alternate spelling in the URL. Each entry keeps up to six additional names through catalog merges. [Reviewed names](../app/discovery.js) use site IDs so regional releases, nicknames and transliterations can lead to the same watchlist item and playback position. A recognized alternate name also sends the primary title to site search. The built-in keyboard remains English and Persian. Coverage depends on available names.

Opening **Similar movies** or **Similar shows** requests the site's suggestions archive for that title ID and type through the TV session. The web app reserves the first positions for [reviewed relationships](../app/discovery.js). It fills the remaining positions with first-page suggestions in site order. The grid holds up to twelve titles of the same type. It excludes the current title and duplicate names. Movies also exclude recognized collection siblings and repeated franchises. Series use the existing show artwork cache. Repeat visits use the bounded catalog cache. No recommendation service receives watch history.

Series links use normalized names or known aliases and the original premiere year. The app first checks its local catalog. For up to two missing matches it can search the same movie site by title alongside the usual suggestions request. Those lookups share the 5.5 second deadline. They send no viewing history. A returned title must have a matching series path, name and year with a unique ID to earn a relationship badge. The site can also supply matches in its normal suggestions. Ambiguous or missing titles receive no badge.

Film links apply to every installment in a collection. They lead to the first film of the linked series. A missing poster can use the same search budget and must match the film ID. The native Apple TV interface does not have the Similar grid.

When fewer than twelve suggestions qualify, including after a timeout or error, Film Night looks for overlapping genres among available titles of the same type. Site genre tags take priority over the starter catalog's editorial genre hints. Genre overlap carries the most weight, followed by rating and release-year proximity. Without a match, the panel offers Back. A late response cannot replace the selection. The app remembers up to twelve recommendation grids in memory while browsing and clears the trail on exit.

## Collections with movies and series

[Captain Tsubasa and Digimon](collections.md#movies-and-shows) use reviewed movie-site IDs across both content types. The mixed collections share the same detail strip and search ranking as movies. The selected entry keeps its original type so the primary action can switch between Seasons and Play. Site editions have their own progress and favorites. A generic name match such as *Tsubasa* cannot add unrelated shows to the strip.

## Movie collections

The [collection index](../app/collections.js) combines the original 16 groups with [247 additional groups](../app/franchises.js) and one combined Spider-Man group. [Movies → Collections](collections.md) uses one poster per group and opens its first release. The grid keeps at most 84 cards mounted at once. Search ranks collection members by IMDb score and the detail page keeps release order. Star Wars episode numbers have a separate lookup so **Star Wars 4** opens *A New Hope*.

The combined **Spider-Man** card uses one browse key and reuses the 11 movie IDs from four collections. It opens the 2002 film even though *No Way Home* supplies the poster. Search and standard details use the full timeline, with the actor or Spider-Verse next to the position. Selecting one of the four smaller cards in the TV web app keeps that series in the strip. Either route shares progress, My List and favorites. The native Apple TV catalog puts the combined group first for its first-match details view. Similar movies treats all 11 as one group and links to *Venom* separately.

For **Zorro**, the TV web app has a collection key, titles and release years. Its browse card works before the provider IDs are available. The TV resolves **Zoro**, **Zorro** and **زورو** through the same provider search, then tries individual titles for missing entries. Only unique film matches with a provider path, a matching title or alias and the expected release year enter the strip. Playback, progress and lists use the resulting provider IDs. A single match opens on its own. Back dismisses a pending request and late replies cannot reopen the panel. The native Apple TV bundled catalog requires fixed IDs and does not include this lookup.

Shortcuts in [collections.js](../app/collections.js) have a minimum prefix length and a provider query. Once the matching shortcuts agree on one group, local results prioritize its films. For example, **TMN** and **Turtle Ninja** both query the full title *Teenage Mutant Ninja Turtles*. The 2007 listing is named *TMNT* and requires its own ID. Years disambiguate exact collection aliases. The strip follows release dates across reboots and crossovers, so its numbers describe release order only.

The movie site's film IDs distinguish the live-action Doctor Strange films from the 2007 animated film and Marvel’s Avengers from the 1998 film. The Jurassic collection includes the four Jurassic World movies. The site lists Home Alone 4 under The Wonderful World of Disney, so the index keeps the full site path separately from its short title. The title alone was ambiguous. Searching Rocky on the site showed unrelated films with the same name and omitted *Rocky Balboa* from the first ten. The index supplies release order, initial scores, aliases and poster paths. The site can update scores and art. Film Night uses its usual movie-site connection and individual IDs for playback, favorites and progress.

For [on-demand discovery](collection-coverage.md), the packaged Wikidata index maps normalized title and release year to a single candidate position. A candidate needs a numeric film ID and matching provider path. Duplicate IDs for the same position suppress that entry. Opening a matching film checks the group name and up to three missing titles in sequence. The TV skips requests for a complete group. Back and playback invalidate pending results. A late reply cannot replace a focused chapter. Nine partially indexed groups have additional title and year checks, including *Split* between *Unbreakable* and *Glass*. The native tvOS build uses the fixed catalog only.

The TV rebuilds the Collections grid when opened. It adds cards for groups with at least two confirmed titles in memory. Regular search, charts and feeds populate this same catalog. Live discoveries depend on which listings the TV has loaded since launch. Film Night sends search terms to the movie site. It never needs a viewer account or watch history on Wikidata.

On the TV, opening a film outside these sets also checks one search page for the base title using the same site and bounded search cache. This request runs independently of playback. The app ignores late responses when a different panel is open and keeps focus on the current action. Only matching film IDs are added. A title can form a collection when there is an original, contiguous numbered sequels starting at two and consistent release years. Duplicate part numbers or ambiguous originals suppress that row. This heuristic can miss differently named sequels or associate similar names. It does not search the entire website. The collection row shows the known installments independently of filters on the results screen.

The QN90F received 30 site entries per query during testing. The six Rocky films and three Nolan Batman films led their respective searches before and after the site responses. All nine posters loaded. On-device navigation checks opened another installment and returned to the original search result. They did not play the movies.

## What lives where

| Data | Location | Behavior |
| --- | --- | --- |
| TV session | TV app cookie store | Sent with account requests to the configured site. The app can renew an expired session. |
| Saved login | IndexedDB `FilmNightPrivate` on this TV | AES-GCM ciphertext and a non-exportable Web Crypto key. Available to the app for renewal. No default credentials in source. |
| My List and heart | Website Watchlist and Favorites, with TV cache | Shared with other signed-in devices on refresh. The site's Watched control is left alone. |
| Playback position | TV local storage | Positions, watched marks and the Continue watching row belong to the selected profile. Guest skips history writes. |
| Player preferences | TV local storage | Each viewer has track choices, subtitle style and timing, quality, buffer, intro and autoplay settings. Guest preferences are temporary. |
| Profile access | TV local storage | The optional four-digit PIN uses a random salt and PBKDF2-SHA-256 in Web Crypto. It deters casual access through the UI. Local storage remains accessible to someone with device or debugging access. |
| Search and poster data | Packaged catalog, memory, selected local caches | Live result cache is bounded. The Top 250 snapshot and some remote title metadata persist. |

The site uses a toggle operation. Blindly retrying a request after a lost response could undo the intended save. Film Night serializes writes, checks the title first and reads the collection afterward. When confirmation fails, use **Refresh** before trying again. Legacy local saves are merged once into Watchlist. An unconfirmed legacy save can remain visible locally. The app does not continuously re-add titles removed on another device.

List checks run on startup, resume, opening My List, explicit Refresh and approximately once a minute while browsing that screen. There is no push notification service. Concurrent edits from two devices can still race.

## Media path and controls

For supported HLS on a compatible runtime, the bundled hls.js player handles adaptive levels and tracks. Otherwise the app assigns the source to the HTML video element. Native fallback may have fewer controls. File subtitles use same-origin SRT or WebVTT cues rendered as text. HLS tracks are handled separately. A title can have only one language or quality. A 4K panel cannot create a missing 4K stream.

A tap skips 10 seconds. A hold previews a position, pauses the video as needed and commits one seek on release. The multiplier applies to a base preview rate of 20 media seconds per real second. At 2, 4, 6, 8 and 10 seconds the multiplier becomes 2×, 4×, 8×, 16× and 32×. It stays at 32× until release. The preview clamps at the start and end. Paused playback stays paused. This avoids starting a new network seek on every repeat event.

### Buffering on slow links

The [player](../app/playback.js) gives hls.js a rolling target of 60, 300 or 600 seconds. The default is 300. Only the preference is persisted. Keep the main HLS loader active on Pause. Do not copy segments into application storage or increase the separate seek preview budget.

With a known bitrate, hls.js 1.7.5 estimates the forward window as the smaller of the selected target and the larger of 30 seconds or 96 million bytes converted to seconds. It considers the measured and declared bitrates. For example, 4 Mbps gives roughly 192 seconds, while 1 Mbps can reach ten minutes. Segment boundaries, separate audio, bitrate variations and device quotas change the result. This is a soft budget. Start with a 90-second rewind window. The first 30 seconds match the previous target. Budget an estimated 24 million bytes for the extra minute using the larger of the declared and measured rates, including fragment peaks. Shorten this target on higher rates and return to 30 seconds on a buffer quota error. Browser eviction and segment boundaries still control actual retention.

Use the [media element's buffered ranges](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/buffered) to draw all downloaded sections under the moving playhead. The duration label counts only contiguous playable time at the selected position. Never count gaps left by seeking. Auto quality uses conservative bandwidth estimates. On a transient fragment failure after the built-in retries, keep the current player and retry at the current position with delays of 2, 5, 10 and 20 seconds. Continue at 20-second intervals while playable data remains. Cancel pending retries on exit or title change. Native HTML video controls its own downloads. The Apple preview requests a [five-minute forward buffer](https://developer.apple.com/documentation/avfoundation/avplayeritem/preferredforwardbufferduration) for network video and uses the system stall policy.

### Seek thumbnails

After a half-second hold, a 16:9 picture and overlaid time label follow the playhead. The app hides the catalog throughout playback. A second moving hardware video layer could drift outside the frame or reveal the screen behind it on the QN90F. Copying that layer directly to a canvas returned black pixels. Instead, Film Night uses [Mediabunny](https://mediabunny.dev/guide/reading-media-files) to read compressed keyframes and WebCodecs to decode them with a preference for software. A 320 × 180 canvas inside the border displays the result. The visible card measured 278 × 158 CSS pixels including the border on the TV.

For HLS, the app uses the lowest variant and looks up the segment containing the requested time. Segment timestamps are relative to the first video packet in that segment. The app reuses the segment for nearby samples. For direct MP4, the reader uses the file index. The main player stays paused. The app samples one position at a time, skips intermediate requests, hides a delayed picture after 700 ms and discards late callbacks after release. The picture can show an earlier keyframe. The time label always determines the final seek.

If the image decoder or source is unsupported, the fallback muted video stays centered over the moving timeline. A stall, missing player support or video larger than 1080p can leave just the time label. The active HLS level also needs AVC at 30 fps or less when those details are known. See [Samsung’s dual video playback limits](https://developer.samsung.com/smarttv/develop/guides/multimedia/simultaneous-video-playback.html). The app releases requests, the decoder and preview elements when the hold ends. It does not save preview frames or media URLs to disk.

## Trust boundaries and limitations

- The app needs to decrypt the stored login to renew a session. A non-exportable key does not prevent code running as the app from using it. Treat the TV, source and signing keys as trusted. Anyone with the remote may use the active account.
- The packaged page restricts scripts to local assets and frames to the movie-site origin for first-visit setup. The account origin is `lisa.andrei-tarkovsky.net`. Public metadata and art use TVmaze, TMDB, Metahub, Amazon image hosting and Manzoom. Media hosts vary by title. The Tizen network permission remains broad to permit those CDNs. The page policy allows HTTPS media, images and network requests, plus local and blob resources. Test redirects, sign-in, posters and media on real devices before narrowing this further.
- Account page requests check the configured origin. The widget permits network access to multiple origins because media and artwork may be hosted elsewhere. Media URLs can contain temporary access parameters. Never record them, cookies or page dumps in issues.
- **Sign out** removes the saved login and attempts website logout. Verified sign-out clears the local list cache. **Forget login** alone can leave a session active. Viewing progress persists on the TV and is shared by people using this app installation.
- The app does not provide DRM licenses, defeat access controls or solve verification challenges. Use the provider's supported player if the site requires one.
