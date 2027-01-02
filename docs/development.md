# Development and release handbook

[Home](../README.md) · [Architecture](design.md) · [Samsung installation](samsung.md) · [Platform builds](ports.md)

## Build for another TV

Run `python3 scripts/build.py --help` for the target list. Read the [platform guide](ports.md) before installing SDKs or connecting to a device. The [build driver](../scripts/build.py) stages only runtime assets. The [platform adapter](../app/platform.js) handles remote keys, app exit and local page transports. The [catalog exporter](../scripts/catalog.cjs) feeds the native Apple app. Run `npm test` before rebuilding affected targets. Test each package on its own OS before promoting its compatibility status.

Read the [adapter contract and simulator instructions](adapters.md). After building, run `python3 scripts/check-builds.py TARGET` for the outputs you intend to use. Check the [Apple TV action](https://github.com/mhndev/film-night/actions/workflows/tvos.yml) separately from the local JS tests.

## Reproduce the Samsung build

Clone the repository locally. See the [engineering field notes](lessons.md) for the failures behind the regression tests. The reference environment used macOS, Node 24, npm 12, Python 3.13, Tizen CLI 2.5.25 and SDB 4.2.36. The CLI must have access to your Samsung signing profile. The app itself uses plain HTML, CSS and JavaScript. No server, npm runtime or transpiler is deployed to the TV.

```sh
npm ci --ignore-scripts
npm test
python3 scripts/tv.py build --profile FilmNightTV
```

The first command downloads pinned development dependencies. The test run uses synthetic data without a real login. The build uses a temporary staging folder and writes the signed widget to `dist/FilmNight.wgt`. Its certificate and signature data vary by signer. Compare packaged runtime files when checking reproducibility.

For a quick layout test serve only the app directory. Keep the listener on loopback.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory app
```

In a clean browser profile open [the preview](http://127.0.0.1:8080/). Use a 16:9 viewport such as 1440 × 810. Use arrows, Enter and Escape. For screenshots of the player, open **Profile and settings** in the side menu and select Test player. It is also available on the error panel when the website is offline. Close the preview and stop the server. No login is needed for these screens.

## Source map

| File | Ownership |
| --- | --- |
| [app/config.xml](../app/config.xml) | Tizen TV profile, identity, version, privileges and network permissions |
| [app/index.html](../app/index.html) | Script order and containers. These classic scripts share a scope. Keep launch.js last. |
| [app/core.js](../app/core.js) | Catalog normalization, aliases, fuzzy matching, families and ranking on web and Apple TV |
| [app/platform.js](../app/platform.js) and [targets](../platforms/targets.json) | Adapter contract and build selection |
| [app/viewers.js](../app/viewers.js) | Profile selection, PIN, Guest and per-viewer storage |
| [app/watching.js](../app/watching.js) | Position migration, watched marks, Continue watching actions and Up Next |
| [app/launch.js](../app/launch.js) | Views, focus zones, key handling, dialogs and navigation state |
| [app/screen.css](../app/screen.css) | TV layout, focus, poster grids, player and captions |
| [app/library.js](../app/library.js) and [art](../app/art) | Seed metadata, shelves, posters and wide backgrounds. IDs link catalog items to files. |
| [app/search-index.js](../app/search-index.js) | Public starter titles. See [prefix lookup](design.md#prefix-lookup) for personal Samsung builds. |
| [app/catalog.js](../app/catalog.js) | Site parsing, filters, charts, result merging, typo tolerance and score ordering |
| [app/discovery.js](../app/discovery.js) | Alternate names by site ID, site recommendations, local genre scoring and grid navigation. Verify the title, release year, site ID and poster before adding a release. |
| [app/franchises.js](../app/franchises.js) | Reviewed film metadata for the expanded index. Check each provider ID, slug, year, release order, title and aliases. Update the [browse list](collections.md) and run the collection and playlist tests before shipping. |
| [app/collection-index.js](../app/collection-index.js) | Generated movie series hints. See [coverage and refresh instructions](collection-coverage.md). |
| [app/collections.js](../app/collections.js) | Verified film IDs, aliases, release order, on-demand numbered sequel lookup and detail navigation. Check the site ID, slug, year and poster for each new entry. |
| [app/actors.js](../app/actors.js) and [app/stars.js](../app/stars.js) | Actor navigation, name matching, portraits, starter credits and movie-site IDs. See [directory maintenance](actors.md#maintaining-the-directory). |
| [app/people.js](../app/people.js) | Featured names, person keyboard, site profile lookup and role-specific credit matching |
| [app/feeds.js](../app/feeds.js) | Live series and movie rows, paging, refresh, saved results and focus |
| [app/playback.js](../app/playback.js) | Session renewal, requesting player pages, playback, audio, progress and seek timing |
| [app/series.js](../app/series.js) | Grouping by season and episode, version selection and remote focus |
| [app/artwork.js](../app/artwork.js) | Reviewed editions, provider ranking, image validation and bounded IndexedDB storage |
| [app/titles.js](../app/titles.js) | Site labels, matching missing titles to TVmaze, late updates in the series browser and player |
| [app/options.js](../app/options.js) | Track menus, quality selection, subtitle parsing and timed rendering |
| [app/sync.js](../app/sync.js) | Watchlist and Favorites, one-time migration, account readback and cache |
| [app/vault.js](../app/vault.js) | Encrypted persistent login in IndexedDB |
| [scripts/tv.py](../scripts/tv.py) | Check the connected model, build, sign, verify package contents, install and launch |

## How to change it safely

- **New runtime file** — Add it to the HTML in dependency order, to the staging list in the installer and to the package test. Add any script dependency to the test harnesses that load the classic scripts.
- **New catalog item** — Add a unique site ID, kind, title, year and same-origin path. Add the poster under the same ID. Featured titles also require a wide image. Check the visible label in English and Persian. Do not copy signed URLs into the catalog.
- **Site markup change** — Reduce the failure to a small invented HTML fixture. Write a parser regression test first. Preserve origin checks and the login-page distinction. Avoid logging a real response.
- **Player update** — Pin the same hls.js version in package.json and the lockfile. Copy its full `dist/hls.min.js` and corresponding license from the installed package. The full build supports alternate audio and subtitle handling. Retest both online and local playback.
- **Account or list change** — Test failed and expired login, an ambiguous toggle response, fast repeated presses, connection loss, sign-out and a switch to a different account. Use a disposable account for any live writes.

## Test coverage

| Suite | Main assertions |
| --- | --- |
| [Viewing](../tests/viewing.test.cjs) | Migration, preview, write size, profiles, logout, next episode, intro, captions, adaptive cap, deep focus and feed cancellation |
| [Name suggestions](../tests/people-stability.test.cjs) | Short surnames, delayed and stale site replies, focus, backspacing, initials and Play/Pause |
| [People](../tests/people.test.cjs) | Both name menus, live-style fixtures, intersection, keyboard and reset |
| [Series sorting](../tests/ordering.test.cjs) | Five orders, Home and Shows, persistence, missing values and focus |
| [Language rows](../tests/languages.test.cjs) | Practice tips, site IDs, bilingual queries, both archive shortcuts, pagination, type filters and Back |
| [Movie classics, Animation, Drama and New releases](../tests/movie-collections.test.cjs) | Chart pagination, archive overlap, search, separate sort choices, deep focus, saved results and interrupted refresh |
| [Iranian movies](../tests/iranian-movies.test.cjs) | Country and type filters, checkpoint recovery, sorting, bilingual lookup, deep focus, poster limits and failed refresh |
| [Iranian series](../tests/iranian.test.cjs) | Persian vote labels, overlapping archives, bilingual lookup, independent sorting, cache, failure handling and focus |
| [Series feeds](../tests/feeds.test.cjs) | Automatic Popular, incremental New, deduplication, navigation, cache restoration, expiry and failed page handling |
| [Navigation](../tests/navigation.test.cjs) | D-pad transitions, login focus, player references and parsing |
| [Series](../tests/series.test.cjs) | Season and episode order, alternate cuts, artwork fallback without video, resume, playback and Back |
| [Show posters](../tests/posters.test.cjs) | Catalog coverage, provider fallback, cache reads, focus, late responses and escaped title cards |
| [Artwork](../tests/artwork.test.cjs) | Distinct covers, trusted sources, validation, eviction, expiry and cancellation |
| [Titles](../tests/titles.test.cjs) | Site priority, Persian labels, unique matches, missing names, delayed responses, focus, player and offline behavior |
| [Search](../tests/rank.test.cjs) | 250 synthetic chart positions, score filter, Persian normalization and English spelling errors |
| [Playlist search](../tests/playlist-search.test.cjs) | All 23 film and TV playlist names, collection spacing, typo correction, filter recovery, dynamic directory links, paging and Back |
| [Alternate names and related films](../tests/discovery.test.cjs) | Original scripts, localized names, catalog updates, recommendations, nested Back, offline matching, stale replies and empty states. |
| [Spin-offs](../tests/spinoffs.test.cjs) | Bidirectional links, year and type checks, exact poster IDs, missing site results, stale replies and Back. |
| [On-demand collections](../tests/lookup-collections.test.cjs) | Zorro names, title and year checks, missing editions, cancellation, retry, focus and cached navigation. |
| [Collection discovery](../tests/collection-index.test.cjs) | Partial input, numbered releases, every generated title/year pair, live gap filling, duplicate editions, Back and new browse cards |
| [Movie collections](../tests/collections.test.cjs) | Literal and approximate matches, collection ordering, combined and individual Spider-Man strips, filters, year, editions, remote focus, late sequel responses, offline behavior and return to results |
| [Ordering](../tests/sort.test.cjs) | Per-key sort, missing scores, deduplication, delayed pages, focus and fallback suggestions |
| [Preview frames](../tests/keyframes.test.cjs) | Decode ownership, segment offsets, cancellation, stale work and fixed fallback |
| [Seek preview](../tests/thumbnail.test.cjs) | Both directions through 32×, moving timestamp, mute, single outstanding seek, release, cancellation, timeout, 4K fallback and separate HLS reader |
| [Player](../tests/hold.test.cjs) | Four seek keys, exact time boundaries, 32× cap, pause, reversal and losing focus |
| [Track menu](../tests/menu.test.cjs) | Persian cues, selecting quality or audio, Off and restoring playback |
| [Account](../tests/auth.test.cjs) | Encrypted storage, renewal coalescing, invalid login, replacement and clearing |
| [Lists](../tests/list.test.cjs) | One-time merge, independent buttons, unknown responses and offline cache |
| [Buffer controls](../tests/buffer.test.cjs) | Paused switches, remote navigation, preference validation, gaps, quota backoff, native fallback and end of video |
| [Package](../tests/package.test.cjs) | Script order and syntax, matching player binary, consistent versions and artwork |

Tests simulate browser state and playback. They do not prove a live title is playable. Run the [physical device checklist](compatibility.md) before declaring another TV supported.

## Release checklist

1. Preserve the widget ID, package ID and original author for in-place updates. Increment the version in config.xml, package.json and the root lockfile entries.
2. Run all test files and build from a clean checkout. Confirm no extra scripts, private addresses or signing material are present in tracked files.
3. Review the [user guide](../Remote%20guide.md) and update UI hints, tests and screenshots together. Record version-specific limitations in the [change history](../CHANGELOG.md).
4. Follow [installation](samsung.md) on the intended TV. Record whether a release has merely been built, actually installed, or tested by a viewer.
5. Inspect `git status --short` and `git diff --cached --stat`. Review the full diff and every screenshot before pushing to the public repository. Tag the exact tested commit. Keep keys, device-bound widgets, diagnostic builds, local deployment settings, website captures and setup logs outside Git.

## Dependencies and provenance

[Mediabunny 1.66.8](https://www.npmjs.com/package/mediabunny/v/1.66.8) is loaded on demand for seek thumbnails. Keep the unmodified browser bundle from `dist/bundles/mediabunny.min.cjs` as `app/mediabunny.min.js` with its [MPL license](../app/MEDIABUNNY-LICENSE.txt). The package test checks both files against the locked dependency. For long seek tests use a continuous timeline and distinct segment timestamps. Repeating short segments without signaling discontinuities can cause playback to stall after a jump.

The packaged [hls.js](https://github.com/video-dev/hls.js) full build is version 1.7.5. Its [license notice](../app/HLS-LICENSE.txt) travels with the app. jsdom and fake-indexeddb are development-only dependencies. Node and Samsung tooling are installed separately. The silent 960 × 540 H.264 sample is a local player check. The bundled catalog and poster artwork reflect the linked movie service at development time. Artwork and branding belong to their respective owners. No general redistribution license is granted here.
