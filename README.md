# Film Night

A movie app you control with the TV remote. **Samsung Tizen is the hardware-tested version.** You can also build for Android TV, Google TV, Android-based Fire TV, LG webOS, Titan OS, web browsers and Apple TV. These new targets are experimental. Start with the silent test clip before signing in.

[AI setup prompt](#install-with-an-ai-assistant) · [Engineering lessons](docs/lessons.md) · [Screenshots](#screenshot-gallery) · [Install on Samsung](docs/samsung.md) · [Use the remote](Remote%20guide.md) · [Check a model](docs/compatibility.md) · [Troubleshoot](docs/support.md) · [Choose your TV](#choose-your-tv) · [Adapters and simulator tests](docs/adapters.md)

![Film Night home screen with the Play button focused, a featured film and a row of posters](docs/home.png)

*Home screen rendered from the packaged catalog in a clean desktop preview. Actual availability depends on the website and your account.*

## Install with an AI assistant

Connect your computer and TV to the same network. Copy this prompt into an AI assistant that can run commands on your computer. A chat-only assistant can walk you through the steps.

```text
Use https://github.com/mhndev/film-night and follow its README.
Identify my TV’s OS, check compatibility and build the right version.
Install and test it where supported.
Guide me through any steps I need to do myself.
```

## Choose your TV

Look under **Settings → System → About** or **Support → TV information**. Find the operating system and version. A brand alone may identify several different platforms. For example, [Panasonic lists several systems](https://television.panasonic.com/en-gb/pages/faqs). Use the matching OS row for Panasonic and other brands.

| What the TV reports | Build target | What you get |
| --- | --- | --- |
| Samsung Tizen | [samsung](docs/samsung.md) | Signed WGT for the TVs on your certificate. Previous versions played movies on a QN90F. |
| Android TV or Google TV | [android](docs/ports.md#android-tv-and-fire-os) | Debug APK. Details, remote navigation, silent playback and Back checked in the API 36 Android TV emulator. |
| Amazon Fire OS, Android-based | [fireos](docs/ports.md#android-tv-and-fire-os) | Separate debug APK tested on Android TV. Actual Fire OS testing is pending. Excludes Vega OS. |
| LG webOS TV | [webos](docs/ports.md#lg-webos-tv) | IPK inspected. Browser interface tested. LG service and TV testing pending. |
| Titan OS | [titan](docs/ports.md#titan-os-and-web) | Hosted HTML5 app. Desktop-tested. Requires hosting and a supported launcher. |
| Apple TV box with tvOS 17+ | [appletv or appletv-sim](docs/ports.md#apple-tv) | Native SwiftUI preview with fewer features. [Simulator playback and remote test passed](https://github.com/mhndev/film-night/actions/runs/52137187422). Device signing required. |
| Other modern TV browser | [web](docs/ports.md#titan-os-and-web) | Hosted browser preview. No guarantee of installation, sign-in or streaming. |
| Roku TV, TiVo OS, My Home Screen, Vega OS or older proprietary systems | No native target | Check for a usable browser if a preview is enough. Otherwise there is no supported build yet. |

**Unknown model?** Check the TV's About screen or the manufacturer's specification sheet before installing anything. Titan OS and TiVo OS are different. An Apple TV streaming app on another brand's TV does not mean that TV runs tvOS.

Read [builds and installation by platform](docs/ports.md) for tools, commands, limitations and a test plan. No account or movie subscription comes with the app. Enter passwords only into a trusted local build or official sign-in screen. Keep certificates and passwords out of chat.

On Samsung, follow the [installation guide](docs/samsung.md). Enter the computer's address under **Host PC IP**. Use the TV's address in the installer. Reuse the same author certificate when updating.

## Why this exists

The original test on a Samsung QN90F could open the movie site in the TV browser. Selecting small links with a pointer, switching tabs and controlling the site's player from the sofa made a simple movie night hard. An always-on computer would have solved some integration problems but would have made watching depend on another device.

The original Samsung Tizen app and the other web-based builds share one interface. Apple TV uses native controls and runs the same [catalog search and ranking code](app/core.js) over the bundled data. Every screen has a selected control reachable with the remote. The app reads supported movie pages in its own session and plays video in its own player, so the same buttons work across titles. This also makes the app dependent on the site's page structure. If that changes, a developer may need to update the integration.

### What took us from a browser tab to a TV app

Read the [engineering field notes](docs/lessons.md) for the experiments, fixes and tests behind Film Night. Three good places to start are [the login page that returned success](docs/lessons.md#when-http-200-meant-sign-in), [the preview that showed the app instead of the movie](docs/lessons.md#when-the-preview-showed-the-app) and [the disappearing search result](docs/lessons.md#keeping-the-selected-name-still).

## What you need

The following walkthrough, remote guide and screenshots describe the reference Samsung app. Check [platform differences](docs/ports.md) before following them on another OS.

| Requirement | Details |
| --- | --- |
| TV | **Tested on Samsung GQ85QN90FATXZG**, a QN90F reporting Tizen 10.0. See the [model table](docs/compatibility.md) before trying another TV. |
| Content | An account with playback access at [lisa.andrei-tarkovsky.net](https://lisa.andrei-tarkovsky.net/). Catalog, lists, ratings and player pages come from this site. No separate IMDb key is used. |
| Setup | A computer, Samsung developer tools, a signing profile for the target TV and a shared local network during installation. |
| Watching | TV remote and internet access. No casting, local server or additional streaming hardware required. |

This is an independent personal client. Use it only with content you are authorized to view. This repository contains the app, artwork and a silent test clip. It contains no subscription, user login or movie library downloads.

## First movie

1. **Already installed?** Open Film Night. If it opens on My List or Lists, press **Back** for Home. For a fresh TV, follow [installation and signing](docs/samsung.md).
2. Press **Up**, **Left**, **OK** from the featured movie to search. Try a short name such as `interstel`. Choose **فارسی** for Persian input.
3. Choose a poster, then **Play**. Sign in on the TV if prompted. For a series, open **Seasons**, pick a season, then choose an episode.
4. Press **Down** for subtitles, quality or audio. Tap **Left/Right** to skip 10 seconds. Hold to move the preview faster. Release to jump.
5. Select **+ My List** for the site's Watchlist or the **heart** for Favorites. An item can belong to both. See [what syncs](docs/design.md#what-lives-where).

## Watching together

Select the **blue face** to switch profiles, use Guest, set a PIN or turn on autoplay. Up to five profiles can keep their own progress and playback preferences on the same TV. Everyone uses the same movie-site account, Watchlist and Favorites. Guest can see the lists but cannot edit them and leaves no local playback history.

| On the remote | What happens |
| --- | --- |
| **OK** on Continue watching | Resume the saved episode and version. A short preview of another episode leaves your place intact. |
| **Up** on that poster | Start over, open Episodes or Details, mark watched or remove the card with Undo. |
| **Play/Pause** in an episode list | Mark a version watched or unwatched, set an intro length or play past the intro once. |
| **Down → Subtitles → Style, timing & replay** | Preview text size and contrast, adjust file timing or turn on temporary subtitles for rewinds. |
| **Down → Right → Quality** | Choose **Auto up to 720p** on compatible adaptive streams. |

The [remote guide](Remote%20guide.md) covers the controls and shared-account privacy. These features use the web player. The native Apple TV preview has a smaller feature set.

## Screenshot gallery

Select any picture to open it at full size. These captures use the actual app in a clean local browser session. The Home and collection previews show the bundled picks before the TV loads the website listings. Movie classics starts with eight and Animation with eleven. The series views use sample streams, [TVmaze](https://www.tvmaze.com/) titles and [TMDB](https://www.themoviedb.org/tv/1668-friends/seasons) season covers. The last two show the bundled silent test clip, which has no subtitle tracks.

| Search for Ocean’s Eleven | Browse all five films |
| --- | --- |
| [![Five results for the misspelled query occean eleven](docs/oceans-search.png)](docs/oceans-search.png) | [![Ocean’s Eleven with the original, trilogy and spin-off in release order](docs/oceans.png)](docs/oceans.png) |

| Shows → Collections | Captain Tsubasa | Digimon |
| --- | --- | --- |
| [![Browse movie and TV collections](docs/anime.png)](docs/anime.png) | [![Captain Tsubasa with all six releases](docs/captain-tsubasa.png)](docs/captain-tsubasa.png) | [![Digimon with the first tri. film selected](docs/digimon.png)](docs/digimon.png) |

| Browse 200 actors | Type a name with the remote | Choose a movie |
| --- | --- | --- |
| [![Actors with portraits and a movie for each person](docs/actors.png)](docs/actors.png) | [![Tom on the actor keyboard](docs/actor-search.png)](docs/actor-search.png) | [![Leonardo DiCaprio’s movies by IMDb rating](docs/actor-movies.png)](docs/actor-movies.png) |

| Type PARANO | Browse all eight releases |
| --- | --- |
| [![Paranormal Activity leads the partial search](docs/parano.png)](docs/parano.png) | [![The release strip with Tokyo Night highlighted](docs/paranormal-activity.png)](docs/paranormal-activity.png) |

| Search for Spider Man | Browse all 11 films in release order |
| --- | --- |
| [![Spider Man search with eleven matches](docs/spider-search.png)](docs/spider-search.png) | [![No Way Home open with Across the Spider-Verse highlighted](docs/spider-man.png)](docs/spider-man.png) |

| A spin-off from Shrek | Return to the original film |
| --- | --- |
| [![Puss in Boots appears first with a Spin-off label](docs/spin-off.png)](docs/spin-off.png) | [![Shrek appears first with an Original film label](docs/original-film.png)](docs/original-film.png) |

| Ninja Turtles in release order | Resident Evil live-action films |
| --- | --- |
| [![Ninja Turtles with Out of the Shadows selected](docs/turtles.png)](docs/turtles.png) | [![Resident Evil with Apocalypse selected](docs/resident-evil.png)](docs/resident-evil.png) |

| Search after typing DR S | Avengers in release order | Doctor Strange and its sequel |
| --- | --- | --- |
| [![Both live-action films at the top after DR S](docs/dr-search.png)](docs/dr-search.png) | [![Avengers with Infinity War selected](docs/avengers.png)](docs/avengers.png) | [![Doctor Strange with Multiverse of Madness selected](docs/strange.png)](docs/strange.png) |

| Continue watching options | Profile and playback settings |
| --- | --- |
| [![Episode, time and actions for a saved show](docs/more.png)](docs/more.png) | [![Profile settings, including autoplay](docs/settings.png)](docs/settings.png) |
| **Up Next with optional countdown** | **Subtitle preview** |
| [![Play next, Episodes and Stop with a sample stream](docs/next.png)](docs/next.png) | [![English and Persian preview with large text](docs/caption.png)](docs/caption.png) |

| Browse with the remote | Filter movies |
| --- | --- |
| [![Home rows with a series in focus](docs/browse.png)](docs/browse.png) | [![Movies filtered to new releases](docs/movies.png)](docs/movies.png) |
| **Search as you type** | **Open a movie** |
| [![On-screen keyboard with matching titles and IMDb sort indicator](docs/search.png)](docs/search.png) | [![Movie detail with English and Persian title, Play, My List and Favorite](docs/detail.png)](docs/detail.png) |
| **Find Edge of Tomorrow by its other name** | **Similar movies using the local genre fallback** |
| [![Live Die Repeat opens Edge of Tomorrow](docs/alternate-title.png)](docs/alternate-title.png) | [![Matching films with Terminator Genisys highlighted](docs/similar.png)](docs/similar.png) |
| **Resume a saved episode with OK** | **Similar shows using local genres** |
| [![Continue watching with a sample timestamp](docs/continue.png)](docs/continue.png) | [![Matching shows for Breaking Bad](docs/similar-shows.png)](docs/similar-shows.png) |
| **Choose the next Rocky film** | **Browse the Dark Knight trilogy** |
| [![Rocky II in focus with all six films in release order](docs/rocky.png)](docs/rocky.png) | [![Batman Begins, The Dark Knight and The Dark Knight Rises](docs/batman.png)](docs/batman.png) |
| **Terminator in release order** | **Choosing Home Alone 2** |
| [![Terminator 2 selected among six installments](docs/terminator.png)](docs/terminator.png) | [![Home Alone 2 highlighted next to the original](docs/home-alone.png)](docs/home-alone.png) |
| **Keep your search and remove filters** | **Find a film by number** |
| [![Reset filters with Shows selected and Home Alone entered](docs/reset-search.png)](docs/reset-search.png) | Try **Rocky 4**, **T2** or **Home Alone 6**. |
| **Choose a search filter** | **Sort the Shows grid and Home rows** |
| [![Search with Director and Producer controls](docs/filters.png)](docs/filters.png) | [![Sort menu with rating, year, A–Z and site order](docs/sort.png)](docs/sort.png) |
| **Find a director** | **Find a producer** |
| [![Director shortcuts and name keyboard](docs/directors.png)](docs/directors.png) | [![Producer shortcuts and name keyboard](docs/producers.png)](docs/producers.png) |
| **Browse shows** | **Open a series** |
| [![Upgraded posters in the Shows grid](docs/shows.png)](docs/shows.png) | [![Friends details and Seasons button](docs/show-detail.png)](docs/show-detail.png) |
| **Browse Iranian series** | **Sort by popularity** |
| [![Iranian series filter selected before sync](docs/iranian.png)](docs/iranian.png) | [![Separate sort menu for Iranian series](docs/iranian-sort.png)](docs/iranian-sort.png) |
| **Drama** | **Sort Drama** |
| [![Drama before sync](docs/drama.png)](docs/drama.png) | [![Drama sorting options](docs/drama-sort.png)](docs/drama-sort.png) |
| **Movie classics** | **Animation** |
| [![Movie classics before sync](docs/classics.png)](docs/classics.png) | [![Animation before sync](docs/animation.png)](docs/animation.png) |
| **Browse Iranian movies** | **Sort Iranian movies** |
| [![Iranian movies before the first sync](docs/iranian-movies.png)](docs/iranian-movies.png) | [![Separate sort menu for Iranian movies](docs/iranian-movies-sort.png)](docs/iranian-movies-sort.png) |
| **English and German practice** | **Listening tip for Extr@** |
| [![Home rows for English and German listening practice](docs/language-practice.png)](docs/language-practice.png) | [![Learning English with Extr@](docs/listening-tip.png)](docs/listening-tip.png) |
| **Choose a season** | **Choose an episode and version** |
| [![Friends seasons one to five with the red second season selected](docs/seasons.png)](docs/seasons.png) | [![Friends Season 2 with episode 3 selected beside its season cover](docs/episodes.png)](docs/episodes.png) |
| **Pause or seek** | **Choose subtitles, quality or audio** |
| [![Video timeline and 32× seek hint](docs/player.png)](docs/player.png) | [![Playback settings showing the subtitle tab](docs/tracks.png)](docs/tracks.png) |

| **Five minutes ready while paused** | **Change the buffer target** |
| --- | --- |
| [![Time ready ahead on the playback bar](docs/buffered.png)](docs/buffered.png) | [![One, five or ten minute buffer targets](docs/buffer-options.png)](docs/buffer-options.png) |

### Streaming on a slow connection

On a supported HLS movie press **OK** to pause and let more video load. The time above the bar shows what is ready now. Press **Down → Left** to change the buffer target. Five minutes is the default. Choose ten for a longer reserve or one to save data. Higher bitrates and TV memory can limit the result. For a sustained slowdown, try **Quality → Auto** or a lower resolution. See the [remote guide](Remote%20guide.md#when-the-connection-slows-down).

The two buffer images use a simulated HLS stream built from the silent test clip.

### Preview a scene while seeking

Hold **Left** or **Right**. On compatible streams a muted picture follows the progress bar at every speed through **32×**. The picture updates in steps. Use the timestamp to see where you will land when you release. The picture and border move together. On some streams the preview stays centered or shows just the time. This desktop capture uses a one-hour silent HLS test pattern with a frame counter in seconds.

[![Small video preview above the current position at 32×](docs/seek-preview.png)](docs/seek-preview.png)

### Find a director in two letters

In **Search → Director**, press **Left** and enter **MI**. Press **Play/Pause** to highlight Hayao Miyazaki and **OK** to open his films and shows. The screenshot shows the instant featured matches. More names from the website appear below them.

[![Hayao Miyazaki selected first for MI](docs/miyazaki.png)](docs/miyazaki.png)

## Everyday behavior

- **Three-letter search** includes actor movies before you open a portrait. Try **constan** for *Constantine* (2005). [Build the optional 4,000-title Samsung index locally](docs/design.md#prefix-lookup). A **Check site** result still needs a unique match.

- **Search** combines bundled titles, cached results and website matches. English and Persian partial words and many typos work. A recognized collection comes first, then titles matching the typed text, then spelling suggestions. Each group sorts by IMDb score. Filters cover score, type, genre, year, director and producer. Each people menu includes 100 featured names. Press Left to type another name. Combine both roles to see shared credits. See [credit search](docs/design.md#director-and-producer-search).
- **Lists** includes the site's IMDb Top 250, shows, genres, franchises and other collections. **My List** is personal. It has Watchlist, Favorites and Refresh.
- **Actors** comes after **My List → Lists**. Choose a portrait or press Up from the first row and select **Search actors**. Try *Tom*, *DiCap*, *SRK* or *شهاب*. Open an actor to browse their films by IMDb rating. See [the full directory and how it works](docs/actors.md).
- **Collection search** accepts *Home Alone* and *homealone*. If a filter hides everything, choose **Reset filters** to keep the title. **Clear all** resets both the title and filters. Search for *007*, *MCU*, *Star Wars* or any of the site’s film and TV playlist names. Scroll down for more.
- **Alternate names** include *Seven* for *Se7en*, *Zootropolis* for *Zootopia* and *Live Die Repeat* for *Edge of Tomorrow*. Search uses names from the site and a set of reviewed titles. Coverage varies by movie and language.
- **Similar movies** and **Similar shows** keep movies and shows separate. From Play or Seasons, press Right three times and OK. Gold badges mark [linked titles](docs/relationships.md) first, such as *Breaking Bad* and *Better Call Saul* when both are available. Site suggestions and local genre matches fill the remaining spaces. Back returns to the selected poster.
- **In this collection** shows related films in release order. Search **Rocky**, open a film and press Down to browse. Left and Right move between posters, OK opens details and Back returns to the original result. Try **Batman** for Nolan’s trilogy, **T2** for *Judgment Day* or **Home Alone 6** for *Home Sweet Home Alone*. Film Night also checks the site for numbered sequels when you open other films.
- **Shows → Collections** brings together the movies and series for [Captain Tsubasa and Digimon](docs/collections.md#movies-and-shows). Try **tsu**, **digi**, **فوتبالیست‌ها** or **دیجیمون**. Press Down on a title to browse the releases. The same two cards appear in Movies.
- **Movies → Collections** starts with [267 cards](docs/collections.md) in the TV web app. Type **parano** for eight Paranormal Activity films. The TV can discover [1,182 more groups](docs/collection-coverage.md) as the movie site returns matching titles. Pick a poster to start with the first release. **Spider-Man** brings all 11 indexed films together. You can also pick a single series, including **Spider-Verse**. **Zorro** checks the movie site for the two Antonio Banderas films when opened. You can also search **Zoro** or **Zorro 2**. Search **Avengers** or **Dr Strange** for a whole collection, or **Infinity War** or **Dr Strange 2** for one film.
- **Popular series** and **New series** default to highest IMDb rating first. Open **Shows → Sort** or press Left on the first poster of either Home row to choose a different order. The TV remembers the shared preference. The TV refreshes the local copy after six hours. Popular loads the current 100-title playlist automatically. New loads additional pages as you scroll. A plus beside the count means more pages are available. See [how the rows update](docs/design.md#live-catalog-rows).
- **Iranian series** combines the site’s Persian-language and Iran listings. Popularity uses the site’s IMDb vote counts. The TV saves this row’s order separately. Search for *Shahrzad*, *Shahezad* or *شهرزاد*.
- **New releases** shows the site's latest movies by year, newest first. **Drama** starts with the highest IMDb ratings. Both collections load more as you scroll. Press OK on the selected filter in Movies to change the order for just that row.
- **Movie classics** and **Animation** keep the original picks and refresh from the site's Top 100 lists daily. Animation adds more movies as you scroll. Press OK on either selected Movies filter to change its order. Each starts with the highest IMDb ratings.
- **Iranian movies** appears under Iranian series on Home and in **Movies**. Press OK on the selected filter to sort by IMDb vote count, rating, year or title. Try *A Separation* or *جدایی*. The TV checks for updates weekly and saves the movies separately from series.
- **English practice** and **German practice** each offer seven picks on Home. Open a poster for a listening tip. Press Left on the first poster for the website’s wider selection or open **Lists → English series** or **German series**. See [how the practice rows work](docs/design.md#language-practice).
- **Shows** opens a horizontal season picker. Use Left and Right on an episode to switch between available versions. Season and episode titles come from the movie site first. [TVmaze](https://www.tvmaze.com/api) fills in missing names when a match is available. The same cover follows you into the episode list. Film Night keeps up to 20 MiB of artwork on the TV. See the [cover comparison for all 37 bundled shows](docs/artwork.md).
- **Continue watching** resumes your saved version and time with one press of OK or Play. Back returns to the poster. Press Up on the poster and choose Episodes to select another episode.
- **Seeking** doubles every two seconds to 2×, 4×, 8×, 16× and 32×. These numbers scale preview movement. Video resumes at normal speed.
- **Playback** supports compatible HLS and direct video. Track choices depend on the stream. If a title fails, use the built-in test player and [diagnostic table](docs/support.md).

## One core and separate adapters

[The build registry](platforms/targets.json) selects the package type and a local adapter for each TV system. Web builds share the interface, controls and player. Apple TV shares the catalog and search logic through JavaScriptCore and provides its own interface and player.

See [how to add a platform and repeat the emulator checks](docs/adapters.md). The [test gallery](docs/ports.md#android-emulator-checks) shows the Android TV and Fire OS packages running on the same Android TV emulator.

## Start developing

Run from the root of the checkout with Node 24, npm and Python 3 installed.

```sh
npm ci --ignore-scripts
npm test
python3 scripts/build.py --help
python3 -m http.server 8080 --bind 127.0.0.1 --directory app
```

Open [the local preview](http://127.0.0.1:8080/) and use arrows, Enter and Escape. Stop the server with Ctrl+C. A desktop preview checks layout and navigation. Use a TV for real login, networking, decoder and remote tests. See the [build guide](docs/ports.md) for platform tools and test commands.

| For | Read |
| --- | --- |
| Viewers | [Remote guide](Remote%20guide.md) and [common problems](docs/support.md) |
| Installing, updating or moving to a new Mac | [Samsung setup](docs/samsung.md) |
| Choosing another TV | [Compatibility and device test plan](docs/compatibility.md) |
| Maintaining the website connection | [Architecture, account storage and sync](docs/design.md) |
| Building for other platforms | [Build commands, install steps and platform limits](docs/ports.md) |
| Testing and releases | [Development handbook](docs/development.md) and [change history](CHANGELOG.md) |

## Work with another agent

For a first installation, copy the [AI setup prompt](#install-with-an-ai-assistant). For later Samsung changes, point the assistant to [the Film Night TV skill](skills/film-night-tv/SKILL.md). In Codex, you can invoke it as `$film-night-tv` if installed. Deploying an update requires access to the project, a computer on the TV network and the original local signing profile.

## Versions and privacy

The [v2.7.3 tag](https://github.com/mhndev/film-night/tree/v2.7.3) preserves the original reference TV snapshot. **2.39.1** adds the 1960 original to the Ocean’s collection and recognizes *occean eleven*. **2.39.0** adds movie and TV collections for Captain Tsubasa and Digimon. **2.38.0** adds [200 international actors](docs/actors.md), name search and movie credits. **2.37.0** adds 57 collections, partial-name matching and automatic discovery. **2.36.0** brings the four Spider-Man series together and links them to Venom in Similar movies. **2.35.0** adds an on-demand Zorro collection and accepts both spellings in Search. **2.34.0** puts spin-offs and original titles first in Similar. **2.33.3** adds a Ninja Turtles collection, expands Resident Evil and recognizes **Turtle Ninja**, **TMNT**, **RE** and **RE animated**. **2.33.1** matches *Doctor Strange* from **DR S** as you type. **2.33.0** adds a collection browser and 189 more film series. **2.32.0** adds per-episode history, local profiles, Up Next, subtitle controls and a slow-connection option. **2.31.0** adds one-click resume and Similar shows. **2.30.0** extends short rewinds, keeps the buffered sections visible and uses a single-line episode title. **2.29.0** shares search across platforms and adds [build adapters and emulator checks](docs/adapters.md). **2.28.0** adds [buffer controls](#streaming-on-a-slow-connection) and temporary network recovery. **2.27.0** adds the [multi-platform builds](docs/ports.md). **2.26.0** adds alternate movie names and a Similar movies grid. **2.25.0** handles spacing and minor typos in collection searches, adds playlist search and makes empty filtered results easier to fix. **2.24.0** adds eight collections and looks up other numbered sequels on demand. **2.23.0** prioritizes matching films and adds a collection row in movie details. **2.22.0** adds live Drama and New releases collections. **2.21.1** removes the Dubbed in Persian row and filter while keeping the films and audio choices. **2.21.0** expands Movie classics and Animation on Home, in Movies and in Search. **2.20.0** keeps movie frames inside a smaller widescreen preview and updates the German picks. **2.19.0** adds English and German practice rows and links to the language archives. **2.18.0** adds the Iranian movie archive and saves the download in stages. **2.17.0** extends scene previews to 32× in both directions. **2.16.0** adds seek previews through 4×. **2.15.0** keeps name suggestions in place as website matches arrive. **2.14.0** expands Iranian series and loads Popular automatically. **2.13.0** adds show sorting and director and producer search. **2.12.0** expands both series rows with live website pages. **2.11.0** adds [reviewed series posters and offline fallbacks](docs/artwork.md). **2.10.0** replaces video previews with cached posters. **2.9.0** shows season and episode titles in the menus and player. **2.8.1** uses episode frames for season covers. **2.8.0** adds season navigation and keeps 32× seeking. **2.7.5** reaches a maximum seek speed of 32× after ten seconds in either direction.

The source and its history are public. Build and sign locally for your own TV. Device-specific widgets, passwords, private signing keys, sessions, diagnostics and personal network settings stay outside Git. Keep a separate secure backup of the Samsung author certificate and its password. A clone alone cannot sign an update as the original author.
