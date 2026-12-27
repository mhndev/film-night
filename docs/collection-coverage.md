# Movie collection coverage

[Film Night](../README.md) · [Collections with site links](collections.md) · [Matching rules](design.md#movie-collections)

## What is available

The 2.37.0 catalog has **264 indexed groups with 893 distinct films**. The TV web app also has a Zorro card that checks the provider on demand. The table in [Movie collections](collections.md) links to the individual listings. Playability and membership access can change.

The release audit compared 6,570 distinct movie-site listings from earlier catalog searches and feeds with public film metadata. Those listings are a sample of the site. They include all 161 newly indexed films, including *Tokyo Night*. The release adds 57 groups. Some of these are partial collections. The first film shown is the earliest matched release.

| Additional candidate groups | Count |
| --- | ---: |
| Exactly one film matched the saved listings | 106 |
| No matching film in the saved listings | 1,076 |
| Total that can be checked as you browse | 1,182 |

A zero here means **unknown**. A title may use a different local name or premiere year, or it may never have appeared in the saved searches. No account data, viewing history or site responses are bundled in the discovery index.

## How to find more

Search for a film such as *Jaws* or *Dirty Harry*, then open its details. Film Night checks the collection name and up to three missing titles through your existing movie-site session. A film needs a matching title, year and unique movie-site ID. Two confirmed films unlock a strip and a card on the next visit to **Movies → Collections**. Titles loaded through other searches and feeds can fill more gaps. These additional cards depend on the catalog in memory. The TV also recognizes unambiguous numbered sequels beyond this list.

The shared catalog and search shortcuts work in the native Apple TV build. Live collection discovery runs in the TV web app.

## Refreshing the public index

The [generator](../scripts/collection-index.py) uses [Wikidata film series](https://www.wikidata.org/wiki/Q24856), membership and sequel links under [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). It also includes seven manually supplied sets of release names and years. Queries require English labels and at least three Wikimedia site links for the films. A bare sequel chain needs a shared title stem. Overlapping editions, very broad groupings and duplicates are filtered. Public records can still omit chapters, conflate adaptations or order same-year releases incorrectly.

Run from the repository root with Python 3, Node and curl. Use a scratch directory outside the repository. Omit the download flag to reuse previously saved query results.

```sh
python3 scripts/collection-index.py ../film-night-wikidata --download
git diff -- app/collection-index.js
npm test
```

Review changed titles and edition years. The [generated index](../app/collection-index.js) contains title and year hints only. It cannot grant access to a film. Refreshing this file leaves the reviewed provider IDs and the following release audit unchanged.

## Partially indexed groups with live gap checks

| Collection | Additional titles to check |
| --- | --- |
| Evil Dead | Evil Dead II (1987) · Evil Dead (2013) · Evil Dead Rise (2023) |
| The Omen | Damien: Omen II (1978) · Omen III: The Final Conflict (1981) |
| Unbreakable | Split (2016) |
| To All the Boys | To All the Boys: P.S. I Still Love You (2020) |
| Godzilla (anime) | Godzilla: City on the Edge of Battle (2018) |
| Irish Folklore Trilogy | Wolfwalkers (2020) |
| Wong Kar-wai’s Love Trilogy | 2046 (2004) |
| Checkered Ninja | Checkered Ninja 3 (2025) |
| Gintama (animated) | Gintama: The Movie (2010) |

## One film matched

| Candidate | Titles in index | Matched release |
| --- | ---: | --- |
| 1997 Trilogy | 3 | Made in Hong Kong (1997) |
| 2001: A Space Odyssey | 2 | 2001: A Space Odyssey (1968) |
| 365 Days | 3 | 365 Days (2020) |
| 47 Ronin | 2 | Blade of the 47 Ronin (2022) |
| A Christmas Prince | 3 | A Christmas Prince: The Royal Baby (2019) |
| A Christmas Story | 3 | A Christmas Story (1983) |
| Aftermath Trilogy | 2 | And Tomorrow the Entire World (2020) |
| Alpha and Omega | 7 | Alpha and Omega 3: The Great Wolf Games (2014) |
| American Pie Presents | 4 | American Pie Presents: The Naked Mile (2006) |
| Animal Trilogy | 3 | The Cat o' Nine Tails (1971) |
| Anthony Mann westerns with James Stewart | 5 | The Naked Spur (1953) |
| Antoine Doinel pentalogy | 5 | The 400 Blows (1959) |
| Apocalypse Trilogy | 2 | Prince of Darkness (1987) |
| Atlantis | 2 | Atlantis: The Lost Empire (2001) |
| Batman | 2 | Batman: Return of the Caped Crusaders (2016) |
| Batman Unlimited | 3 | Batman Unlimited: Monster Mayhem (2015) |
| Ben 10 | 2 | Ben 10: Alien Swarm (2009) |
| Blacula | 2 | Scream Blacula Scream (1973) |
| Brother Bear | 2 | Brother Bear (2003) |
| Camp Rock | 3 | Camp Rock 3 (2026) |
| Cannibal Trilogy | 3 | Cut and Run (1985) |
| Cavalry Trilogy | 3 | Rio Grande (1950) |
| Charlie's Angels | 3 | Charlie's Angels (2019) |
| Cinderella | 3 | Cinderella (1950) |
| Cities of Love | 5 | Rio, I Love You (2014) |
| Crayon Shin-chan | 31 | Crayon Shin-Chan: Invasion!! Alien Shiriri (2017) |
| Crime City | 4 | The Roundup: No Way Out (2023) |
| David Bowie | 2 | David Bowie: The Last Five Years (2017) |
| Death Trilogy | 2 | Amores Perros (2000) |
| Den of Thieves | 2 | Den of Thieves 2: Pantera (2025) |
| Diary of a Wimpy Kid | 7 | Diary of a Wimpy Kid: The Long Haul (2017) |
| Elizabeth | 2 | Elizabeth: The Golden Age (2007) |
| Emmanuelle | 14 | Emmanuelle Forever (1993) |
| Enola Holmes | 3 | Enola Holmes 2 (2022) |
| Extraction | 2 | Extraction 2 (2023) |
| Fall | 2 | Fall 2: Deadpoint (2026) |
| Five Nights at Freddy's | 2 | Five Nights at Freddy's 2 (2025) |
| Flatfoot | 4 | Flatfoot in Hong Kong (1975) |
| Free Willy | 4 | Free Willy: Escape from Pirate's Cove (2010) |
| Fårö trilogy | 3 | Hour of the Wolf (1968) |
| Gates of Hell trilogy | 3 | City of the Living Dead (1980) |
| Goal! trilogy | 3 | Goal II: Living the Dream (2007) |
| Golden Heart trilogy | 2 | Dancer in the Dark (2000) |
| Hannibal Lecter | 5 | The Silence of the Lambs (1991) |
| Happy Death Day | 2 | Happy Death Day (2017) |
| Harold &amp; Kumar | 3 | Harold &amp; Kumar Escape from Guantanamo Bay (2008) |
| Hellraiser | 11 | Hellraiser: Inferno (2000) |
| Jackass | 4 | Jackass Forever (2022) |
| Jaws | 4 | Jaws (1975) |
| Koker trilogy | 3 | Through the Olive Trees (1994) |
| Lady and the Tramp | 2 | Lady and the Tramp (1955) |
| Lego DC Comics | 2 | Lego Dc Comics Super Heroes Justice League Vs Bizarro League (2015) |
| M3GAN | 3 | Soulm8te (2026) |
| Marvel Animated Features | 3 | The Invincible Iron Man (2007) |
| Max | 2 | Max (2015) |
| Metaphysical Trilogy | 3 | Through a Glass Darkly (1961) |
| Monsters | 2 | Monsters (2010) |
| Mortal Kombat | 2 | Mortal Kombat II (2026) |
| Mulan | 2 | Mulan (1998) |
| Murder Mystery | 2 | Murder Mystery 2 (2023) |
| My Big Fat Greek Wedding | 3 | My Big Fat Greek Wedding 3 (2023) |
| My Neighbor Totoro | 2 | My Neighbor Totoro (1988) |
| Nightwatch | 2 | Nightwatch: Demons Are Forever (2023) |
| Ninja | 2 | Ninja: Shadow of a Tear (2013) |
| Nobody | 2 | Nobody 2 (2025) |
| Noriko Trilogy | 3 | Tokyo Story (1953) |
| Open Season | 4 | Open Season (2006) |
| Orphan | 2 | Orphan: First Kill (2022) |
| Oslo trilogy | 3 | The Worst Person in the World (2021) |
| PAW Patrol | 3 | PAW Patrol: The Dino Movie (2026) |
| Pocahontas | 2 | Pocahontas (1995) |
| Practical Magic | 2 | Practical Magic 2 (2026) |
| Psycho tetralogy | 6 | Psycho (1960) |
| Pusher | 3 | Pusher II (2004) |
| Ready or Not | 2 | Ready or Not 2: Here I Come (2026) |
| Recep İvedik | 7 | Recep Ivedik 7 (2022) |
| Road Movie trilogy | 3 | Kings of the Road (1976) |
| Scooby-Doo | 6 | Scooby-Doo (2002) |
| Silent Hill | 3 | Return to Silent Hill (2026) |
| Sisu | 2 | Sisu: Road to Revenge (2025) |
| Tangled | 2 | Tangled (2010) |
| Tetsuo | 2 | Tetsuo: The Iron Man (1989) |
| The Angry Birds | 3 | The Angry Birds Movie (2016) |
| The Apu Trilogy | 3 | Pather Panchali (1955) |
| The Best Exotic Marigold Hotel | 2 | The Second Best Exotic Marigold Hotel (2015) |
| The Fox and the Hound | 2 | The Fox and the Hound (1981) |
| The Hunchback of Notre Dame | 2 | The Hunchback of Notre Dame (1996) |
| The Irony of Fate | 2 | The Irony of Fate 2 (2007) |
| The Jungle Book | 2 | The Jungle Book (1967) |
| The Land Before Time | 14 | The Land Before Time (1988) |
| The Loud House | 6 | No Time to Spy: A Loud House Movie (2024) |
| The Man from Earth | 2 | The Man from Earth (2007) |
| The Mountain | 2 | The Mountain II (2016) |
| The Old Guard | 2 | The Old Guard 2 (2025) |
| The Physician | 2 | The Physician II (2025) |
| The Rescuers | 2 | The Rescuers (1977) |
| The Smurfs in film | 5 | The Smurfs (2011) |
| The Substitute | 3 | The Substitute: Failure Is Not an Option (2001) |
| The Swan Princess | 6 | The Swan Princess (1994) |
| The Texas Chainsaw Massacre | 9 | The Texas Chain Saw Massacre (1974) |
| The Three Mothers | 3 | Inferno (1980) |
| The Vengeance Trilogy | 3 | Oldboy (2003) |
| The Wicker Man Trilogy | 2 | The Wicker Man (1973) |
| Wild Orchid | 2 | Wild Orchid II: Two Shades of Blue (1991) |
| Wishmaster | 4 | Wishmaster 2: Evil Never Dies (1999) |
| Wuxia Trilogy | 3 | Curse of the Golden Flower (2006) |

## No match in this sample

| Candidate | Titles in index | First title to try |
| --- | ---: | --- |
| 'Gator Bait | 2 | 'Gator Bait (1974) |
| 1920 | 3 | 1920 (2008) |
| 200 Motels | 2 | 200 Motels (1971) |
| 2000, Seen By... | 8 | Les Sanguinaires (1997) |
| 2001 Maniacs | 2 | 2001 Maniacs (2005) |
| 20th Century Boys | 2 | 20th Century Boys 1: Beginning of the End (2008) |
| 3 Bahadur | 2 | 3 Bahadur (2015) |
| 3 Ninjas | 2 | 3 Ninjas Knuckle Up (1995) |
| 30 Days of Night | 2 | 30 Days of Night (2007) |
| 300 | 2 | 300 (2007) |
| 4 Horror Tales tetralogy | 4 | Dark Forest (2006) |
| 47 Meters Down | 2 | 47 Meters Down (2017) |
| 48 Hrs. | 2 | 48 Hrs. (1982) |
| 666 | 2 | 666: The Child (2006) |
| A Better Tomorrow | 3 | A Better Tomorrow (1986) |
| A Chinese Ghost Story | 3 | A Chinese Ghost Story (1987) |
| A Chinese Odyssey | 2 | A Chinese Odyssey (1995) |
| A Cinderella Story | 5 | A Cinderella Story (2004) |
| A Goofy Movie | 2 | A Goofy Movie (1995) |
| A Haunted House | 2 | A Haunted House (2013) |
| A Man Called Horse | 3 | A Man Called Horse (1970) |
| A Nightmare on Elm Street | 8 | A Nightmare on Elm Street (1984) |
| A Simple Favor | 2 | A Simple Favor (2018) |
| A Summer in a Sea Shell | 2 | A Summer in a Sea Shell (1986) |
| A Taxing Woman | 2 | A Taxing Woman (1987) |
| ABCD | 3 | ABCD: Any Body Can Dance (2013) |
| ABCs of Death | 2 | The ABCs of Death (2012) |
| Abang Long Fadil | 2 | Abang Long Fadil (2014) |
| About Love | 2 | About Love (2015) |
| Aces Go Places | 6 | Aces Go Places (1982) |
| After | 5 | After (2019) |
| Ah Boys to Men | 4 | Ah Boys to Men (2012) |
| Air Bud | 5 | Air Bud (1997) |
| Airplane! | 2 | Airplane! (1980) |
| Airport | 4 | Airport (1970) |
| Alex Cross | 3 | Kiss the Girls (1998) |
| Alibi.com | 2 | Alibi.com (2017) |
| Alice Comedies | 37 | Alice's Wonderland (1923) |
| Alienoid | 2 | Alienoid (2022) |
| All I Want for Christmas | 3 | All I Want for Christmas (2018) |
| All Stars | 2 | All Stars (1997) |
| All's Well, Ends Well | 7 | All's Well, Ends Well (1992) |
| Alligator | 2 | Alligator (1980) |
| Alone in the Dark | 2 | Alone in the Dark (2005) |
| Along with the Gods | 2 | Along with the Gods: The Two Worlds (2017) |
| American Graffiti | 2 | American Graffiti (1973) |
| American Ninja | 5 | American Ninja (1985) |
| American Pie | 4 | American Pie (1999) |
| Amityville | 2 | Amityville: The Awakening (2017) |
| An American Tail | 3 | An American Tail: Fievel Goes West (1991) |
| Anaconda | 2 | Anaconda (1997) |
| Analyze This | 2 | Analyze This (1999) |
| Anatomy | 2 | Anatomy (2000) |
| Anatomy of a Marriage | 2 | Anatomy of a Marriage: My Days with Françoise (1964) |
| Anchorman | 3 | Anchorman: The Legend of Ron Burgundy (2004) |
| Angel | 3 | Angel (1984) |
| Anne of Green Gables | 4 | Anne of Green Gables (1985) |
| Antboy | 2 | Antboy (2013) |
| Ants in the Pants | 2 | Ants in the Pants (2000) |
| Apocalypse | 2 | Apocalypse II: Revelation (1999) |
| Are You Scared? | 2 | Are You Scared? (2006) |
| Argentinísima | 2 | Argentinísima (1972) |
| Arn | 2 | Arn: The Knight Templar (2007) |
| Art of the Devil | 2 | Art of the Devil (2004) |
| Arthur | 2 | Arthur (1981) |
| Assa | 2 | Assa (1987) |
| Assassination Classroom | 2 | Assassination Classroom (2015) |
| Asterix | 11 | Asterix the Gaul (1967) |
| Asu mare | 3 | Asu mare (2013) |
| Atlas Shrugged | 3 | Atlas Shrugged: Part I (2011) |
| Ator | 4 | Ator l'invincibile (1982) |
| Attack the Gas Station | 2 | Attack the Gas Station (1999) |
| Au Pair | 3 | Au Pair (1999) |
| Augustin | 2 | Augustin (1995) |
| Azumi | 2 | Azumi (2003) |
| BNK48 | 2 | BNK48: Girls Don't Cry (2018) |
| BRD Trilogy | 3 | The Marriage of Maria Braun (1979) |
| Baaghi | 3 | Baaghi: A Rebel For Love (2016) |
| Baahubali | 2 | Baahubali: The Beginning (2015) |
| Bab's Trilogy | 3 | Bab's Burglar (1917) |
| Babe | 2 | Babe (1995) |
| Baby Assassins | 3 | Baby Assassins (2021) |
| Baby Genius | 2 | Baby Genius (1999) |
| Babylon 5 | 7 | Babylon 5: The Gathering (1993) |
| Babysitting | 2 | Babysitting (2014) |
| Bachelor Party | 2 | Bachelor Party (1984) |
| Bad Ass | 3 | Bad Ass (2012) |
| Bad Moms | 2 | Bad Moms (2016) |
| Balala the Fairies | 2 | Balala the Fairies (2013) |
| Baltimore | 4 | Diner (1982) |
| Balto | 2 | Balto II: Wolf Quest (2001) |
| Barbershop | 3 | Barbershop (2002) |
| Barbie | 2 | Barbie: Fairytopia (2004) |
| Basic Instinct | 2 | Basic Instinct (1992) |
| Basket Case | 3 | Basket Case (1982) |
| Bats | 2 | Bats (1999) |
| Battles Without Honor and Humanity | 5 | Battles Without Honor and Humanity (1973) |
| BearCity | 2 | BearCity (2010) |
| Becky | 2 | Becky (2020) |
| Beef | 3 | Beef (2003) |
| Beethoven | 7 | Beethoven's 2nd (1993) |
| Beetlejuice | 2 | Beetlejuice (1988) |
| Behind Enemy Lines | 4 | Behind Enemy Lines (2001) |
| Beijing Trilogy | 3 | Looking for Fun (1993) |
| Believer | 2 | Believer (2018) |
| Belle and Sebastian | 3 | Belle and Sebastian (2013) |
| Belvaux's Trilogy | 3 | Après la vie (2002) |
| Bender | 2 | Bender: Gold of the Empire (2021) |
| Benji | 4 | Benji (1974) |
| Bernadette | 2 | Bernadette (1988) |
| Beyond the Door | 3 | Beyond the Door (1974) |
| Bhool Bhulaiyaa | 3 | Bhool Bhulaiyaa (2007) |
| Big Bad Mama | 2 | Big Bad Mama (1974) |
| Big Momma | 3 | Big Momma's House (2000) |
| Bill &amp; Ted | 2 | Bill &amp; Ted's Excellent Adventure (1989) |
| Bill Bergson | 2 | Bill Bergson Lives Dangerously (1996) |
| Bionicle | 4 | BIONICLE: Mask of Light (2003) |
| Black Cobra | 2 | The Black Cobra (1987) |
| Black Eagle | 2 | Black Eagle (1946) |
| Black Emanuelle | 2 | Black Emanuelle (1975) |
| Black Mask | 2 | Black Mask (1996) |
| Black Scorpion | 2 | Black Scorpion (1995) |
| Black Triad trilogy | 3 | Shinjuku Triad Society (1995) |
| Black is Beltza | 2 | Black is Beltza (2018) |
| Blinker | 3 | Blinker (1999) |
| Blondie | 28 | Blondie (1938) |
| Blood Feast | 2 | Blood Feast (1963) |
| BloodRayne | 3 | BloodRayne (2005) |
| Bloodfist | 9 | Bloodfist (1989) |
| Bloodsport | 4 | Bloodsport (1988) |
| Bloodthirsty | 3 | The Vampire Doll (1970) |
| Blue Lagoon | 2 | The Blue Lagoon (1980) |
| Body Chemistry | 3 | Body Chemistry (1991) |
| Bodyguard Kiba | 3 | Bodyguard Kiba (1993) |
| Bon Cop, Bad Cop | 2 | Bon Cop, Bad Cop (2006) |
| Boogeyman | 3 | Boogeyman (2005) |
| Book Club | 2 | Book Club (2018) |
| Boonie Bears | 2 | Boonie Bears: The Wild Life (2021) |
| Borat | 2 | Borat (2006) |
| Border | 2 | Border (1997) |
| Border Trilogy | 3 | Promised Land (2004) |
| Borsalino | 2 | Borsalino (1970) |
| Boys Life | 2 | Boys Life (1995) |
| Breakin' | 2 | Breakin' (1984) |
| Bring It On | 4 | Bring It On: All or Nothing (2006) |
| Britney | 2 | Britney: For the Record (2008) |
| Brother | 2 | Brother (1997) |
| Bujang Lapok | 5 | Bujang Lapok (1957) |
| Bulan Terbelah di Langit Amerika | 2 | Bulan Terbelah di Langit Amerika (2015) |
| Bulldog Drummond | 10 | Bulldog Drummond (1929) |
| Bumer | 2 | Bumer (2003) |
| Bunshinsaba | 2 | Bunshinsaba (2004) |
| Bunty Aur Babli | 2 | Bunty Aur Babli (2005) |
| Buried Alive | 2 | Buried Alive (1990) |
| Burnt by the Sun | 3 | Burnt by the Sun (1994) |
| Børning | 3 | Børning (2014) |
| C.H.U.D. | 2 | C.H.U.D. (1984) |
| Cabin Fever | 3 | Cabin Fever (2002) |
| Caddyshack | 2 | Caddyshack (1980) |
| Canada Carries On | 2 | Churchill's Island (1941) |
| Candyman | 4 | Candyman (1992) |
| Cannon Movie Tales | 8 | The Frog Prince (1986) |
| Carnosaur | 3 | Carnosaur (1993) |
| Carrie | 4 | Carrie (1976) |
| Carry On | 30 | Carry On Sergeant (1958) |
| Casper | 4 | Casper: A Spirited Beginning (1997) |
| Cat City | 2 | Cat City (1986) |
| Cat People | 2 | Cat People (1942) |
| Cat Run | 2 | Cat Run (2011) |
| Cats &amp; Dogs | 3 | Cats &amp; Dogs (2001) |
| Cattle Hill | 2 | Cattle Hill (2018) |
| Center Stage | 2 | Center Stage (2000) |
| Chameleon | 3 | Chameleon (1998) |
| Chandramukhi | 2 | Chandramukhi (2005) |
| Charlotte's Web | 2 | Charlotte's Web (1973) |
| Che | 2 | Che Part 2: Guerrilla (2008) |
| Cheaper by the Dozen | 2 | Cheaper by the Dozen (2003) |
| Chhakka Panja | 3 | Chhakka Panja (2016) |
| Child's Play | 8 | Child's Play (1988) |
| Children of the Corn | 10 | Children of the Corn (1984) |
| Chile Trilogy | 3 | Nostalgia for the Light (2010) |
| Cho-Den-O Series | 2 | Cho Kamen Rider Den-O &amp; Decade Neo Generations: The Onigashima Warship (2009) |
| Chocolate City | 2 | Chocolate City (2015) |
| Cicak Man | 3 | Cicak Man (2006) |
| City Slickers | 2 | City Slickers (1991) |
| Clash of the Titans | 2 | Clash of the Titans (2010) |
| Class of 1999 | 2 | Class of 1999 (1989) |
| Cloverfield | 3 | Cloverfield (2008) |
| Cocaine Cowboys | 2 | Cocaine Cowboys (2006) |
| Code 8 | 2 | Code 8 (2019) |
| Cold War | 2 | Cold War (2012) |
| Colors of Evil | 2 | Colors of Evil: Red (2024) |
| Combat Wombat | 2 | Combat Wombat (2020) |
| Comedies and Proverbs hexalogy | 6 | The Aviator's Wife (1981) |
| Commando | 2 | Commando (2013) |
| Confessions | 3 | Confessions of a Window Cleaner (1974) |
| Confidential Assignment | 2 | Confidential Assignment (2017) |
| Contracted | 2 | Contracted (2013) |
| Cop Universe | 4 | Singham (2011) |
| Cowgirls 'n Angels series | 3 | Cowgirls 'n Angels (2012) |
| Crackerjack | 2 | Crackerjack (1994) |
| Creation of the Gods Trilogy | 2 | Creation of the Gods I: Kingdom of Storms (2023) |
| Creep | 2 | Creep (2014) |
| Creepshow | 3 | Creepshow (1982) |
| Crimes of Passion | 3 | Crimes of Passion: Death of a Loved One (2013) |
| Critters | 5 | Critters (1986) |
| Crocodile | 2 | Crocodile (2000) |
| Cross | 2 | Cross (2011) |
| Crouching Tiger, Hidden Dragon | 2 | Crouching Tiger, Hidden Dragon (2000) |
| Cruel Intentions | 3 | Cruel Intentions (1999) |
| Cube | 4 | Cube (1997) |
| Cultural Revolution Trilogy | 3 | Shanghai Dreams (2005) |
| Curious George | 5 | Curious George 2: Follow That Monkey! (2010) |
| Cyborg | 3 | Cyborg (1989) |
| Dabangg | 2 | Dabangg (2010) |
| Dabbe | 6 | D@bbe (2006) |
| Daddy Day Care | 3 | Daddy Day Care (2003) |
| Daddy's Home | 2 | Daddy's Home (2015) |
| Daimajin trilogy | 3 | Daimajin (1966) |
| Danur | 3 | Danur (2017) |
| Dark Woods | 2 | Dark Woods (2003) |
| Dark World | 2 | Dark World (2010) |
| Darkman | 2 | Darkman II: The Return of Durant (1994) |
| Dead Snow | 2 | Dead Snow (2009) |
| Dead or Alive trilogy | 3 | Dead or Alive (1999) |
| Death Bell | 2 | Death Bell (2008) |
| Death Note | 2 | Death Note (2006) |
| Death Race | 3 | Death Race (2008) |
| Death Whisperer | 2 | Death Whisperer (2023) |
| Death Wish | 5 | Death Wish (1974) |
| Deathstalker | 4 | Deathstalker (1983) |
| Decoys | 2 | Decoys (2004) |
| Deep Blue Sea | 2 | Deep Blue Sea 2 (2018) |
| Deep Throat | 2 | Deep Throat (1972) |
| Delta Force | 3 | The Delta Force (1986) |
| Demonic Toys | 2 | Demonic Toys (1992) |
| Demons | 2 | Demons (1985) |
| Dennis the Menace | 2 | Dennis the Menace (1993) |
| Department Q | 6 | The Keeper of Lost Causes (2013) |
| Descendants | 5 | Descendants (2015) |
| Detective Chinatown | 3 | Detective Chinatown (2015) |
| Detective Dee | 3 | Detective Dee and the Mystery of the Phantom Flame (2010) |
| Detective K | 2 | Detective K: Secret of the Virtuous Widow (2011) |
| Detective Knight | 3 | Detective Knight: Redemption (2022) |
| Deuce Bigalow | 2 | Deuce Bigalow: Male Gigolo (1999) |
| Devi | 2 | Devi (2016) |
| Devil in the Flesh | 2 | Devil in the Flesh (1998) |
| Dhamaal | 3 | Dhamaal (2007) |
| Dhilluku Dhuddu | 2 | Dhilluku Dhuddu (2016) |
| Dhoom | 3 | Dhoom (2004) |
| Diabolik | 3 | Diabolik (2021) |
| Die Lümmel von der ersten Bank | 5 | Zum Teufel mit der Penne (1968) |
| Digimon Adventure | 2 | Digimon Adventure: Last Evolution Kizuna (2020) |
| Dirty Harry | 5 | Dirty Harry (1971) |
| District 13 | 2 | District 13 (2004) |
| Django | 2 | Django (1966) |
| Do Re Mi | 2 | Do Re Mi (1966) |
| Dolphin Tale | 2 | Dolphin Tale (2011) |
| Don trilogy | 3 | Don (1978) |
| Don't Breathe | 2 | Don't Breathe (2016) |
| Don't Go Breaking My Heart | 2 | Don't Go Breaking My Heart (2011) |
| Doraemon | 45 | Doraemon: Nobita's Dinosaur (1980) |
| Downton Abbey | 3 | Downton Abbey (2019) |
| Dr. Dolittle | 5 | Dr. Dolittle (1998) |
| Dracula | 9 | Dracula (1958) |
| Dracula 2000 | 3 | Dracula 2000 (2000) |
| Dragon Ball | 2 | Dragon Ball: Curse of the Blood Rubies (1986) |
| Dragonheart | 3 | Dragonheart (1996) |
| Dragonworld | 2 | Dragonworld (1994) |
| Drishyam | 2 | Drishyam (2013) |
| Drumline | 2 | Drumline (2002) |
| Drunken Master | 2 | Drunken Master (1978) |
| Ducobu | 2 | L'Élève Ducobu (2011) |
| Dummie de Mummie | 2 | Dummie de Mummie (2014) |
| Dungeons &amp; Dragons | 3 | Dungeons &amp; Dragons (2000) |
| Ealing comedies | 15 | Hue and Cry (1947) |
| Earth | 2 | Earth (2007) |
| Easy Money | 3 | Easy Money (2010) |
| Eating Out | 5 | Eating Out (2004) |
| Eddie and the Cruisers | 2 | Eddie and the Cruisers (1983) |
| Eko Eko Azarak | 3 | Eko Eko Azarak: Wizard of Darkness (1995) |
| El Lute | 2 | El Lute: Run for Your Life (1987) |
| El crack | 2 | El crack (1981) |
| El pico | 2 | El pico (1983) |
| Election | 2 | Election (2005) |
| Elements trilogy | 3 | Fire (1996) |
| Elling | 3 | Elling (2001) |
| Emil i Lönneberga | 3 | Emil i Lönneberga (1971) |
| Enchanted | 2 | Enchanted (2007) |
| Erkan &amp; Stefan | 2 | Erkan and Stefan (2000) |
| Ernest &amp; Celestine | 2 | Ernest &amp; Celestine (2012) |
| Escape Plan | 3 | Escape Plan (2013) |
| Europa trilogy | 3 | The Element of Crime (1984) |
| Evil Bong | 3 | Evil Bong (2006) |
| Expelled from Paradise | 2 | Expelled from Paradise (2014) |
| Eyyvah Eyvah | 3 | Eyyvah Eyvah (2010) |
| F&#42;ck you, Goethe | 3 | Fack ju Göhte (2013) |
| Faces of Death | 7 | Faces of Death (1978) |
| Familien Gyldenkål | 2 | Familien Gyldenkål (1975) |
| Famous Five | 5 | Famous Five (2012) |
| Fantaghirò series | 3 | Fantaghirò 3 (1993) |
| Fantasm | 2 | Fantasm (1976) |
| Fantozzi | 10 | Fantozzi (1975) |
| Fantômas trilogy | 3 | Fantômas (1964) |
| Fate/stay night: Heaven's Feel | 3 | Fate/stay night: Heaven's Feel I. presage flower (2017) |
| Father Knows Best trilogy | 3 | Pushing Hands (1991) |
| Father There Is Only One | 5 | Father There Is Only One (2019) |
| Father and Guns | 2 | Father and Guns (2009) |
| Father of the Bride | 2 | Father of the Bride (1991) |
| Fear Street | 4 | Fear Street Part 1: 1994 (2021) |
| Fear of Clowns | 2 | Fear of Clowns (2004) |
| Feast | 3 | Feast (2005) |
| Fight Back to School | 3 | Fight Back to School (1991) |
| Films based on works by Edgar Wallace | 6 | Der Frosch mit der Maske (1959) |
| Finland trilogy | 3 | Drifting Clouds (1996) |
| Firefly | 3 | House of 1000 Corpses (2003) |
| Fisherman's Friends | 2 | Fisherman's Friends (2019) |
| Fist of Fury | 2 | Fist of Fury (1972) |
| Flesh Gordon | 2 | Flesh Gordon (1974) |
| Fletch | 2 | Fletch (1985) |
| Flicka | 3 | Flicka (2006) |
| Flipper | 2 | Flipper (1963) |
| Flodder | 3 | Flodder (1986) |
| Fong Sai-yuk | 2 | Fong Sai-yuk (1993) |
| Force | 2 | Force (2011) |
| Francis | 3 | Francis (1950) |
| Frankenstein | 7 | The Curse of Frankenstein (1957) |
| Freaky Friday | 4 | Freaky Friday (1976) |
| Fred | 3 | Fred: The Movie (2010) |
| Friday | 3 | Friday (1995) |
| Friday the 13th | 12 | Friday the 13th (1980) |
| Fright Night | 4 | Fright Night (1985) |
| Fritz the Cat | 2 | Fritz the Cat (1972) |
| From Dusk till Dawn | 3 | From Dusk till Dawn (1996) |
| From Vegas to Macau | 3 | From Vegas to Macau (2014) |
| Fun And Frustration | 2 | F2 – Fun and Frustration (2019) |
| Futurama | 4 | Futurama: Bender's Big Score (2007) |
| G.I. Joe | 3 | G.I. Joe: The Rise of Cobra (2009) |
| Gadar | 2 | Gadar: Ek Prem Katha (2001) |
| Gakkō no Kaidan series | 3 | Gakkō no Kaidan (1995) |
| Game of Death | 2 | Game of Death (1978) |
| Gamera | 3 | Gamera: Guardian of the Universe (1995) |
| Gamma Quadrilogy | 4 | Wild, Wild Planet (1965) |
| Gangs of Wasseypur | 2 | Gangs of Wasseypur – Part 1 (2012) |
| Gangster trilogy | 3 | Gods of the Plague (1969) |
| Gantz | 3 | Gantz (2010) |
| García y García | 2 | García y García (2021) |
| Garfield | 2 | Garfield: The Movie (2004) |
| Gay Trilogy | 3 | Bugis Street (1995) |
| Ghayal | 2 | Ghayal (1990) |
| Ghost-Trilogy | 3 | The State I Am In (2000) |
| Ghoulies | 4 | Ghoulies (1985) |
| Ginger Snaps | 3 | Ginger Snaps (2000) |
| Gingerdead Man | 4 | The Gingerdead Man (2005) |
| Gnomeo &amp; Juliet | 2 | Gnomeo &amp; Juliet (2011) |
| Goat Story | 2 | Goat Story (2008) |
| God's Not Dead | 3 | God's Not Dead 2 (2016) |
| Gogol | 3 | Gogol. Origins (2017) |
| Golden Chicken | 3 | Golden Chicken (2002) |
| Golmaal | 3 | Golmaal: Fun Unlimited (2006) |
| Good Burger | 2 | Good Burger (1997) |
| Gooische Vrouwen | 2 | Gooische Vrouwen (2011) |
| Goon | 2 | Goon (2011) |
| Goosebumps | 2 | Goosebumps (2015) |
| Gor | 2 | Gor (1987) |
| Green Street | 3 | Green Street (2005) |
| Greenland | 2 | Greenland (2020) |
| Gremlins | 2 | Gremlins (1984) |
| Grown Ups | 2 | Grown Ups (2010) |
| Habibie &amp; Ainun | 3 | Habibie &amp; Ainun (2012) |
| Hajde da se volimo | 3 | Hajde da se volimo (1987) |
| Half Past Dead | 2 | Half Past Dead (2002) |
| Halloweentown | 4 | Halloweentown (1998) |
| Hamilton | 3 | Hamilton (1998) |
| Happily N'Ever After | 2 | Happily N'Ever After (2006) |
| Happy Ghost | 5 | Happy Ghost (1984) |
| Hard Target | 2 | Hard Target (1993) |
| Hardbodies | 2 | Hardbodies (1984) |
| Has Fallen | 3 | Olympus Has Fallen (2013) |
| Hatchet | 4 | Hatchet (2006) |
| Hate trilogy | 3 | Love Exposure (2008) |
| Hayflower and Quiltshoe | 4 | Hayflower and Quiltshoe (2002) |
| Heaven Sword and Dragon Sabre | 2 | Heaven Sword and Dragon Sabre (1978) |
| Heidi | 2 | Heidi (1952) |
| Helluva Good Luck | 2 | Helluva Good Luck (1999) |
| Henry | 2 | Henry: Portrait of a Serial Killer (1986) |
| Hera Pheri | 2 | Hera Pheri (2000) |
| Herbie | 5 | The Love Bug (1968) |
| Hercule Poirot | 3 | Murder on the Orient Express (2017) |
| Hercules | 2 | Hercules (1983) |
| Hey Arnold! | 2 | Hey Arnold!: The Movie (2002) |
| Hi! Dharma! | 2 | Hi! Dharma! (2001) |
| High School Musical | 4 | High School Musical (2006) |
| Highlander | 5 | Highlander (1986) |
| Hitman | 2 | Hitman: Agent Jun (2020) |
| Hollow Man | 2 | Hollow Man (2000) |
| Hometown Trilogy | 3 | Xiao Wu (1997) |
| Homeward Bound | 3 | The Incredible Journey (1963) |
| Honey | 3 | Honey (2003) |
| Hoodwinked! | 2 | Hoodwinked! (2005) |
| Horrible Bosses | 2 | Horrible Bosses (2011) |
| Horror Stories | 2 | Horror Stories (2012) |
| Hostel | 3 | Hostel (2005) |
| Hot Shots! | 2 | Hot Shots! (1991) |
| Hot Tub Time Machine | 2 | Hot Tub Time Machine (2010) |
| House Party | 5 | House Party (1990) |
| House of Angels | 3 | House of Angels (1992) |
| Housefull | 4 | Housefull (2010) |
| Housemaid Trilogy | 3 | The Housemaid (1960) |
| Hunterwali | 2 | Hunterwali (1935) |
| Hurricane Bianca | 2 | Hurricane Bianca (2016) |
| Husband Factor | 2 | Husband Factor (2015) |
| I Am What I Am | 2 | I Am What I Am (2021) |
| I Can Quit Whenever I Want | 3 | I Can Quit Whenever I Want (2014) |
| I Know What You Did Last Summer | 4 | I Know What You Did Last Summer (1997) |
| I Love Hong Kong | 2 | I Love Hong Kong (2011) |
| I Not Stupid | 3 | I Not Stupid (2002) |
| I Spit on Your Grave | 5 | I Spit on Your Grave (1978) |
| I mostri | 2 | I mostri (1963) |
| Ice | 3 | Ice (2018) |
| Ilsa | 3 | Ilsa, She Wolf of the SS (1975) |
| Imperium | 4 | Imperium: Augustus (2003) |
| In the Name of the King | 3 | In the Name of the King (2007) |
| Inadequate people | 2 | Inadequate people (2010) |
| Infernal Affairs | 3 | Infernal Affairs (2002) |
| Inspector Gadget | 2 | Inspector Gadget (1999) |
| Into the Blue | 2 | Into the Blue (2005) |
| Intrigo | 3 | Intrigo: Death of an Author (2018) |
| Inuyasha the Movie | 4 | Inuyasha the Movie: Affections Touching Across Time (2001) |
| Invisible Man | 6 | The Invisible Man (1933) |
| Iron Eagle | 4 | Iron Eagle (1986) |
| Iron Monkey | 2 | Iron Monkey (1993) |
| Iron Sky | 2 | Iron Sky (2012) |
| Ironclad | 2 | Ironclad (2011) |
| Ishqiya | 2 | Ishqiya (2010) |
| Ivan Tsarevich and the Gray Wolf | 4 | Ivan Tsarevich and the Gray Wolf (2011) |
| Ivan the Terrible | 2 | Ivan the Terrible. Part I (1944) |
| Jack Frost | 2 | Jack Frost (1997) |
| Jarhead | 3 | Jarhead (2005) |
| Jawani Phir Nahi Ani | 2 | Jawani Phir Nahi Ani (2015) |
| Jeepers Creepers | 3 | Jeepers Creepers 2 (2003) |
| Jesse Stone | 9 | Stone Cold (2005) |
| Jettchen Geberts Geschichte | 2 | Henriette Jacoby (1918) |
| Joan Crawford Our Series | 3 | Our Dancing Daughters (1928) |
| Joe Dirt | 2 | Joe Dirt (2001) |
| Johan Falk | 11 | Johan Falk: De fredlösa (2009) |
| Jolly LLB | 2 | Jolly LLB (2013) |
| Journey | 2 | Journey to the Center of the Earth (2008) |
| Journey to the West | 2 | Journey to the West: Conquering the Demons (2013) |
| Joy Ride | 3 | Joy Ride (2001) |
| Jump Street | 2 | 21 Jump Street (2012) |
| Justin Bieber | 3 | Justin Bieber: Never Say Never (2011) |
| Jönssonligan | 10 | Varning för Jönssonligan (1981) |
| K.G.F | 2 | K.G.F: Chapter 1 (2018) |
| Kaguya-sama | 2 | Kaguya-sama: Love Is War (2019) |
| Kaiji | 3 | Kaiji: The Ultimate Gambler (2009) |
| Kamen Rider | 2 | Kamen Rider: The First (2005) |
| Kamilla and the Thief | 2 | Kamilla and the Thief (1988) |
| Kara Murat | 2 | Kara Murat Denizler Hakimi (1977) |
| Karate Tiger | 10 | No Retreat, No Surrender (1986) |
| Karol | 2 | Karol: A Man Who Became Pope (2005) |
| Katy Perry | 2 | Katy Perry: Part of Me (2012) |
| Kazakh Business | 4 | Kazakh Business (2016) |
| Khan Kluay | 2 | Khan Kluay (2006) |
| Khiladi | 8 | Khiladi (1992) |
| Kiler | 2 | Kiler (1997) |
| Killers | 2 | Killers (1997) |
| Killjoy | 4 | Killjoy (2000) |
| Kim Possible | 3 | Kim Possible: A Sitch in Time (2003) |
| Kin-dza-dza! | 2 | Kin-dza-dza! (1986) |
| Kingdom | 4 | Kingdom (2019) |
| Kite | 2 | Kite (1998) |
| Klown | 2 | Klown (2010) |
| Kokowääh | 2 | Kokowääh (2011) |
| Krummerne | 4 | The Crumbs (1991) |
| LUPIN THE IIIRD Series | 4 | Lupin the IIIrd: Daisuke Jigen's Gravestone (2014) |
| La Boum | 2 | La Boum (1980) |
| La Cage aux Folles | 3 | La Cage aux Folles (1978) |
| La Vie sexuelle des Belges | 3 | La Vie sexuelle des Belges 1950-1978 (1994) |
| La Vérité si je mens ! | 3 | La Vérité si je mens ! (1997) |
| Lady Snowblood | 2 | Lady Snowblood (1973) |
| Laid to Rest | 2 | Laid to Rest (2009) |
| Lake Placid | 6 | Lake Placid (1999) |
| Lapland Odyssey | 2 | Lapland Odyssey (2010) |
| Largo Winch | 3 | Largo Winch (2008) |
| Lazer Team | 2 | Lazer Team (2015) |
| Laß jucken, Kumpel | 2 | The Miner' Wife ... Takes Her Pick (1972) |
| Lee Rock | 2 | Lee Rock (1991) |
| Left Behind | 3 | Left Behind: The Movie (2000) |
| Legally Blonde | 2 | Legally Blonde (2001) |
| Legend of a Rabbit | 2 | Legend of a Rabbit (2011) |
| Lego Disney Princess | 3 | Lego Disney Princess: The Castle Quest (2023) |
| Lemmy Caution | 9 | Cet homme est dangereux (1953) |
| Lemon Popsicle | 8 | Lemon Popsicle (1978) |
| Leprechaun | 8 | Leprechaun (1993) |
| Les Tuche | 4 | Les Tuche (2011) |
| Les Visiteurs | 2 | Les Visiteurs (1993) |
| Letters to Santa | 5 | Letters to Santa (2011) |
| Liar Game | 2 | Liar Game: The Final Stage (2010) |
| Life-Size | 2 | Life-Size (2000) |
| Like Mike | 2 | Like Mike (2002) |
| Like a Dragon | 2 | Like a Dragon: Prologue (2006) |
| Lilla Jönssonligan | 4 | Lilla Jönssonligan och cornflakeskuppen (1996) |
| Little White Lies | 2 | Little White Lies (2010) |
| Long Long Time Ago | 2 | Long Long Time Ago (2016) |
| Lotta på Bråkmakargatan | 2 | Lotta på Bråkmakargatan (1992) |
| Love Comes Softly | 4 | Love Comes Softly (2003) |
| Love Likes Coincidences | 2 | Love Likes Coincidences (2011) |
| Love Undercover | 3 | Love Undercover (2002) |
| Love, Death and Evil trilogy | 3 | Head-On (2004) |
| Maari | 2 | Maari (2015) |
| Machete | 2 | Machete (2010) |
| Madicken | 2 | You're Out of Your Mind, Mardie (1979) |
| Magic Mike | 3 | Magic Mike (2012) |
| Magic Silver | 2 | Magic Silver (2009) |
| Major League | 3 | Major League (1989) |
| Maleficent | 2 | Maleficent (2014) |
| Malkoçoğlu | 3 | Malkoçoğlu Krallara Karşı (1967) |
| Mamma Mia! | 2 | Mamma Mia! (2008) |
| Maneater | 24 | Black Swarm (2007) |
| Maniac Cop | 3 | Maniac Cop (1988) |
| Mannequin | 2 | Mannequin (1987) |
| Manta, Manta | 2 | Manta, Manta (1991) |
| Mapado | 2 | Mapado (2005) |
| Marley &amp; Me | 2 | Marley &amp; Me (2008) |
| Marriage Trilogy | 3 | Anubhav (1971) |
| Mascarpone | 2 | Mascarpone (2021) |
| Masti | 3 | Masti (2004) |
| Max Havoc | 2 | Max Havoc: Curse of the Dragon (2004) |
| Max Steel | 2 | Max Steel: Forces of Nature (2005) |
| Mean Girls | 2 | Mean Girls (2004) |
| Meat Market | 2 | Meat Market (2000) |
| Meatballs | 3 | Meatballs Part II (1984) |
| Mega Shark | 4 | Mega Shark Versus Giant Octopus (2009) |
| Megalodon | 2 | Megalodon (2018) |
| Megamind | 2 | Megamind: The Button of Doom (2011) |
| Mektoub, My Love | 2 | Mektoub, My Love: Canto Uno (2017) |
| Melchior the Apothecary | 2 | Melchior the Apothecary (2022) |
| Men in the City | 2 | Men in the City (2009) |
| Menudo | 2 | Menudo: La Película (1981) |
| Mesrine | 2 | Mesrine (2008) |
| Metal | 2 | Metal: A Headbanger's Journey (2005) |
| Mexico Trilogy | 2 | El Mariachi (1992) |
| Mick Travis trilogy | 3 | If.... (1968) |
| Milieu Trilogy | 3 | Caliber 9 (1972) |
| Mimic | 3 | Mimic (1997) |
| Minuscule | 2 | Minuscule: Valley of the Lost Ants (2013) |
| Mirror, Mirror | 3 | Mirror, Mirror (1990) |
| Mirrors | 2 | Mirrors (2008) |
| Misfit | 2 | Misfit (2017) |
| Misfits trilogy | 3 | They Call Us Misfits (1968) |
| Missing in Action | 3 | Missing in Action (1984) |
| Monkeyshines | 3 | Monkeyshines (1889) |
| Mononoke the Movie | 2 | Mononoke the Movie: Phantom in the Rain (2024) |
| Monster High | 2 | Monster High: The Movie (2022) |
| Monster Hunt | 2 | Monster Hunt (2015) |
| Monster Strike The Movie | 2 | Monster Strike The Movie (2016) |
| Mortadelo &amp; Filemon | 3 | Mortadelo &amp; Filemon: The Big Adventure (2003) |
| Mostly Ghostly | 3 | Mostly Ghostly: Who Let the Ghosts Out? (2008) |
| Motives | 2 | Motives (2004) |
| Mr Bones | 2 | Mr Bones (2001) |
| Mr. Vampire | 2 | Mr. Vampire (1985) |
| Muni | 3 | Muni (2007) |
| Murder | 3 | Murder (2004) |
| Muzzle | 2 | Muzzle (2023) |
| My Hero Academia | 2 | My Hero Academia: Two Heroes (2018) |
| My Little Pony | 4 | My Little Pony: Equestria Girls (2013) |
| My Little Pony Equestria Girls | 2 | My Little Pony Equestria Girls: Rollercoaster of Friendship (2018) |
| My New Partner | 3 | My New Partner (1984) |
| My Super Psycho Sweet 16 | 3 | My Super Psycho Sweet 16 (2009) |
| Mythica | 4 | Mythica: A Quest for Heroes (2014) |
| Mädchen, Mädchen | 2 | Mädchen, Mädchen (2001) |
| Nana | 2 | Nana (2005) |
| Nanny McPhee | 2 | Nanny McPhee (2005) |
| Natalee Holloway | 2 | Natalee Holloway (2009) |
| Ne Zha | 2 | Ne Zha (2019) |
| Neighbors | 2 | Neighbors (2014) |
| Nemesis | 4 | Nemesis (1992) |
| Neuilly sa mère! | 2 | Neuilly sa mère! (2009) |
| Never Back Down | 3 | Never Back Down (2008) |
| Night Eyes | 4 | Night Eyes (1990) |
| Night of the Demons | 3 | Night of the Demons (1988) |
| Nightmare | 2 | Nightmare (2012) |
| Nim's Island | 2 | Nim's Island (2008) |
| Nobody Sleeps in the Woods Tonight | 2 | Nobody Sleeps in the Woods Tonight (2020) |
| Nora's Hair Salon | 2 | Nora's Hair Salon (2004) |
| Norm of the North | 2 | Norm of the North (2016) |
| Not Quite Human | 3 | Not Quite Human (1987) |
| Nuri Bilge Ceylan trilogy | 3 | The Small Town (1997) |
| Oblivion | 2 | Oblivion (1994) |
| Occupation | 2 | Occupation (2018) |
| Oh, God! | 3 | Oh, God! (1977) |
| Olsen Gang | 14 | The Olsen Gang (1968) |
| Olsenbanden Jr. | 6 | The Junior Olsen Gang Goes Submarine (2003) |
| On the Buses | 3 | On the Buses (1971) |
| On the Job | 2 | On the Job (2013) |
| Once Upon a Time in China | 7 | Once Upon a Time in China (1991) |
| Once Upon a Time in Triad Society | 2 | Once Upon a Time in Triad Society (1996) |
| One Missed Call | 3 | One Missed Call (2003) |
| One Piece | 15 | One Piece (2000) |
| Ong-Bak | 3 | Ong-Bak: Muay Thai Warrior (2003) |
| Open Water | 3 | Open Water (2003) |
| Operation Delta Force | 2 | Operation Delta Force (1997) |
| Otoko wa Tsurai yo | 48 | It's Tough Being a Man (1969) |
| Ouija | 2 | Ouija (2014) |
| Outpost | 3 | Outpost (2008) |
| Overheard | 2 | Overheard (2009) |
| Papa ou Maman | 2 | Daddy or Mommy (2015) |
| Paradise Lost | 3 | Paradise Lost: The Child Murders at Robin Hood Hills (1996) |
| Paradise trilogy | 3 | Paradise: Faith (2012) |
| Parasyte | 2 | Parasyte: Part 1 (2014) |
| Pardon Mon Affaire | 2 | Pardon Mon Affaire (1976) |
| Partition Trilogy | 3 | Meghe Dhaka Tara (1960) |
| Patlabor | 3 | Patlabor: The Movie (1989) |
| Paul Blart: Mall Cop | 2 | Paul Blart: Mall Cop (2009) |
| Peanut TV Specials | 15 | A Charlie Brown Christmas (1965) |
| Pegasus | 2 | Pegasus (2019) |
| Penitentiary | 2 | Penitentiary II (1982) |
| People and Places | 2 | The Alaskan Eskimo (1953) |
| Percy Jackson &amp; the Olympians | 2 | Percy Jackson &amp; the Olympians: The Lightning Thief (2010) |
| Perry Mason | 6 | The Case of the Howling Dog (1934) |
| Persona 3 The Movie | 4 | Persona 3 The Movie: #1 Spring of Birth (2013) |
| Pet Sematary | 2 | Pet Sematary (1989) |
| Pete Smith Specialties | 6 | Wanted – A Master (1936) |
| Peter Bell | 2 | Peter Bell (2002) |
| Peter Rabbit | 2 | Peter Rabbit (2018) |
| Pettson och Findus | 8 | Pettson and Findus (1999) |
| Petualangan Sherina | 2 | Petualangan Sherina (2000) |
| Phantasm | 5 | Phantasm (1979) |
| Phineas and Ferb the Movie | 2 | Phineas and Ferb the Movie: Across the 2nd Dimension (2011) |
| Piranha | 5 | Piranha (1978) |
| Pirates | 2 | Pirates (2005) |
| Pitch Perfect | 3 | Pitch Perfect (2012) |
| Pizza | 2 | Pizza (2012) |
| Plaga Zombie | 3 | Plaga Zombie (1997) |
| Planes | 2 | Planes (2013) |
| Poison Ivy | 4 | Poison Ivy (1992) |
| Pokémon | 25 | Pokémon: The First Movie (1998) |
| Polis EVO | 2 | Polis EVO (2015) |
| Poltergeist | 4 | Poltergeist (1982) |
| Pom Pom | 4 | Pom Pom (1984) |
| Porky's | 3 | Porky's (1981) |
| Poveri ma ricchi | 2 | Poveri ma ricchi (2016) |
| Power Rangers | 5 | Mighty Morphin Power Rangers: The Movie (1995) |
| Pretty Cure All Stars New Stage | 3 | Pretty Cure All Stars New Stage: Friends of the Future (2012) |
| Prison on Fire | 2 | Prison on Fire (1987) |
| Problem Child | 3 | Problem Child (1990) |
| Projapoti | 2 | Projapoti (2022) |
| Project Shadowchaser | 4 | Project Shadowchaser (1992) |
| Proletariat Trilogy | 3 | Shadows in Paradise (1986) |
| Prom Night | 4 | Prom Night (1980) |
| Prostitute Trilogy | 3 | Durian Durian (2000) |
| Psy trilogy | 2 | Psy (1992) |
| Psych | 2 | Psych: The Movie (2017) |
| Puella Magi Madoka Magica | 2 | Puella Magi Madoka Magica: Rebellion (2013) |
| Pulse | 4 | Pulse (2001) |
| Pumping Iron | 2 | Pumping Iron (1977) |
| Pumpkinhead | 4 | Pumpkinhead (1988) |
| Puppet Master | 12 | Puppet Master (1989) |
| Pure Country | 2 | Pure Country (1992) |
| Pushpa | 2 | Pushpa: The Rise (2021) |
| Pyaar Ka Punchnama | 2 | Pyaar Ka Punchnama (2011) |
| Qatsi trilogy | 3 | Koyaanisqatsi (1982) |
| Qing Dynasty Duology | 2 | Princess Fragrance (1987) |
| Quarantine | 2 | Quarantine (2008) |
| Queen of Spades | 2 | Queen of Spades: The Dark Rite (2015) |
| R.I.P.D. | 2 | R.I.P.D. (2013) |
| REC | 4 | Rec (2007) |
| Race | 2 | Race (2008) |
| Rampage | 3 | Rampage (2009) |
| Raven the Little Rascal | 2 | Raven the Little Rascal (2012) |
| Re-Animator | 3 | Re-Animator (1985) |
| Rebirth of Mothra | 3 | Rebirth of Mothra (1996) |
| Red | 2 | RED (2010) |
| Red Dog | 2 | Red Dog (2011) |
| Red Scorpion | 2 | Red Scorpion (1988) |
| Reeker | 2 | Reeker (2005) |
| Rest Stop | 2 | Rest Stop (2006) |
| Retirement Home | 2 | Retirement Home (2022) |
| Reunion | 3 | Reunion (2015) |
| Revenge of the Nerds | 4 | Revenge of the Nerds (1984) |
| Revolution Trilogy | 3 | El compadre Mendoza (1933) |
| Ricky Rapper | 4 | Ricky Rapper (2008) |
| Ride Along | 2 | Ride Along (2014) |
| Ripper | 2 | Ripper (2001) |
| River Trilogy | 3 | Ganga (1960) |
| Road Trip | 2 | Road Trip (2000) |
| RoboCop | 4 | RoboCop (1987) |
| Robotech | 3 | Robotech: The Movie (1986) |
| Rock Dog | 2 | Rock Dog (2016) |
| Rock On!! | 2 | Rock On!! (2008) |
| Rosamunde Pilcher | 2 | Coming Home (1998) |
| Roxy Hunter | 3 | Roxy Hunter and the Mystery of the Moody Ghost (2007) |
| Rufus | 2 | Rufus (2016) |
| Rugrats | 3 | The Rugrats Movie (1998) |
| Run Hide Fight | 2 | Run Hide Fight (2020) |
| S.W.A.T. | 2 | S.W.A.T. (2003) |
| Sadak | 2 | Sadak (1991) |
| Saint Seiya | 2 | Saint Seiya: Warriors of the Final Holy Battle (1990) |
| Samurai Cop | 2 | Samurai Cop (1991) |
| Samurai Trilogy | 3 | Samurai I: Musashi Miyamoto (1954) |
| Sanshiro Sugata | 2 | Sanshiro Sugata (1943) |
| Santa Baby | 2 | Santa Baby (2006) |
| Sarkar | 3 | Sarkar (2005) |
| Satan's Slaves | 2 | Satan's Slaves (2017) |
| Save the Last Dance | 2 | Save the Last Dance (2001) |
| Scanners | 3 | Scanners (1981) |
| Scarecrow | 3 | Scarecrow (2002) |
| Scary Movie | 6 | Scary Movie (2000) |
| Screamers | 2 | Screamers (1995) |
| See No Evil | 2 | See No Evil (2006) |
| Seed | 2 | Seed (2007) |
| Selfie | 2 | Selfie (2014) |
| Sembilu | 2 | Sembilu (1994) |
| Serf | 3 | Serf (2019) |
| Serial Teachers | 2 | Serial Teachers (2013) |
| Seven Days | 2 | Seven Days: Friday – Sunday (2015) |
| Shadowboxing | 3 | Shadowboxing (2005) |
| Shaft | 5 | Shaft (1971) |
| Sharknado | 6 | Sharknado (2013) |
| Sharktopus | 3 | Sharktopus (2010) |
| Sharpe | 16 | Sharpe's Eagle (1993) |
| Sheep and Wolves | 2 | Sheep and Wolves (2016) |
| Shiloh | 3 | Shiloh (1996) |
| Shootfighter | 2 | Shootfighter: Fight to the Death (1993) |
| Short Circuit | 2 | Short Circuit (1986) |
| Showgirls | 2 | Showgirls (1995) |
| Shugaley | 3 | Shugaley (2020) |
| Sijjin | 6 | Siccîn (2014) |
| Silent Night, Deadly Night | 6 | Silent Night, Deadly Night (1984) |
| Single White Female | 2 | Single White Female (1992) |
| Sissi trilogy | 3 | Sissi (1955) |
| Sister Act | 2 | Sister Act (1992) |
| Six Moral Tales hexalogy | 6 | The Bakery Girl of Monceau (1962) |
| Skyline | 3 | Skyline (2010) |
| Slap Shot | 3 | Slap Shot (1977) |
| Slaughter | 2 | Slaughter (1972) |
| Sleepaway Camp | 5 | Sleepaway Camp (1983) |
| Sleepy Eyes of Death | 3 | Sleepy Eyes of Death: Sword of Villany (1966) |
| Slugterra | 2 | Slugterra: Ghoul from Beyond (2014) |
| Smokey and the Bandit | 3 | Smokey and the Bandit (1977) |
| Smokin' Aces | 2 | Smokin' Aces (2006) |
| Sniper | 11 | Sniper (1993) |
| Snow | 2 | Snow (2004) |
| Sněženky a machři | 2 | Sněženky a machři (1983) |
| Sometimes They Come Back | 2 | Sometimes They Come Back (1991) |
| Sorority House Massacre | 2 | Sorority House Massacre (1986) |
| South Park | 2 | South Park: Post Covid (2021) |
| South Park The Streaming Wars | 2 | South Park The Streaming Wars (2022) |
| Space Chimps | 2 | Space Chimps (2008) |
| Space Dogs | 3 | Space Dogs (2010) |
| Species | 4 | Species (1995) |
| Speed | 2 | Speed (1994) |
| Spessart | 3 | The Spessart Inn (1958) |
| Spy Kids | 4 | Spy Kids (2001) |
| Stake Land | 2 | Stake Land (2010) |
| Stakeout | 2 | Stakeout (1987) |
| Stand by Me Doraemon | 2 | Stand by Me Doraemon (2014) |
| Stargate | 2 | Stargate: Continuum (2008) |
| Stargirl | 2 | Stargirl (2020) |
| Starship Troopers | 3 | Starship Troopers (1997) |
| Steel Rain | 2 | Steel Rain (2017) |
| Stefanie | 2 | Stefanie (1958) |
| Step Up | 5 | Step Up (2006) |
| Stir of Echoes | 2 | Stir of Echoes (1999) |
| Stolen Identity | 2 | Stolen Identity (2018) |
| Stomp the Yard | 2 | Stomp the Yard (2007) |
| Storm series | 4 | Z Storm (2014) |
| Story of O | 3 | Story of O (1975) |
| Street Kings | 2 | Street Kings (2008) |
| Strike Commando | 2 | Strike Commando (1987) |
| Subspecies | 4 | Subspecies (1991) |
| Super Hero Taisen | 5 | Kamen Rider × Super Sentai: Super Hero Taisen (2012) |
| Super Mother | 2 | Super Mother (2014) |
| Super Troopers | 2 | Super Troopers (2001) |
| Supernasen | 4 | Piratensender Powerplay (1982) |
| Svein and the Rat | 2 | Svein and the Rat (2006) |
| Swamp Thing | 2 | Swamp Thing (1982) |
| Sword Art Online Progressive | 2 | Sword Art Online Progressive: Aria of a Starless Night (2021) |
| Sökarna | 2 | Sökarna (1993) |
| Tainá | 3 | Tainá: An Adventure in the Amazon (2001) |
| Taiwan Trilogy | 3 | A City of Sadness (1989) |
| Take That | 2 | Take That: For the Record (2006) |
| Tales for All | 19 | The Dog Who Stopped the War (1984) |
| Tales from the Hood | 2 | Tales from the Hood (1995) |
| Tales of the Four Seasons tetralogy | 4 | A Tale of Springtime (1990) |
| Talk Dirty to Me | 2 | Talk Dirty to Me (1980) |
| Tall Girl | 2 | Tall Girl (2019) |
| Tammy | 3 | Tammy and the Bachelor (1957) |
| Tanu Weds Manu | 2 | Tanu Weds Manu (2011) |
| Taxi | 5 | Taxi (1998) |
| Tazza | 3 | Tazza: The High Rollers (2006) |
| Ted | 2 | Ted (2012) |
| Teen Wolf | 2 | Teen Wolf (1985) |
| Teenage Apocalypse trilogy | 3 | Totally F&#42;&#42;&#42;ed Up (1993) |
| Terrifier | 4 | All Hallows’ Eve (2013) |
| That's Entertainment! | 3 | That's Entertainment! (1974) |
| The Accidental Detective | 2 | The Accidental Detective (2015) |
| The Adventures of Pinocchio | 2 | The Adventures of Pinocchio (1996) |
| The Adventures of the Wilderness Family | 2 | The Adventures of the Wilderness Family (1975) |
| The Amityville Horror | 5 | The Amityville Horror (1979) |
| The Apple Dumpling Gang | 2 | The Apple Dumpling Gang (1975) |
| The Arrival | 2 | The Arrival (1996) |
| The Art of War | 3 | The Art of War (2000) |
| The Babysitter | 2 | The Babysitter (2017) |
| The Bad News Bears | 3 | The Bad News Bears (1976) |
| The Battle at Lake Changjin | 2 | The Battle at Lake Changjin (2021) |
| The Battle of Chile | 3 | The Battle of Chile: Part 1 (1975) |
| The Beastmaster | 3 | The Beastmaster (1982) |
| The Best Man | 2 | The Best Man (1999) |
| The Best Movie | 3 | The Best Movie (2008) |
| The Black Stallion | 3 | The Black Stallion (1979) |
| The Blob | 3 | The Blob (1958) |
| The Blues | 4 | Feel Like Going Home (2003) |
| The Bodyguard | 2 | The Bodyguard (2004) |
| The Boondock Saints | 2 | The Boondock Saints (1999) |
| The Boy | 2 | The Boy (2016) |
| The Brave Archer | 3 | The Brave Archer (1977) |
| The Brave Little Toaster | 3 | The Brave Little Toaster (1987) |
| The Bride with White Hair | 2 | The Bride with White Hair (1993) |
| The Brotherhood | 6 | The Brotherhood (2000) |
| The Bullet Train | 2 | The Bullet Train (1975) |
| The Butterfly effect | 3 | The Butterfly Effect (2004) |
| The Cell | 2 | The Cell (2000) |
| The Chaos Class | 3 | Hababam Sınıfı (1975) |
| The Charter Tour | 6 | Sällskapsresan (1980) |
| The Cheerleaders | 2 | The Cheerleaders (1973) |
| The Cheetah Girls | 3 | The Cheetah Girls (2003) |
| The Children of Noisy Village | 2 | The Children of Noisy Village (1986) |
| The Christmas Chronicles | 2 | The Christmas Chronicles (2018) |
| The ChubbChubbs! | 2 | The ChubbChubbs! (2002) |
| The Claus Family | 2 | The Claus Family (2020) |
| The Condemned | 2 | The Condemned (2007) |
| The Craft | 2 | The Craft (1996) |
| The Cremaster Cycle pentalogy | 5 | Cremaster 4 (1994) |
| The Crimson Rivers | 2 | The Crimson Rivers (2000) |
| The Crocodiles | 3 | The Crocodiles (2009) |
| The Crow | 4 | The Crow (1994) |
| The Cutting Edge | 4 | The Cutting Edge (1992) |
| The Dark Side of the Heart | 2 | The Dark Side of the Heart (1992) |
| The Dead | 2 | The Dead (2010) |
| The Decalogue | 10 | Decalogue I (1988) |
| The Decline of Western Civilization | 3 | The Decline of Western Civilization (1981) |
| The Dentist | 2 | The Dentist (1996) |
| The Descent | 2 | The Descent (2005) |
| The Devil's Servants | 2 | The Devil's Servants (1970) |
| The Dirty Dozen | 2 | The Dirty Dozen (1967) |
| The Divine Move | 2 | The Divine Move (2014) |
| The Dukes of Hazzard | 2 | The Dukes of Hazzard: Reunion! (1997) |
| The Elusive Avengers | 3 | The Elusive Avengers (1967) |
| The Exterminator | 2 | The Exterminator (1980) |
| The Eye | 3 | The Eye (2002) |
| The Fairly OddParents | 3 | A Fairly Odd Movie: Grow Up, Timmy Turner! (2011) |
| The Fearless Hyena | 2 | The Fearless Hyena (1979) |
| The Fixies | 2 | The Fixies: Top Secret (2017) |
| The Fly | 5 | The Fly (1958) |
| The Food of the Gods | 2 | The Food of the Gods (1976) |
| The Fortress | 2 | The Fortress (2021) |
| The Four | 2 | The Four (2012) |
| The Four Charlots Musketeers | 2 | The Four Charlots Musketeers (1974) |
| The French Connection | 2 | The French Connection (1971) |
| The Frog Kingdom | 2 | The Frog Kingdom (2013) |
| The Gallows | 2 | The Gallows (2015) |
| The Gamers | 2 | The Gamers (2002) |
| The Gate | 2 | The Gate (1987) |
| The Gigolo | 2 | The Gigolo (2015) |
| The Girl Spy | 3 | The Girl Spy: An Incident of the Civil War (1909) |
| The Girl Who Leapt Through Time | 2 | The Girl Who Leapt Through Time (1983) |
| The Gods Must Be Crazy | 4 | The Gods Must Be Crazy (1980) |
| The Golem | 3 | The Golem (1915) |
| The Good Witch | 7 | The Good Witch (2008) |
| The Green Hornet | 2 | The Green Hornet (1940) |
| The Gruffalo | 2 | The Gruffalo (2009) |
| The Grump | 4 | The Grump (2014) |
| The Haunting in Connecticut | 2 | The Haunting in Connecticut (2009) |
| The Hills Have Eyes | 2 | The Hills Have Eyes (1977) |
| The Hire | 2 | The Hire: The Follow (2001) |
| The Hitcher | 2 | The Hitcher (1986) |
| The Human Centipede | 3 | The Human Centipede (2009) |
| The Hunt for Eagle One | 2 | The Hunt for Eagle One (2006) |
| The Ice Road | 2 | The Ice Road (2021) |
| The Iron Ladies | 2 | The Iron Ladies (2000) |
| The Jungle Bunch | 2 | The Jungle Bunch (2017) |
| The Karnstein Trilogy | 3 | The Vampire Lovers (1970) |
| The Kissing Booth | 3 | The Kissing Booth (2018) |
| The Kitten from Lizyukov Street | 2 | The Kitten from Lizyukov Street (1988) |
| The Last Exorcism | 2 | The Last Exorcism (2010) |
| The Last Warrior | 3 | The Last Warrior (2017) |
| The Legend of the Christmas Witch | 2 | The Legend of the Christmas Witch (2018) |
| The Librarian | 3 | The Librarian: Quest for the Spear (2004) |
| The Lone Ranger | 2 | The Lone Ranger (1938) |
| The Lone Rider | 2 | The Lone Rider Fights Back (1941) |
| The Lost Boys | 3 | The Lost Boys (1987) |
| The Lost Treasure of the Knights Templar | 3 | The Lost Treasure of the Knights Templar (2006) |
| The Man from Snowy River | 2 | The Man from Snowy River (1982) |
| The Mangler | 3 | The Mangler (1995) |
| The Marine | 6 | The Marine (2006) |
| The Masked Gang | 2 | The Masked Gang: Iraq (2007) |
| The Messengers | 2 | The Messengers (2007) |
| The Mighty Ducks | 3 | The Mighty Ducks (1992) |
| The Moment After | 2 | The Moment After (1999) |
| The Monkey King | 3 | The Monkey King (2014) |
| The Muppets | 2 | The Muppets (2011) |
| The Musketeers | 2 | The Four Musketeers (1974) |
| The NeverEnding Story | 3 | The NeverEnding Story (1984) |
| The New Adventures of Aladdin | 2 | The New Adventures of Aladdin (2015) |
| The Nut Job | 2 | The Nut Job (2014) |
| The Odd Couple | 2 | The Odd Couple (1968) |
| The Omega Code | 2 | The Omega Code (1999) |
| The One-Armed Swordsman | 3 | The One-Armed Swordsman (1967) |
| The Orphic Trilogy | 3 | The Blood of a Poet (1932) |
| The Pact | 2 | The Pact (2012) |
| The Parent Trap | 4 | The Parent Trap (1961) |
| The Philadelphia Experiment | 2 | The Philadelphia Experiment (1984) |
| The Philosophers | 3 | Socrates (1971) |
| The Platform | 2 | The Platform (2019) |
| The Prince &amp; Me | 4 | The Prince and Me (2004) |
| The Prophecy | 5 | The Prophecy (1995) |
| The Punisher | 2 | The Punisher (2004) |
| The Red Curtain Trilogy | 2 | Strictly Ballroom (1992) |
| The Reef | 2 | The Reef (2010) |
| The Rough Riders | 6 | Arizona Bound (1941) |
| The Sabata Trilogy | 3 | Sabata (1969) |
| The Saint | 8 | The Saint in New York (1938) |
| The Salta Trilogy | 3 | La Ciénaga (2001) |
| The Sandlot | 3 | The Sandlot (1993) |
| The Santa Clause | 2 | The Santa Clause 2 (2002) |
| The Secret Garden | 2 | The Secret Garden (1987) |
| The Secret of NIMH | 2 | The Secret of NIMH (1982) |
| The Seventh Company | 3 | Now Where Did the 7th Company Get to? (1973) |
| The Shamer's Daughter | 2 | The Shamer's Daughter (2015) |
| The Singles Ward | 2 | The Singles Ward (2002) |
| The Sisterhood of the Traveling Pants | 2 | The Sisterhood of the Traveling Pants (2005) |
| The Skulls | 3 | The Skulls (2000) |
| The Slumber Party Massacre | 3 | The Slumber Party Massacre (1982) |
| The Snow Queen | 5 | The Snow Queen (2012) |
| The Spiders | 2 | The Spiders, Part 1: The Golden Lake (1919) |
| The Stepfather | 4 | The Stepfather (1987) |
| The Storage | 2 | The Storage (2011) |
| The Tag-Along | 2 | The Tag-Along (2015) |
| The Thin Man | 6 | The Thin Man (1934) |
| The Three Musketeers | 2 | The Three Musketeers: D'Artagnan (2023) |
| The Time Machine | 2 | The Time Machine (1960) |
| The Toxic Avenger | 4 | The Toxic Avenger (1984) |
| The Trail Blazers | 5 | Blazing Guns (1943) |
| The Trapp Family | 2 | The Trapp Family (1956) |
| The Tulse Luper Suitcases | 3 | The Tulse Luper Suitcases, Part 1: The Moab Story (2003) |
| The Twins Effect | 2 | The Twins Effect (2003) |
| The Twisted Childhood Universe | 4 | Winnie-the-Pooh: Blood and Honey 2 (2024) |
| The Unborn | 2 | The Unborn (1991) |
| The Unnamable | 2 | The Unnamable (1988) |
| The Wandering Earth | 2 | The Wandering Earth (2019) |
| The Watermill Princess | 2 | The Watermill Princess (1994) |
| The Wedding Party | 2 | The Wedding Party (2016) |
| The Weight of Chains | 2 | The Weight of Chains (2010) |
| The Whistler | 8 | The Mark of the Whistler (1944) |
| The Wild Geese | 2 | The Wild Geese (1978) |
| The Witch | 2 | The Witch: Part 1. The Subversion (2018) |
| The Woman in Black | 2 | The Woman in Black (2012) |
| The X-Files | 2 | The X-Files (1998) |
| The Zombie Diaries | 2 | The Zombie Diaries (2006) |
| The gendarme | 6 | The Gendarme of Saint-Tropez (1964) |
| Thermae Romae | 2 | Thermae Romae (2012) |
| Think like a Man | 2 | Think like a Man (2012) |
| Thomas &amp; Friends | 10 | Thomas &amp; Friends: Sodor's Legend of the Lost Treasure (2015) |
| Three Colors trilogy | 3 | Three Colours: Blue (1993) |
| Three Dragons Movies | 4 | Project A (1983) |
| Three Flavours Cornetto trilogy | 3 | Shaun of the Dead (2004) |
| Tiger Cage | 2 | Tiger Cage (1988) |
| Tiny Times | 3 | Tiny Times (2013) |
| To Sir, with Love | 2 | To Sir, with Love (1967) |
| Tokyo Ghoul | 2 | Tokyo Ghoul (2017) |
| Tom-Yum-Goong | 2 | Tom-Yum-Goong (2005) |
| Tomb Raider | 2 | Lara Croft: Tomb Raider (2001) |
| Tooth Fairy | 2 | Tooth Fairy (2010) |
| Tough Guys of the Prairie | 2 | Tough Guys of the Prairie (1970) |
| Tourist Ömer | 2 | Ömer the Tourist (1964) |
| Traditional turkish arts trilogy | 2 | Dot (2008) |
| Trancers | 6 | Trancers (1984) |
| Transmorphers | 2 | Transmorphers (2007) |
| Tremors | 7 | Tremors (1990) |
| Trilogia esistenziale | 3 | L'Avventura (1960) |
| Trilogy about maturation | 3 | The Elementary School (1991) |
| Trilogy of Life | 3 | The Decameron (1971) |
| Trilogy of Terror | 2 | Trilogy of Terror (1975) |
| Troll | 2 | Troll (2022) |
| Troublesome Night | 9 | Troublesome Night (1997) |
| True Grit | 2 | True Grit (1969) |
| True North trilogy | 2 | Tusk (2014) |
| True-Life Adventures | 7 | Seal Island (1948) |
| Tsuribaka nisshi series | 4 | Tsuribaka Nisshi 2 (1989) |
| Tum Bin | 2 | Tum Bin (2001) |
| Turbulence | 3 | Turbulence (1997) |
| Turning Point | 2 | Turning Point (2009) |
| Twigson | 3 | Twigson (2009) |
| Twister | 2 | Twister (1996) |
| Twitches | 2 | Twitches (2005) |
| Two Buddies and a Badger | 2 | Two Buddies and a Badger (2015) |
| Under Siege | 2 | Under Siege (1992) |
| Undercover Brother | 2 | Undercover Brother (2002) |
| Undisputed | 4 | Undisputed (2002) |
| Unfriended | 2 | Unfriended (2014) |
| Universal Soldier | 6 | Universal Soldier (1992) |
| Unna trilogy | 3 | Bang Boom Bang (1999) |
| Urban Legend | 3 | Urban Legend (1998) |
| Uuno Turhapuro | 7 | Uuno Turhapuro (1973) |
| V/H/S | 9 | V/H/S (2012) |
| Vabank | 2 | Vabank (1981) |
| Vacancy | 2 | Vacancy (2007) |
| Vacation Friends | 2 | Vacation Friends (2021) |
| Valley of the Wolves | 2 | Valley of the Wolves: Palestine (2011) |
| Vampire Sisters | 3 | Vampire Sisters (2012) |
| Vares | 3 | Vares: Private Eye (2004) |
| Varg Veum | 7 | Bitter Flowers (2007) |
| Vaxxed | 2 | Vaxxed (2016) |
| Veronica | 2 | Veronica (1973) |
| Vi hade i alla fall tur med vädret | 2 | Vi hade i alla fall tur med vädret (1980) |
| Vietnam Trilogy | 2 | The Story of Woo Viet (1981) |
| Violent Night | 2 | Violent Night (2022) |
| Viy | 2 | Viy (2014) |
| Vizontele | 2 | Vizontele (2001) |
| Waiting... | 2 | Waiting... (2005) |
| Walking Tall | 3 | Walking Tall (1973) |
| Wall Street | 2 | Wall Street (1987) |
| Wallander | 2 | The Dogs of Riga (1995) |
| WarGames | 2 | WarGames (1983) |
| Warriors of Virtue | 2 | Warriors of Virtue (1997) |
| Waxwork | 2 | Waxwork (1988) |
| Wayne's World | 2 | Wayne's World (1992) |
| Weekend at Bernie's | 2 | Weekend at Bernie's (1989) |
| Welcome to the Blumhouse | 8 | The Lie (2018) |
| Wendy | 2 | Wendy (2017) |
| Wet Dreams | 2 | Wet Dreams (2002) |
| When Mom Is Away | 2 | When Mom Is Away (2019) |
| When a Stranger Calls | 3 | When a Stranger Calls (1979) |
| Whispering Corridors | 5 | Whispering Corridors (1998) |
| White Fang | 2 | White Fang (1991) |
| Why Did I Get Married? | 2 | Why Did I Get Married? (2007) |
| Wicked | 2 | Wicked (2024) |
| Wild Chicks | 3 | Wild Chicks (2006) |
| Wild Things | 2 | Wild Things: Diamonds in the Rough (2005) |
| Wile E. Coyote and the Road Runner | 6 | Fast and Furry-ous (1949) |
| Winky's Horse | 2 | Winky's Horse (2005) |
| Winx Club | 3 | Winx Club: The Secret of the Lost Kingdom (2007) |
| Witchcraft | 13 | Witchcraft (1988) |
| Without a Paddle | 2 | Without a Paddle (2004) |
| Wolf Creek | 2 | Wolf Creek (2005) |
| Wolf Warrior | 2 | Wolf Warrior (2015) |
| WolfCop | 2 | WolfCop (2014) |
| Woody Woodpecker | 2 | Woody Woodpecker (2017) |
| Worricker Trilogy | 3 | Page Eight (2011) |
| Wrong Turn | 7 | Wrong Turn (2003) |
| Xavier trilogy | 3 | L'Auberge espagnole (2002) |
| Xtro | 3 | Xtro (1983) |
| Xuxa e os Duendes | 2 | Xuxa e os Duendes (2001) |
| YRF Spy Universe | 5 | Ek Tha Tiger (2012) |
| Yamla Pagla Deewana | 3 | Yamla Pagla Deewana (2011) |
| Yi Sun-sin trilogy | 3 | The Admiral: Roaring Currents (2014) |
| You Must Be Joking! | 2 | You Must Be Joking! (1986) |
| Young Guns | 2 | Young Guns (1988) |
| Young Lady Chatterley | 2 | Young Lady Chatterley (1977) |
| Young Thugs | 2 | Young Thugs: Innocent Blood (1997) |
| Your Christmas or Mine? | 2 | Your Christmas or Mine? (2022) |
| Yu-Gi-Oh! | 2 | Yu-Gi-Oh! (1999) |
| Yusuf Trilogy | 3 | Egg (2007) |
| Zapped! | 2 | Zapped! (1982) |
| Zeitgeist | 3 | Zeitgeist: The Movie (2007) |
| Zenon | 3 | Zenon: Girl of the 21st Century (1999) |
| Zero Woman | 2 | Zero Woman: Red Handcuffs (1974) |
| Zombi | 4 | Zombi 2 (1979) |
| Zombie Massacre | 2 | Zombie Massacre (2013) |
| Zombie Night | 2 | Zombie Night (2003) |
| Zombies | 4 | Zombies (2018) |
| Zoolander | 2 | Zoolander (2001) |
| the Duncan trilogy | 3 | Duncan Smoking (1891) |
| Åsa-Nisse | 6 | Åsa-Nisse (1949) |
