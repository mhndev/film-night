# The Actors directory

[Home](../README.md) · [Remote controls](../Remote%20guide.md#find-movies-by-actor) · [Implementation](design.md#browse-by-actor)

**Actors** features 200 performers across countries, languages and generations. This is an editorial selection. The order groups familiar faces for browsing and carries no official popularity rank.

![Actor portraits in Film Night](actors.png)

Start typing a first name, surname or nickname. English and Persian spellings, accent-free input and selected aliases such as *The Rock* and *RDJ* work. Select a face to open movies ranked by IMDb rating. Every caption names a movie in that person's starting grid.

## Where the results come from

The packaged list contains 1,988 acting credits across 1,196 distinct movie-site IDs. Profiles use public [TMDB](https://www.themoviedb.org/) names, image paths and acting credits, with [Wikidata identifiers](https://www.wikidata.org/wiki/Property:P4985) to help identify people. Credits match saved [movie-site](https://lisa.andrei-tarkovsky.net/) listings by normalized title and release year. That method can miss alternate titles or confuse same-year namesakes. The counts below describe the snapshot. Access, playback and today's listings depend on the site and account.

In connected web builds, a pause after three characters sends the typed name to the movie site for additional profiles. **Site profile** can include people with other jobs. Opening a profile checks the site's acting credits and excludes series. A profile may have no films. If two site profiles match a featured name, Film Night checks both first pages. Only a single profile with at least two known films can extend the grid. If the choice remains ambiguous or the request fails, the featured films stay available. Native Apple TV searches the packaged directory only.

The web app uses verified poster references from MetaHub and Manzoom for missing or broken images. Website artwork may require a different size. All 1,196 unique starter movie posters decoded during the 2.40.0 desktop check. The site can supply additional titles with different artwork.

The TV requests portraits and selected posters from TMDB's image service. It receives the requested image path and network address. Film Night sends no movie-site credentials to TMDB. Missing portraits fall back to initials in the web app. This product uses the TMDB API but is not endorsed or certified by TMDB.

## Maintaining the directory

Edit [stars.js](../app/stars.js). Each featured row holds the display name, TMDB person ID, portrait filename, one included film, aliases and unique site film IDs in descending rating order. Put additional public movie metadata in `actorCatalog` only when the main catalog lacks that ID. Verify the acting role and year. Exclude ambiguous matches, crew-only work, archive footage, credentials and direct media URLs.

Run `node tests/actors.test.cjs` and `npm test`. The [Apple export](../scripts/catalog.cjs) keeps the extra movies separate from the initial title search. Rebuild the relevant targets after edits.

## All 200 featured actors

Names link to the public profile used for identification. The table follows the TV's browse order.

| Actor | Example film | Starting movies |
| --- | --- | ---: |
| [Leonardo DiCaprio](https://www.themoviedb.org/person/6193) | Inception | 19 |
| [Scarlett Johansson](https://www.themoviedb.org/person/1245) | The Avengers | 29 |
| [Shah Rukh Khan](https://www.themoviedb.org/person/35742) | Swades | 46 |
| [Denzel Washington](https://www.themoviedb.org/person/5292) | Training Day | 7 |
| [Angelina Jolie](https://www.themoviedb.org/person/11701) | Kung Fu Panda | 7 |
| [Jackie Chan](https://www.themoviedb.org/person/18897) | Rush Hour | 21 |
| [Tom Hanks](https://www.themoviedb.org/person/31) | Forrest Gump | 22 |
| [Penélope Cruz](https://www.themoviedb.org/person/955) | Open Your Eyes | 7 |
| [Keanu Reeves](https://www.themoviedb.org/person/6384) | The Matrix | 19 |
| [Meryl Streep](https://www.themoviedb.org/person/5064) | The Devil Wears Prada | 9 |
| [Morgan Freeman](https://www.themoviedb.org/person/192) | The Shawshank Redemption | 14 |
| [Golshifteh Farahani](https://www.themoviedb.org/person/229932) | About Elly | 12 |
| [Brad Pitt](https://www.themoviedb.org/person/287) | Fight Club | 23 |
| [Natalie Portman](https://www.themoviedb.org/person/524) | Léon: The Professional | 14 |
| [Tom Cruise](https://www.themoviedb.org/person/500) | Top Gun: Maverick | 21 |
| [Kate Winslet](https://www.themoviedb.org/person/204) | Eternal Sunshine of the Spotless Mind | 11 |
| [Johnny Depp](https://www.themoviedb.org/person/85) | Pirates of the Caribbean: The Curse of the Black Pearl | 15 |
| [Robert Downey Jr.](https://www.themoviedb.org/person/3223) | Avengers: Endgame | 16 |
| [Julia Roberts](https://www.themoviedb.org/person/1204) | Wonder | 5 |
| [Al Pacino](https://www.themoviedb.org/person/1158) | The Godfather | 17 |
| [Nicole Kidman](https://www.themoviedb.org/person/2227) | The Hours | 11 |
| [Robert De Niro](https://www.themoviedb.org/person/380) | The Godfather Part II | 27 |
| [Christian Bale](https://www.themoviedb.org/person/3894) | The Dark Knight | 16 |
| [Sandra Bullock](https://www.themoviedb.org/person/18277) | Gravity | 8 |
| [Harrison Ford](https://www.themoviedb.org/person/3) | Apocalypse Now | 13 |
| [Matt Damon](https://www.themoviedb.org/person/1892) | Interstellar | 20 |
| [Ryan Gosling](https://www.themoviedb.org/person/30614) | Project Hail Mary | 10 |
| [Anne Hathaway](https://www.themoviedb.org/person/1813) | Interstellar | 14 |
| [Chris Hemsworth](https://www.themoviedb.org/person/74568) | Avengers: Endgame | 20 |
| [Margot Robbie](https://www.themoviedb.org/person/234352) | The Wolf of Wall Street | 6 |
| [Will Smith](https://www.themoviedb.org/person/2888) | The Pursuit of Happyness | 12 |
| [Jennifer Lawrence](https://www.themoviedb.org/person/72129) | X-Men: Days of Future Past | 12 |
| [Anthony Hopkins](https://www.themoviedb.org/person/4173) | The Silence of the Lambs | 18 |
| [Joaquin Phoenix](https://www.themoviedb.org/person/73421) | Gladiator | 8 |
| [Emma Stone](https://www.themoviedb.org/person/54693) | The Help | 9 |
| [Samuel L. Jackson](https://www.themoviedb.org/person/2231) | Pulp Fiction | 42 |
| [Cillian Murphy](https://www.themoviedb.org/person/2037) | The Dark Knight | 11 |
| [Viola Davis](https://www.themoviedb.org/person/19492) | Prisoners | 10 |
| [Benedict Cumberbatch](https://www.themoviedb.org/person/71580) | Avengers: Endgame | 18 |
| [Florence Pugh](https://www.themoviedb.org/person/1373737) | Dune: Part Two | 9 |
| [Hugh Jackman](https://www.themoviedb.org/person/6968) | The Prestige | 20 |
| [Dwayne Johnson](https://www.themoviedb.org/person/18918) | Moana | 15 |
| [Halle Berry](https://www.themoviedb.org/person/4587) | X-Men: Days of Future Past | 7 |
| [Jake Gyllenhaal](https://www.themoviedb.org/person/131) | Prisoners | 5 |
| [Zendaya](https://www.themoviedb.org/person/505710) | Dune: Part Two | 9 |
| [Jude Law](https://www.themoviedb.org/person/9642) | The Grand Budapest Hotel | 12 |
| [Timothée Chalamet](https://www.themoviedb.org/person/1190668) | Interstellar | 8 |
| [Emma Watson](https://www.themoviedb.org/person/10990) | Harry Potter and the Deathly Hallows: Part 2 | 9 |
| [Amitabh Bachchan](https://www.themoviedb.org/person/35780) | English Vinglish | 2 |
| [Aamir Khan](https://www.themoviedb.org/person/52763) | 3 Idiots | 3 |
| [Deepika Padukone](https://www.themoviedb.org/person/53975) | Finding Fanny | 2 |
| [Priyanka Chopra](https://www.themoviedb.org/person/77234) | The Sky Is Pink | 3 |
| [Irrfan Khan](https://www.themoviedb.org/person/76793) | Slumdog Millionaire | 5 |
| [Aishwarya Rai Bachchan](https://www.themoviedb.org/person/87773) | The Pink Panther 2 | 1 |
| [Hrithik Roshan](https://www.themoviedb.org/person/78749) | Super 30 | 1 |
| [Akshay Kumar](https://www.themoviedb.org/person/35070) | Joker | 1 |
| [Kareena Kapoor](https://www.themoviedb.org/person/37233) | 3 Idiots | 1 |
| [Dev Patel](https://www.themoviedb.org/person/76788) | Slumdog Millionaire | 3 |
| [Riz Ahmed](https://www.themoviedb.org/person/53240) | Rogue One: A Star Wars Story | 3 |
| [Bruce Lee](https://www.themoviedb.org/person/19429) | The Big Boss | 1 |
| [Jet Li](https://www.themoviedb.org/person/1336) | Ocean Heaven | 9 |
| [Michelle Yeoh](https://www.themoviedb.org/person/1620) | Guardians of the Galaxy Vol. 2 | 8 |
| [Donnie Yen](https://www.themoviedb.org/person/1341) | Ip Man | 12 |
| [Chow Yun-fat](https://www.themoviedb.org/person/1619) | Pirates of the Caribbean: At World's End | 3 |
| [Tony Leung Chiu-wai](https://www.themoviedb.org/person/1337) | In the Mood for Love | 5 |
| [Andy Lau](https://www.themoviedb.org/person/25246) | Days of Being Wild | 4 |
| [Maggie Cheung](https://www.themoviedb.org/person/1338) | In the Mood for Love | 5 |
| [Gong Li](https://www.themoviedb.org/person/643) | Raise the Red Lantern | 3 |
| [Zhang Ziyi](https://www.themoviedb.org/person/1339) | Rush Hour 2 | 3 |
| [Stephen Chow](https://www.themoviedb.org/person/57607) | Kung Fu Hustle | 2 |
| [Song Kang-ho](https://www.themoviedb.org/person/20738) | Parasite | 3 |
| [Lee Byung-hun](https://www.themoviedb.org/person/25002) | I Saw the Devil | 5 |
| [Choi Min-sik](https://www.themoviedb.org/person/64880) | Oldboy | 3 |
| [Gong Yoo](https://www.themoviedb.org/person/150903) | Train to Busan | 1 |
| [Ma Dong-seok](https://www.themoviedb.org/person/1024395) | Train to Busan | 6 |
| [Bae Doona](https://www.themoviedb.org/person/21688) | The Ring Virus | 1 |
| [Park Seo-joon](https://www.themoviedb.org/person/1347525) | Parasite | 3 |
| [Jun Ji-hyun](https://www.themoviedb.org/person/63436) | A Man Who Was Superman | 2 |
| [Youn Yuh-jung](https://www.themoviedb.org/person/1080935) | Beasts Clawing at Straws | 1 |
| [Hiroyuki Sanada](https://www.themoviedb.org/person/9195) | Avengers: Endgame | 11 |
| [Toshiro Mifune](https://www.themoviedb.org/person/7450) | Seven Samurai | 7 |
| [Ken Watanabe](https://www.themoviedb.org/person/3899) | Inception | 9 |
| [Takeshi Kitano](https://www.themoviedb.org/person/3317) | Battle Royale | 3 |
| [Rinko Kikuchi](https://www.themoviedb.org/person/18054) | Babel | 3 |
| [Koji Yakusho](https://www.themoviedb.org/person/18056) | Perfect Days | 2 |
| [Tony Jaa](https://www.themoviedb.org/person/57207) | Furious 7 | 3 |
| [Iko Uwais](https://www.themoviedb.org/person/113732) | The Raid 2 | 2 |
| [Shahab Hosseini](https://www.themoviedb.org/person/229933) | A Separation | 15 |
| [Taraneh Alidoosti](https://www.themoviedb.org/person/213371) | Leila's Brothers | 8 |
| [Leila Hatami](https://www.themoviedb.org/person/240240) | A Separation | 16 |
| [Payman Maadi](https://www.themoviedb.org/person/559566) | A Separation | 10 |
| [Parviz Parastui](https://www.themoviedb.org/person/1211575) | The Lizard | 14 |
| [Reza Attaran](https://www.themoviedb.org/person/1277757) | The Corridor | 10 |
| [Navid Mohammadzadeh](https://www.themoviedb.org/person/1140282) | Life and a Day | 10 |
| [Mohammad Reza Golzar](https://www.themoviedb.org/person/1427146) | The Last Supper | 4 |
| [Niki Karimi](https://www.themoviedb.org/person/545088) | The Hidden Half | 11 |
| [Homayoun Ershadi](https://www.themoviedb.org/person/117528) | Taste of Cherry | 8 |
| [Shohreh Aghdashloo](https://www.themoviedb.org/person/21041) | Chess of the Wind | 5 |
| [Omar Sharif](https://www.themoviedb.org/person/5004) | Lawrence of Arabia | 3 |
| [Hend Sabry](https://www.themoviedb.org/person/226438) | Four Daughters | 1 |
| [Rami Malek](https://www.themoviedb.org/person/17838) | Oppenheimer | 7 |
| [Tuba Büyüküstün](https://www.themoviedb.org/person/142855) | My Father and My Son | 1 |
| [Haluk Bilginer](https://www.themoviedb.org/person/117640) | Winter Sleep | 3 |
| [Salma Hayek](https://www.themoviedb.org/person/3136) | Puss in Boots: The Last Wish | 6 |
| [Javier Bardem](https://www.themoviedb.org/person/3810) | Dune: Part Two | 10 |
| [Antonio Banderas](https://www.themoviedb.org/person/3131) | Puss in Boots: The Last Wish | 15 |
| [Gael García Bernal](https://www.themoviedb.org/person/258) | Coco | 7 |
| [Diego Luna](https://www.themoviedb.org/person/8688) | Rogue One: A Star Wars Story | 7 |
| [Benicio del Toro](https://www.themoviedb.org/person/1121) | The Usual Suspects | 10 |
| [Pedro Pascal](https://www.themoviedb.org/person/1253360) | The Wild Robot | 6 |
| [Oscar Isaac](https://www.themoviedb.org/person/25072) | Spider-Man: Across the Spider-Verse | 13 |
| [Ana de Armas](https://www.themoviedb.org/person/224513) | Blade Runner 2049 | 4 |
| [Sofía Vergara](https://www.themoviedb.org/person/63522) | Despicable Me 4 | 4 |
| [Ricardo Darín](https://www.themoviedb.org/person/69310) | The Secret in Their Eyes | 2 |
| [Wagner Moura](https://www.themoviedb.org/person/52583) | Elite Squad | 8 |
| [Fernanda Montenegro](https://www.themoviedb.org/person/10055) | Rio, I Love You | 1 |
| [Lupita Nyong'o](https://www.themoviedb.org/person/1267329) | The Wild Robot | 7 |
| [Charlize Theron](https://www.themoviedb.org/person/6885) | Mad Max: Fury Road | 11 |
| [Djimon Hounsou](https://www.themoviedb.org/person/938) | Gladiator | 13 |
| [Chiwetel Ejiofor](https://www.themoviedb.org/person/5294) | 12 Years a Slave | 12 |
| [Idris Elba](https://www.themoviedb.org/person/17605) | Avengers: Infinity War | 24 |
| [Daniel Kaluuya](https://www.themoviedb.org/person/206919) | Spider-Man: Across the Spider-Verse | 6 |
| [Sigourney Weaver](https://www.themoviedb.org/person/10205) | WALL·E | 11 |
| [Omar Sy](https://www.themoviedb.org/person/78423) | The Intouchables | 7 |
| [Marion Cotillard](https://www.themoviedb.org/person/8293) | Inception | 7 |
| [Léa Seydoux](https://www.themoviedb.org/person/121529) | Dune: Part Two | 9 |
| [Jean Reno](https://www.themoviedb.org/person/1003) | Léon: The Professional | 11 |
| [Alain Delon](https://www.themoviedb.org/person/15135) | The Leopard | 4 |
| [Catherine Deneuve](https://www.themoviedb.org/person/50) | Persepolis | 9 |
| [Juliette Binoche](https://www.themoviedb.org/person/1137) | Queen at Sea | 7 |
| [Jean-Paul Belmondo](https://www.themoviedb.org/person/3829) | Breathless | 3 |
| [Vincent Cassel](https://www.themoviedb.org/person/1925) | La Haine | 10 |
| [Audrey Tautou](https://www.themoviedb.org/person/2405) | Amélie | 3 |
| [Isabelle Huppert](https://www.themoviedb.org/person/17882) | The Nun | 2 |
| [Monica Bellucci](https://www.themoviedb.org/person/28782) | The Matrix Reloaded | 6 |
| [Sophia Loren](https://www.themoviedb.org/person/16757) | A Special Day | 2 |
| [Roberto Benigni](https://www.themoviedb.org/person/4818) | Life Is Beautiful | 4 |
| [Marcello Mastroianni](https://www.themoviedb.org/person/5676) | A Special Day | 5 |
| [Christoph Waltz](https://www.themoviedb.org/person/27319) | Django Unchained | 8 |
| [Mads Mikkelsen](https://www.themoviedb.org/person/1019) | The Hunt | 10 |
| [Daniel Brühl](https://www.themoviedb.org/person/3872) | Inglourious Basterds | 8 |
| [Alicia Vikander](https://www.themoviedb.org/person/227454) | The Man from U.N.C.L.E. | 4 |
| [Daniel Craig](https://www.themoviedb.org/person/8784) | Casino Royale | 13 |
| [Sean Connery](https://www.themoviedb.org/person/738) | Indiana Jones and the Last Crusade | 12 |
| [Michael Caine](https://www.themoviedb.org/person/3895) | The Dark Knight | 18 |
| [Gary Oldman](https://www.themoviedb.org/person/64) | The Dark Knight | 13 |
| [Ian McKellen](https://www.themoviedb.org/person/1327) | The Lord of the Rings: The Return of the King | 14 |
| [Colin Firth](https://www.themoviedb.org/person/5472) | 1917 | 15 |
| [Judi Dench](https://www.themoviedb.org/person/5309) | Casino Royale | 11 |
| [Helen Mirren](https://www.themoviedb.org/person/15735) | The Prince of Egypt | 11 |
| [Daniel Day-Lewis](https://www.themoviedb.org/person/11856) | There Will Be Blood | 5 |
| [Tom Hardy](https://www.themoviedb.org/person/2524) | Inception | 12 |
| [Emily Blunt](https://www.themoviedb.org/person/5081) | Oppenheimer | 10 |
| [Tom Holland](https://www.themoviedb.org/person/1136406) | Avengers: Endgame | 12 |
| [Andrew Garfield](https://www.themoviedb.org/person/37625) | The Amazing Spider-Man | 10 |
| [Tobey Maguire](https://www.themoviedb.org/person/2219) | Spider-Man: No Way Home | 8 |
| [Robert Pattinson](https://www.themoviedb.org/person/11288) | Dune: Part Three | 15 |
| [Jason Statham](https://www.themoviedb.org/person/976) | Snatch | 21 |
| [Arnold Schwarzenegger](https://www.themoviedb.org/person/1100) | Terminator 2: Judgment Day | 11 |
| [Sylvester Stallone](https://www.themoviedb.org/person/16483) | Rocky | 23 |
| [Bruce Willis](https://www.themoviedb.org/person/62) | Pulp Fiction | 19 |
| [Vin Diesel](https://www.themoviedb.org/person/12835) | Saving Private Ryan | 21 |
| [Liam Neeson](https://www.themoviedb.org/person/3896) | The Dark Knight Rises | 19 |
| [Robin Williams](https://www.themoviedb.org/person/2157) | Good Will Hunting | 11 |
| [Jim Carrey](https://www.themoviedb.org/person/206) | Eternal Sunshine of the Spotless Mind | 12 |
| [Adam Sandler](https://www.themoviedb.org/person/19292) | Hotel Transylvania | 6 |
| [Eddie Murphy](https://www.themoviedb.org/person/776) | Shrek | 9 |
| [Nicolas Cage](https://www.themoviedb.org/person/2963) | Spider-Man: Into the Spider-Verse | 16 |
| [Steve Carell](https://www.themoviedb.org/person/4495) | The Big Short | 14 |
| [Jack Black](https://www.themoviedb.org/person/70851) | Kung Fu Panda | 18 |
| [Ryan Reynolds](https://www.themoviedb.org/person/10859) | Deadpool | 12 |
| [Chris Evans](https://www.themoviedb.org/person/16828) | Avengers: Endgame | 22 |
| [Chris Pratt](https://www.themoviedb.org/person/73457) | Avengers: Endgame | 22 |
| [Mark Ruffalo](https://www.themoviedb.org/person/103) | Avengers: Endgame | 20 |
| [Jodie Foster](https://www.themoviedb.org/person/1038) | The Silence of the Lambs | 4 |
| [Cate Blanchett](https://www.themoviedb.org/person/112) | The Lord of the Rings: The Return of the King | 23 |
| [Russell Crowe](https://www.themoviedb.org/person/934) | Gladiator | 18 |
| [Heath Ledger](https://www.themoviedb.org/person/1810) | The Dark Knight | 3 |
| [Mel Gibson](https://www.themoviedb.org/person/2461) | Braveheart | 14 |
| [Naomi Watts](https://www.themoviedb.org/person/3489) | Mulholland Drive | 10 |
| [Hugh Grant](https://www.themoviedb.org/person/3291) | Paddington 2 | 11 |
| [Keira Knightley](https://www.themoviedb.org/person/116) | Pirates of the Caribbean: The Curse of the Black Pearl | 11 |
| [Rachel Weisz](https://www.themoviedb.org/person/3293) | Youth | 5 |
| [Jennifer Aniston](https://www.themoviedb.org/person/4491) | The Iron Giant | 6 |
| [Willem Dafoe](https://www.themoviedb.org/person/5293) | Finding Nemo | 20 |
| [Gal Gadot](https://www.themoviedb.org/person/90633) | Zack Snyder's Justice League | 12 |
| [Charlie Chaplin](https://www.themoviedb.org/person/13848) | Modern Times | 6 |
| [Marilyn Monroe](https://www.themoviedb.org/person/3149) | Some Like It Hot | 3 |
| [Audrey Hepburn](https://www.themoviedb.org/person/1932) | Roman Holiday | 3 |
| [Clint Eastwood](https://www.themoviedb.org/person/190) | The Good, the Bad and the Ugly | 8 |
| [Marlon Brando](https://www.themoviedb.org/person/3084) | The Godfather | 7 |
| [Jack Nicholson](https://www.themoviedb.org/person/514) | One Flew Over the Cuckoo's Nest | 11 |
| [Paul Newman](https://www.themoviedb.org/person/3636) | The Sting | 10 |
| [Elizabeth Taylor](https://www.themoviedb.org/person/3635) | A Place in the Sun | 2 |
| [James Stewart](https://www.themoviedb.org/person/854) | It's a Wonderful Life | 9 |
| [Humphrey Bogart](https://www.themoviedb.org/person/4110) | The Treasure of the Sierra Madre | 8 |
| [Kevin Costner](https://www.themoviedb.org/person/1269) | Zack Snyder's Justice League | 7 |
| [Matthew McConaughey](https://www.themoviedb.org/person/10297) | Interstellar | 12 |
| [Ben Affleck](https://www.themoviedb.org/person/880) | Good Will Hunting | 13 |
| [Dustin Hoffman](https://www.themoviedb.org/person/4483) | Rain Man | 17 |
