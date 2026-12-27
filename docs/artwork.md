# Choosing season covers

The old picker took a small frame from a random episode. A dark scene could leave the picker nearly black, and grabbing a frame needed the video decoder while browsing. We could not isolate the cause of the reported black screen. The new picker uses still images throughout. Opening an episode list makes no video request.

[Season picker](seasons.png) · [Episode list](episodes.png) · [Implementation](../app/artwork.js)

## What we compared

The [Pinterest collection](https://www.pinterest.com/ideas/friends-tv-show-cover/958083347983/) showed the look we wanted for *Friends*. A mix of fan designs and cast photos was difficult to match to season numbers. We compared all ten [TMDB seasons](https://www.themoviedb.org/tv/1668-friends/seasons) with the [TVmaze seasons](https://www.tvmaze.com/shows/431/friends/seasons). The TMDB set uses a different color for each season, a cast strip and consistent lettering. The TVmaze set had higher pixel counts but several dark collages. No Pinterest login or image scraping is needed on the TV.

We checked the packaged art and looked up each of the 37 bundled shows by title and year. TVmaze gave 29 unambiguous matches. We used public IMDb identifiers and Cinemeta to cross-check TMDB series numbers where possible. We reviewed available season images and checked MetaHub for wide imagery. The table shows the first sampled season cover dimensions for each source, or a series poster where indicated. TMDB measurements use its 780-pixel rendition. A dash means no verified sample. A title can still have other artwork. This review covers the bundled catalog, which is smaller than the live website.

| Series | Bundled | TVmaze | TMDB | MetaHub backdrop | First choice for covers |
| --- | --- | --- | --- | --- | --- |
| Friends (1994) | 312 × 468 | [season 1242 × 1920](https://www.tvmaze.com/shows/431) | [780 × 1170](https://www.themoviedb.org/tv/1668/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0108778/img) | TMDB season |
| Breaking Bad (2008) | 354 × 532 | [season 1200 × 1800](https://www.tvmaze.com/shows/169) | [780 × 1170](https://www.themoviedb.org/tv/1396/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0903747/img) | TMDB season |
| The Wire (2002) | 354 × 532 | [season 1000 × 1426](https://www.tvmaze.com/shows/179) | [780 × 1170](https://www.themoviedb.org/tv/1438/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0306414/img) | TMDB season |
| The Sopranos (1999) | 354 × 532 | [season 1000 × 1426](https://www.tvmaze.com/shows/527) | [780 × 1170](https://www.themoviedb.org/tv/1398/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0141842/img) | TVmaze season |
| Band of Brothers (2001) | 354 × 532 | [season 400 × 578](https://www.tvmaze.com/shows/465) | [780 × 1170](https://www.themoviedb.org/tv/4613/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0185906/img) | TMDB season |
| Avatar: The Last Airbender (2005) | 354 × 532 | [season 680 × 983](https://www.tvmaze.com/shows/555) | [780 × 1170](https://www.themoviedb.org/tv/246/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0417299/img) | TMDB season |
| Planet Earth (2006) | 354 × 532 | [season 680 × 1000](https://www.tvmaze.com/shows/768) | [780 × 1170](https://www.themoviedb.org/tv/1044/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt0795176/img) | TVmaze season |
| Planet Earth II (2016) | 354 × 532 | [show 1200 × 1686](https://www.tvmaze.com/shows/22036) | [780 × 1170](https://www.themoviedb.org/tv/68595/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt5491994/img) | TMDB season |
| نوار زرد (2017) | 354 × 532 | — | — | — | Bundled poster |
| هاتف (2017) | 354 × 532 | — | — | — | Bundled poster |
| عقیق (2017) | 354 × 532 | — | — | — | Bundled poster |
| ساخت ایران 2 (2017) | 354 × 532 | — | — | — | Bundled poster |
| گلشیفته (2017) | 354 × 532 | — | — | — | Bundled poster |
| کلاه قرمزی (2018) | 354 × 532 | — | — | — | Bundled poster |
| Black Clover (2017) | 354 × 532 | [show 425 × 600](https://www.tvmaze.com/shows/31396) | [780 × 1170](https://www.themoviedb.org/tv/73223/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt7441658/img) | TMDB season |
| Chernobyl (2019) | 354 × 532 | [season 4000 × 5925](https://www.tvmaze.com/shows/30770) | [780 × 1170](https://www.themoviedb.org/tv/87108/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt7366338/img) | TMDB season |
| Persia's Got Talent (2020) | 354 × 532 | — | — | — | Bundled poster |
| Only Murders in the Building (2021) | 354 × 532 | [season 2700 × 4000](https://www.tvmaze.com/shows/48830) | [780 × 1170](https://www.themoviedb.org/tv/107113/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt11691774/img) | TMDB season |
| From (2022) | 354 × 532 | [season 1944 × 2880](https://www.tvmaze.com/shows/54723) | [780 × 1170](https://www.themoviedb.org/tv/124364/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt9813792/img) | TMDB season |
| Dexter: Resurrection (2025) | 354 × 532 | [season 2700 × 4000](https://www.tvmaze.com/shows/78665) | [780 × 1170](https://www.themoviedb.org/tv/259909/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt33043892/img) | TVmaze season |
| Harry Potter (2026) | 354 × 532 | [season 1034 × 1280](https://www.tvmaze.com/shows/68803) | [780 × 1170](https://www.themoviedb.org/tv/224377/seasons?language=en-US) | [1920 × 1080](https://images.metahub.space/background/large/tt13918446/img) | TMDB season |
| Nosrat Karimi: Honarmand Budan dar Iran (2024) | 354 × 532 | — | — | — | Bundled poster |
| Blade Runner 2099 (2026) | 354 × 532 | [show 2000 × 3000](https://www.tvmaze.com/shows/60458) | [780 × 1170](https://www.themoviedb.org/tv/171802/seasons?language=en-US) | [3000 × 1688](https://images.metahub.space/background/large/tt18224594/img) | TMDB season |
| Pride and Prejudice (2026) | 354 × 532 | [show 2000 × 2963](https://www.tvmaze.com/shows/84008) | [780 × 1170](https://www.themoviedb.org/tv/288672/seasons?language=en-US) | [2560 × 1440](https://images.metahub.space/background/large/tt36475261/img) | TMDB season |
| Nocturne (2026) | 354 × 532 | [show 2000 × 3000](https://www.tvmaze.com/shows/66811) | [780 × 1170](https://www.themoviedb.org/tv/292741/seasons?language=en-US) | [3840 × 2160](https://images.metahub.space/background/large/tt26598805/img) | TMDB season |
| Ted: The Animated Series (2026) | 354 × 532 | [season 2000 × 2667](https://www.tvmaze.com/shows/84576) | [780 × 1170](https://www.themoviedb.org/tv/291074/seasons?language=en-US) | [3840 × 2160](https://images.metahub.space/background/large/tt36881756/img) | TVmaze season |
| Blue Planet III (2026) | 354 × 532 | [show 1920 × 2880](https://www.tvmaze.com/shows/63814) | — | — | TVmaze show |
| The Altruists (2026) | 354 × 532 | [show 900 × 1350](https://www.tvmaze.com/shows/85058) | [780 × 1170](https://www.themoviedb.org/tv/308007/seasons?language=en-US) | [2560 × 1440](https://images.metahub.space/background/large/tt36786185/img) | TMDB season |
| Frisco King (2026) | 354 × 532 | [show 2000 × 3000](https://www.tvmaze.com/shows/85216) | [780 × 1170](https://www.themoviedb.org/tv/296244/seasons?language=en-US) | [1600 × 900](https://images.metahub.space/background/large/tt37196475/img) | TMDB season |
| Cunk on Cinema (2026) | 354 × 532 | [show 1920 × 2880](https://www.tvmaze.com/shows/91301) | — | — | TVmaze show |
| Toos: De van der Valk ontvoering (2026) | 354 × 532 | [show 1500 × 2222](https://www.tvmaze.com/shows/95912) | — | [1561 × 878](https://images.metahub.space/background/large/tt38681811/img) | TVmaze show |
| The Murder of JonBenét Ramsey (2026) | 354 × 532 | [show 900 × 1350](https://www.tvmaze.com/shows/79407) | [780 × 1170](https://www.themoviedb.org/tv/270596/seasons?language=en-US) | [3840 × 2160](https://images.metahub.space/background/large/tt31614143/img) | TMDB season |
| Esref Tek (2026) | 354 × 532 | [show 1080 × 1440](https://www.tvmaze.com/shows/96169) | — | [1672 × 941](https://images.metahub.space/background/large/tt47723123/img) | TVmaze show |
| I Will Always Save You (2026) | 354 × 532 | [season 2572 × 3200](https://www.tvmaze.com/shows/88610) | — | — | TVmaze season |
| Lust (2026) | 354 × 532 | [season 3200 × 4000](https://www.tvmaze.com/shows/88093) | [780 × 1170](https://www.themoviedb.org/tv/305156/seasons?language=en-US) | [2666 × 1500](https://images.metahub.space/background/large/tt38890764/img) | TMDB season |
| Günesli Günler (2026) | 354 × 532 | [show 1536 × 2048](https://www.tvmaze.com/shows/96457) | — | — | TVmaze show |
| Nine to Six (2026) | 354 × 532 | [show 500 × 720](https://www.tvmaze.com/shows/91455) | — | — | TVmaze show |

## How the TV chooses

1. Show the catalog image under the new cover. Look up the focused card and its neighbors in the local cache together. A slow missing image cannot hold up cached neighbors.
2. Prefer a reviewed season image keyed to the IMDb ID and season number. For the 22 shows with matching TMDB entries, the app holds image identifiers. It tries the original and a smaller rendition. Four shows favor TVmaze season images when available.
3. For other shows, look up [TVmaze](https://www.tvmaze.com/api) using the IMDb ID or a unique title and year match. Rank season art ahead of general posters. Rank gallery images by shape, resolution and the main-image flag. MetaHub supplies additional poster and widescreen choices by IMDb ID. New shows outside the table can receive live art. The TV never needs to search Pinterest.
4. Try up to three candidates per slot, one image at a time. Reject unsupported formats, oversized responses, images narrower than 380 pixels for a poster or 800 for a backdrop, unsuitable proportions and nearly black samples. Keep the existing picture until a replacement loads. If all options fail you can still select a season and play an episode.

## Storage and privacy

The QN90F reported 10.52 GiB of internal user storage with 6.99 GiB free. It reported 1.86 GiB of system RAM with about 462 MiB available during the check. The web runtime estimated an 80 MiB quota for this app. Available memory, storage and quotas can change.

Film Night stores compressed JPEGs up to 720 × 1080 for covers and 1440 × 900 for backgrounds in a separate IndexedDB database. The image payload is capped at 20 MiB. Entries expire after 30 days and are removed on access or a subsequent write. The app drops older, less recently used pictures to make room. Database overhead and the system HTTP cache are separate. If storage is unavailable, the current screen can still display fetched art. A cache entry can indicate which shows were browsed. It contains no video, passwords, cookies or playback positions.

External providers see the network IP and the public image or show identifiers requested. TVmaze can also receive a show name for a title search. The app omits credentials and referrers from artwork fetches. No computer or local proxy is needed. [TVmaze metadata and licensing](https://www.tvmaze.com/api#licensing) · [TMDB](https://www.themoviedb.org/) · [MetaHub](https://images.metahub.space/). Artwork belongs to its respective owners. This private project has no endorsement from the providers.

## Verification

A temporary instrumented build on the reference QN90F opened the live *Friends* listing with ten seasons, five loaded TMDB covers, a backdrop and a cache hit. Season 2 had 24 titled rows, an active episode button and a loaded cover 465 CSS pixels wide. Back restored the carousel. The test did not play an episode or capture the physical screen. The release excludes the diagnostic code. A desktop preview with sample episode links and live art reused all six pictures on a repeat visit without another artwork download.
