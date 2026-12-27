'use strict';
// Site IDs distinguish editions with identical names. Each list is in release order.
// Search pages omit some chapters and may replace the cached score and artwork.
const filmFamilies=[],familyById=new Map();
function filmFamily(name,aliases,entries){
 const family={name,aliases:aliases.map(words),ids:entries.map(e=>String(e[0]))};
 filmFamilies.push(family);
 for(const [number,title,year,rating,art,summary,siteSlug,codes,size="236-346"] of entries){
  const id=String(number);
  const slug=siteSlug||words(title.replace(/'/g,'')).replace(/ /g,'-');
  if(!films[id])films[id]={id,name:title,kind:'film',year:String(year),rating,remote:true,
   path:'/post/film/'+id+'/'+slug+'/',image:art?site+'/img/'+size+'/'+art+'.jpg.webp':undefined,category:'Movie'};
  films[id].rating ||= rating;
  if(codes?.length)films[id].genres ||= codes;
  if(summary)films[id].desc ||= summary;
  familyById.set(id,family)
 }
}
filmFamily('Rocky',['Rocky','راکی'],[
 [16067,'Rocky',1976,8.1,'092eca0ba9d44534abdbe0824dddc882','A Philadelphia boxer gets one shot at the heavyweight champion. For Rocky, the real test is whether he can go the distance.'],
 [27997,'Rocky II',1979,7.3,'238b82ea9cf6c6b55abd2a2fff6d7892','Rocky tries to build a life outside the ring while Apollo Creed pushes for a rematch.'],
 [27996,'Rocky III',1982,6.9,'ab98760b0de82b2c9b38cb00f4f65cf3','A hungry challenger shakes Rocky’s confidence. To get it back, he turns to his former rival.'],
 [27999,'Rocky IV',1985,6.9,'a5ef64c40d8b4be29fd234e47f7803be','A devastating exhibition fight takes Rocky to the Soviet Union to face Ivan Drago.'],
 [27995,'Rocky V',1990,5.4,'d0cedf2078c3cf7c00e85db8b1b8e9c8','Back in Philadelphia, Rocky takes a young fighter under his wing while his son struggles to get his attention.'],
 [27998,'Rocky Balboa',2006,7.1,'3399485b7cd2156563505fb741a484b6','Years after retiring, Rocky steps back into training for an exhibition against the reigning champion.']
]);
filmFamily('The Dark Knight',['Batman','Dark Knight','The Dark Knight','بتمن'],[
 [14770,'Batman Begins',2005,8.2,'83d5f90f8854ed9ed8ac09b9025ca22e','Bruce Wayne returns to Gotham to confront the people who control the city through fear.'],
 [19848,'The Dark Knight',2008,9.1,'14d66acc432a10701debf508b76eee94','Batman finds an ally in Gotham’s new district attorney just as the Joker puts the city to the test.'],
 [18701,'The Dark Knight Rises',2012,8.4,'4dc6dd1e9dfc5396be30c93a88cbc841','Eight years after Batman disappeared, Bane forces Bruce Wayne to return to a city under siege.']
]);
filmFamily('The Godfather',['Godfather','The Godfather'],[
 [8759,'The Godfather',1972,9.2],[8922,'The Godfather Part II',1974,9],[21728,'The Godfather Part III',1990,7.5,'5a0fdce938dcc85f5f5309f26d414663']
]);
filmFamily('The Lord of the Rings',['The Lord of the Rings','Lord of the Rings','LOTR'],[
 [15068,'The Lord of the Rings: The Fellowship of the Ring',2001,8.9],
 [15170,'The Lord of the Rings: The Two Towers',2002,8.8,'1e6d55656ea29183e7585d1f86a287b8'],
 [15231,'The Lord of the Rings: The Return of the King',2003,9]
]);
filmFamily('John Wick',['John Wick'],[
 [19931,'John Wick',2014,7.5,'8c1374de1ff0e57447981ce11d3198dc'],
 [33343,'John Wick: Chapter 2',2017,7.4,'8b8ce103bb10b42d2041aa14589ba66f'],
 [2475869,'John Wick: Chapter 3 - Parabellum',2019,7.4,'c7206796ff1fdee7d38d98c15c677f5c'],
 [5690385,'John Wick: Chapter 4',2023,7.6,'e2e0a555d12ecb4804fc1ed149ca203d']
]);
filmFamily('The Matrix',['The Matrix','Matrix'],[
 [21236,'The Matrix',1999,8.7,'c449d44a502cd487c2601af2fbdda183'],
 [21239,'The Matrix Reloaded',2003,7.2,'e85a3f94771d8b05c969583fba82aa49'],
 [25266,'The Matrix Revolutions',2003,6.8,'42285bc30a1a70404b8cb7b0bb5eee6a'],
 [5687249,'The Matrix Resurrections',2021,5.6,'8c3e1d6303bb6c51ebbc30677e5472d8']
]);
filmFamily('Toy Story',['Toy Story'],[
 [25488,'Toy Story',1995,8.3,'8362101d7bc05838ff50918cb78c065d'],
 [25491,'Toy Story 2',1999,7.9,'10dada790c4aed63565d3eef3303a046'],
 [25492,'Toy Story 3',2010,8.3,'741466391ef6e964be1cc1d147b1ed8f'],
 [1832104,'Toy Story 4',2019,7.6,'66fa10c98d10ceb3337503aae3394d18'],
 [5737353,'Toy Story 5',2026,7.3,'e3155c7fbf1a30cbdda59f50101dfc8f']
]);
filmFamily('Harry Potter',['Harry Potter','هری پاتر'],[
 [13681,"Harry Potter and the Sorcerer's Stone",2001,7.7,'b23fd9ecc27cbb979acbc56057e6b491'],
 [14731,'Harry Potter and the Chamber of Secrets',2002,7.5,'d4ac70fcd30271fd92965fb05fd4a843'],
 [22382,'Harry Potter and the Prisoner of Azkaban',2004,8,'2a84fab6dc483996b6b3b1ff813c51d4'],
 [22386,'Harry Potter and the Goblet of Fire',2005,7.7,'6426aeb6e6324aca3070a045de81a604'],
 [22540,'Harry Potter and the Order of the Phoenix',2007,7.5,'48cb201801a93b85acd0dd3b674ead8a'],
 [22543,'Harry Potter and the Half-Blood Prince',2009,7.6,'f429f3dd9152c670146f0457e30defa6'],
 [22333,'Harry Potter and the Deathly Hallows: Part 1',2010,7.7,'932f5e45eec4f21bf61e191fb98d4f68'],
 [22336,'Harry Potter and the Deathly Hallows: Part 2',2011,8.1,'8ae8ca6ccc07d25f0af68e98372d0b76']
]);

filmFamily('Terminator',['Terminator','The Terminator','ترمیناتور','نابودگر'],[
 [23988,'The Terminator',1984,8.1,'03f538e06214a98218813949cf046a04'],
 [23989,'Terminator 2: Judgment Day',1991,8.6,'terminator-2-judgment-day'],
 [9970,'Terminator 3: Rise of the Machines',2003,6.3,'be297a6c0ee520cbc8ae542a21d71183'],
 [24876,'Terminator Salvation',2009,6.5,'2b6dbc847b26ece046728de9c55a7272'],
 [25176,'Terminator Genisys',2015,6.3,'10ad15aa6fd3895c97094fd58e4e7eb0'],
 [4231697,'Terminator: Dark Fate',2019,6.2,'d978ab3b68c91081bee78a571a3eb55b']
]);
filmFamily('Home Alone',['Home Alone','تنها در خانه'],[
 [22873,'Home Alone',1990,7.8,'0e77de703af05927fd46c0f191eb4f82'],
 [22923,'Home Alone 2: Lost in New York',1992,6.9,'bb0bcb8780218b10588de913bc2dfc58'],
 [22980,'Home Alone 3',1997,4.6,'f8282ef82c478654bd8e7d3806dcb230'],
 [43392,'Home Alone 4',2002,2.6,'bcc9962204f64c876a7f345294560021',null,'the-wonderful-world-of-disney-home-alone-4'],
 [25133,'Home Alone: The Holiday Heist',2012,3.5,'4c11e081d95f81d0c465d342339c38a2'],
 [5689154,'Home Sweet Home Alone',2021,3.6,'aec7945ba1ad1f922068280940569d5e']
]);
filmFamily('Back to the Future',['Back to the Future','بازگشت به آینده'],[
 [15329,'Back to the Future',1985,8.5,'28f98bc51c5b25355adc5d7d2d3b59d9'],
 [15521,'Back to the Future Part II',1989,7.8,'57abf5171bd96cf5a8ba363813bc32d5'],
 [16103,'Back to the Future Part III',1990,7.5,'4e76da2b0c5835e8c3920f21470eb058']
]);
filmFamily('Die Hard',['Die Hard','جان سخت'],[
 [27218,'Die Hard',1988,8.2,'eeef69d9e27f7cabc427c5ee4bff8626'],
 [37508,'Die Hard 2',1990,7.2,'e48a81dca89a42b1f96015ea8dcc1a85'],
 [29109,'Die Hard with a Vengeance',1995,7.6,'2f15a6b301834091959a31a0f599cc57'],
 [31966,'Live Free or Die Hard',2007,7.1,'79c985950ee9518286adc5000c9fe46f'],
 [20626,'A Good Day to Die Hard',2013,5.2,'3cc5ddeca40a496a7ed95590980bcfa0']
]);
filmFamily('Indiana Jones',['Indiana Jones','ایندیانا جونز'],[
 [21482,'Indiana Jones and the Raiders of the Lost Ark',1981,8.4,'982b839d5af86bb8b9179e27b52290a8'],
 [27188,'Indiana Jones and the Temple of Doom',1984,7.5,'ea8a040ba7566e64c60435d1e6fad3b2'],
 [27190,'Indiana Jones and the Last Crusade',1989,8.2,'8508c7dca7bc32bd7c6f8311db15683f'],
 [27191,'Indiana Jones and the Kingdom of the Crystal Skull',2008,6.2,'acadeee7338ae78296b63f69e096b5a1'],
 [5689399,'Indiana Jones and the Dial of Destiny',2023,6.5,'db39648bf86eecd2d882d806de30ab23']
]);
filmFamily('Shrek',['Shrek','شرک'],[
 [25509,'Shrek',2001,7.9,'5a859f259c3a848d9733b4eee67d842c'],
 [25510,'Shrek 2',2004,7.4,'7a0931eed057f6c2264c8f4a018a726e'],
 [25514,'Shrek the Third',2007,6.1,'0ef35024c85ba943a0a070b535be3bdf'],
 [25515,'Shrek Forever After',2010,6.4,'5b9d3d7dc6c33d7a12de2d020e209c9f']
]);
filmFamily('Jurassic Park',['Jurassic','Jurassic Park','پارک ژوراسیک'],[
 [22173,'Jurassic Park',1993,8.2,'b885dc689699516c4b38ab0b75d14d5f'],
 [22670,'The Lost World: Jurassic Park',1997,6.6,'97f57589b1cd20e205e4241775c8f88d'],
 [22995,'Jurassic Park III',2001,6,'6b9958bce6e5edd18aa8001280756572'],
 [24579,'Jurassic World',2015,6.9,'d18381590862b5784adee6520a956819'],
 [1309446,'Jurassic World: Fallen Kingdom',2018,6.2,'c99e58216da5b72aaacfa193bc1da439'],
 [5689327,'Jurassic World Dominion',2022,5.6,'50ed1f9714eba1ece3876f603a1d4c22'],
 [5732234,'Jurassic World: Rebirth',2025,5.8,'28e58644c2e7619bd6be04656b0b081a']
]);
filmFamily('Lethal Weapon',['Lethal Weapon','اسلحه مرگبار'],[
 [17272,'Lethal Weapon',1987,7.6,'cb63f19682acce83c9a8807b84e5fc32'],
 [28626,'Lethal Weapon 2',1989,7.3,'3c6edf61d24ade606db23b601bed4b31'],
 [28627,'Lethal Weapon 3',1992,6.7,'7ccb8173ec1c7e90e7a85e9ec24343a1'],
 [28628,'Lethal Weapon 4',1998,6.6,'ba006e5130d18065199d2cc465a2b4ef']
]);

for(const [name,aliases,items] of moreFilmFamilies){
 filmFamily(name,[name,...aliases],items.map(([id,title,year,rating,art,slug,codes,size])=>[id,title,year,rating,art,null,slug,codes,size]))
}
const mixedFamilies=mixedReleases.map(([name,aliases,entries])=>{
 const family={name,mixed:true,aliases:aliases.map(words),ids:entries.map(e=>String(e[0]))};
 for(const [number,kind,title,year,rating,slug,genres,art] of entries){
  const id=String(number);
  films[id]={id,kind,name:title,year:String(year),rating,genres,remote:true,category:kind==='series'?'Series':'Movie',
   path:'/post/'+kind+'/'+id+'/'+slug+'/',image:site+'/img/236-346/'+art+'.jpg.webp'};
  familyById.set(id,family)
 }
 return family
});
// A combined collection shares the original film IDs, so saved items and
// progress work from either the full timeline or a particular series.
const combinedById=new Map(),combinedByKey=new Map();
function combineFamilies(key,name,aliases,cover,series){
 const ids=[],labels=new Map();
 for(const [first,label] of series){
  for(const id of familyById.get(String(first)).ids){
   ids.push(id);labels.set(id,label)
  }
 }
 ids.sort((a,b)=>Number(films[a].year)-Number(films[b].year));
 const family={key,name,ids,cover:String(cover),labels,aliases:[name,...aliases].map(words)};
 combinedByKey.set(key,family);
 for(const id of ids)combinedById.set(id,family);
 // The native details view uses the first matching collection.
 filmFamilies.unshift(family)
}
combineFamilies('spider-man','Spider-Man',['Spider','مرد عنکبوتی','اسپایدرمن'],5690522,[
 [9162,'Tobey Maguire'],[10734,'Andrew Garfield'],[33337,'Tom Holland'],[1493748,'Spider-Verse']
]);
function mainFamily(id){return combinedById.get(id)||familyById.get(id)}
function detailFamily(id){
 const selected=page===3&&filters[filter]==='Collections'?familyById.get(result[x]):null;
 return combinedById.has(id)&&selected?.ids.includes(id)?selected:collectionFor(id)
}

// The offline index contains title/year hints, never playable IDs. A TV learns
// availability from the provider pages it already loads, without a bulk crawl.
const indexedRelease=new Map(),indexedNames=new Map(),indexedPrefixes=new Map(),liveCards=new Map();
function hintName(text){return norm(words(text).replace(/^(the|an|a) /,''))}
function addHint(map,key,hint){
 if(!map.has(key))map.set(key,hint);
 else if(map.get(key)!==hint)map.set(key,null)
}
const extendable=new Map();
function registerHints(name,parts,key,base){
 const group={key,name,parts,base,slots:new Map()};
 const title=hintName(name);
 addHint(indexedNames,title,group);
 for(let n=5;n<title.length;n++)addHint(indexedPrefixes,title.slice(0,n),group);
 parts.forEach(([text,year],pos)=>{
  const key=hintName(text);
  const hit={group,pos};
  if(parts[pos][2])extendable.set(parts[pos][2],hit);
  else addHint(indexedRelease,year+'|'+key,hit);
  addHint(indexedNames,key,group)
 })
}
if(typeof collectionIndex!=='undefined')collectionIndex.forEach(([name,parts],i)=>registerHints(name,parts,'series-'+i));
// A bundle may include only some of the releases. Keep its known IDs
// authoritative and look up the other films by exact title and year.
function extendSeries(first,sequence){
 const base=familyById.get(String(first));
 const parts=sequence.map(v=>Array.isArray(v)?v:[films[v].name,films[v].year,String(v)]);
 registerHints(base.name,parts,base.ids[0],base)
}
extendSeries(24408,[24408,['Evil Dead II',1987],24410,['Evil Dead',2013],['Evil Dead Rise',2023],5741488]);
extendSeries(14716,[14716,['Damien: Omen II',1978],['Omen III: The Final Conflict',1981],46815,28687,5725115]);
extendSeries(15084,[15084,['Split',2016],1309791]);
extendSeries(1309847,[1309847,['To All the Boys: P.S. I Still Love You',2020],5680041]);
extendSeries(1300222,[1300222,['Godzilla: City on the Edge of Battle',2018],2456679]);
extendSeries(30571,[30571,20829,['Wolfwalkers',2020]]);
extendSeries(30665,[30665,25694,['2046',2004]]);
extendSeries(4493503,[4493503,5701867,['Checkered Ninja 3',2025]]);
extendSeries(53906,[['Gintama: The Movie',2010],53906,5685098]);
function identifyRelease(f){
 if(extendable.has(f?.id))return extendable.get(f.id);
 if(!f||f.kind!=='film'||!f.year||!/^\d+$/.test(f.id)||!f.path?.startsWith('/post/film/'+f.id+'/')||familyById.has(f.id))return;
 return indexedRelease.get(f.year+'|'+hintName(f.name))
}
function trackRelease(f){
 const hit=identifyRelease(f);
 if(!hit)return;
 const {slots}=hit.group;
 if(!slots.has(hit.pos))slots.set(hit.pos,new Set());
 slots.get(hit.pos).add(f.id)
}
function knownParts(group,extra=[]){
 const slots=group.parts.map(([,year,id])=>id?new Map([[id,films[id]]]):new Map());
 for(const [pos,ids] of group.slots)for(const id of ids){
  const f=films[id],hit=identifyRelease(f);
  if(hit?.group===group&&hit.pos===pos)slots[pos].set(id,f)
 }
 for(const f of extra){
  const hit=identifyRelease(f);
  if(hit?.group===group&&(!films[f.id]||identifyRelease(films[f.id])===hit))slots[hit.pos].set(f.id,f)
 }
 return slots.map(s=>s.size===1?s.values().next().value:null)
}
function hintQuery(term){
 const key=hintName(term);
 if(key.length<3||/^\d+$/.test(key))return;
 const group=indexedNames.has(key)?indexedNames.get(key):indexedPrefixes.get(key);
 if(!group)return;
 const title=key===hintName(group.name)?null:group.parts.find(([name])=>hintName(name)===key);
 const query=title?.[0]||group.name;
 const parts=knownParts(group).filter(Boolean);
 return {hint:group,query,ids:parts.filter(f=>!title||hintName(f.name)===key).map(f=>f.id)}
}
function availableGroup(group){
 const ids=knownParts(group).filter(Boolean).map(f=>f.id);
 if(ids.length>=2)return {name:group.name,ids}
}
function collectionGrid(){
 // Take a snapshot only when opening the grid, so arrivals cannot move focus.
 const groups=new Set(),numbered=new Map(),year=new Date().getFullYear();
 for(const f of Object.values(films)){
  const hit=identifyRelease(f);
  if(hit){trackRelease(f);groups.add(hit.group);continue}
  if(f.kind!=='film'||!f.year||Number(f.year)>year||familyById.has(f.id)||!f.path?.startsWith('/post/film/'+f.id+'/'))continue;
  const key=sequelKey(numberedFilm(f).root);
  if(!numbered.has(key))numbered.set(key,[]);
  numbered.get(key).push(f)
 }
 liveCards.clear();
 for(const group of groups){
  const family=availableGroup(group);
  if(family&&!group.base)liveCards.set(group.key,family)
 }
 for(const [key,items] of numbered){
  if(key.length<3||items.length<2)continue;
  const family=numberedGroup(key,items);
  if(family)liveCards.set('numbered-'+family.ids[0],family)
 }
 if(!liveCards.size)return collectionPosters;
 const cards=[...filmFamilies,...mixedFamilies,...lookupCollections,...Array.from(liveCards,([key,f])=>({key,name:f.name}))];
 return cards.sort((a,b)=>sortName(a).localeCompare(sortName(b),'en')).map(f=>f.key||f.ids[0])
}
// Start with the common name, then fill nearby gaps with at most three
// individual searches. Stop on exit, a login prompt or a network failure.
async function findIndexedFilms(id,hit,previous,stillOpen){
 const {group,pos}=hit;
 let slots=knownParts(group);
 if(slots.every(Boolean))return;
 const search=async term=>(await fetchCatalog('/search/?s='+encodeURIComponent(term.toLowerCase()),true)).items;
 const candidates=(await search(group.name)).slice();
 if(!stillOpen())return;
 slots=knownParts(group,candidates);
 const near=group.parts.map((_,i)=>i).sort((a,b)=>Math.abs(a-pos)-Math.abs(b-pos));
 const tried=new Set([group.name.toLowerCase()]);
 for(const i of near){
  const term=group.parts[i][0].toLowerCase();
  if(slots[i]||tried.has(term))continue;
  if(tried.size>=4||!stillOpen()||document.hidden)break;
  tried.add(term);
  try{candidates.push(...await search(term))}catch(_){break}
  slots=knownParts(group,candidates)
 }
 if(!stillOpen()||slots[pos]?.id!==id)return;
 adopt(slots.filter(f=>f&&!films[f.id]));
 const next=availableGroup(group);
 if(next&&next.ids.includes(id)&&next.ids.length>(previous?.ids.length||0)&&!document.activeElement?.classList.contains('chapter'))details(id,mx,true)
}

// Some collections have known releases but no verified provider IDs in the
// bundle. Keep their browse keys separate from playable, saveable film IDs.
const lookupCollections=[{
 key:'zorro',name:'Zorro',aliases:['zor','zoro','zorr','zorro','زورو'],
 parts:[
  {title:'The Mask of Zorro',year:'1998',aliases:['نقاب زورو','ماسک زورو']},
  {title:'The Legend of Zorro',year:'2005',aliases:['افسانه زورو']}
 ]
}];
function releaseKey(text){return norm(text).replace(/^the/,'').replace(/zoro$/,'zorro')}
function releaseIndex(group,f){
 if(f?.kind!=='film'||!/^\d+$/.test(f.id)||!f.path?.startsWith('/post/film/'+f.id+'/')||familyById.has(f.id))return -1;
 return group.parts.findIndex(p=>{
  if(String(f.year)!==p.year)return false;
  const keys=[p.title,...p.aliases].map(releaseKey);
  return [f.name,...(f.aliases||[]),f.path.split('/')[4]].some(name=>keys.includes(releaseKey(name)))
 })
}
function matchedReleases(group,extra=[]){
 const slots=group.parts.map(()=>new Map());
 for(const f of [...Object.values(films),...extra]){
  if(films[f.id]&&films[f.id].kind!=='film')continue;
  const index=releaseIndex(group,f);
  if(index>=0)slots[index].set(f.id,f)
 }
 // Don't choose between duplicate editions without an unambiguous ID.
 return slots.map(slot=>slot.size===1?slot.values().next().value:null)
}
function lookupCollectionTerm(term){
 const key=norm(term);
 for(const group of lookupCollections){
  const part=group.parts.findIndex((p,i)=>
   group.aliases.some(a=>key===a+(i+1)||key===a+p.year)||
   [p.title,...p.aliases].some(name=>releaseKey(name)===releaseKey(term)));
  if(part<0&&!group.aliases.includes(key))continue;
  const slots=matchedReleases(group);
  const hits=part<0?slots:[slots[part]];
  return {group,query:group.key,ids:hits.filter(Boolean).map(f=>f.id)}
 }
}
// Reuse the search cache. Try full titles only for missing chapters. Only
// adopt exact film matches, and never replace the panel after the viewer left.
async function resolveCollection(group,current,broad=false){
 let slots=matchedReleases(group);
 if(!tvPlatform.connected()||slots.every(Boolean))return slots;
 const search=async term=>(await fetchCatalog('/search/?s='+encodeURIComponent(term.toLowerCase()),true)).items;
 const candidates=[];
 if(!broad){
  candidates.push(...await search(group.key));
  if(!current())return [];
  slots=matchedReleases(group,candidates)
 }
 const extra=await Promise.all(group.parts.map(async(p,i)=>{
  if(slots[i])return [];
  try{return await search(p.title)}catch(_){return []}
 }));
 if(!current())return [];
 slots=matchedReleases(group,candidates.concat(...extra));
 adopt(slots.filter(f=>f&&!films[f.id]));
 return slots
}
async function openLookupCollection(group,play=false,retry=false){
 if(retry){
  for(const term of [group.key,...group.parts.map(p=>p.title)]){
   searchCache.delete('/search/?s='+encodeURIComponent(term.toLowerCase()))
  }
 }
 box('collectionLookup',group.name,'Checking the movie site…',button('back','Cancel'));
 const panel=overlay.firstElementChild;
 const current=()=>modal==='collectionLookup'&&overlay.firstElementChild===panel;
 let slots=matchedReleases(group),message='';
 try{slots=await resolveCollection(group,current)}
 catch(e){message=e.message.startsWith('Sign in')?'Sign in from your profile to check this collection.':'Could not reach the movie site.'}
 if(!current())return;
 const first=slots.find(Boolean);
 if(!first){
  box('collectionLookup',group.name,message||'No matching films found. Check your connection and sign-in.',button('retryCollection:'+group.key,'Try again')+button('back','Back'));
  return
 }
 if(!slots.every(Boolean))notify('Only one matching film found');
 if(play)return action('play:'+first.id);
 details(first.id,0,true)
}

// Use the first release as the entry point even when a later film supplies the cover.
const sortName=f=>f.name.replace(/^(?:The|A|An) /,'');
const collectionPosters=filmFamilies.concat(mixedFamilies,lookupCollections).sort((a,b)=>sortName(a).localeCompare(sortName(b),'en')).map(f=>f.key||f.ids[0]);

// Keep the site's word boundaries for lookup, even when the viewer skips Space.
const familyKeys=filmFamilies.concat(mixedFamilies).flatMap(family=>family.aliases.map(alias=>({alias,key:norm(alias),ids:family.ids})));
familyKeys.unshift({alias:'jurassic world',key:'jurassicworld',ids:familyById.get('24579').ids.slice(3)});
// Advertise only distinctive prefixes. Each alias can use the site's full title
// for lookup while keeping the viewer's text and the selected film unchanged.
const quickFamilies=[
 ['tsubasa',{'captaintsubasa':8,'tsubasa':3,'subasa':4,'captainsubasa':8,'kyaputentsubasa':8,'فوتبالیستها':6,'سوباسا':4,'تسوباسا':4}],
 ['digimon',{'digimon':4,'dejimon':5,'دیجیمون':4,'digitalmonsters':9}],
 ['paranormal entity',{'paranormalentity':11}],
 ['paranormal activity',{'paranormalactivity':5,'paranormalactivities':5,'paranormal':5,'فعالیتفراطبیعی':6,'فعالیتهایفراطبیعی':7}],
 ['spider-man',{'spiderman':3,'spider':6,'مردعنکبوتی':5,'اسپایدرمن':6}],
 ['spider-verse',{'spiderverse':7,'spidermananimated':11,'animatedspiderman':11,'milesmorales':5}],
 ['the amazing spider-man',{'amazingspiderman':5,'theamazingspiderman':8,'tasm':4}],
 ['doctor strange',{'drstrange':3,'doctorstrange':7}],
 ['resident evil',{'re':2,'resevil':4,'residentevil':3,'biohazard':5}],
 ['resident evil',{'reanimated':3,'recgi':3,'residentevilanimated':13,'residentevilanimation':13,'residentevilcgi':13,'animatedresidentevil':9}],
 ['teenage mutant ninja turtles',{'tmnt':3,'turtle':4,'turtleninja':7,'turtlesninja':8,'ninjaturtle':4,'ninjaturtles':10,'turtles':7,'teenagemutantninjaturtles':5,'mutantninjaturtles':7}]
];
for(const [query,prefixes] of quickFamilies){
 for(const entry of familyKeys)if(Object.prototype.hasOwnProperty.call(prefixes,entry.key)){
  entry.query=query;entry.minimum=prefixes[entry.key]
 }
}
// The original and remake use digits and words for the same title.
// Keep the original in release order and the modern trilogy's part numbers intact.
const oceanFamily=familyById.get('20236');
oceanFamily.cover='20236';
oceanFamily.labels=new Map([['35601','Original'],['20236','Remake'],['1309461','Spin-off']]);
for(const entry of familyKeys)if(entry.ids===oceanFamily.ids){
 entry.query="ocean's";entry.minimum=4;entry.numbers=[1,2,3,4,0]
}
for(const root of ['ocean','oceans','occean','occeans']){
 for(const [suffix,id] of [['',''],['eleven',''],['11',''],['8','1309461'],['eight','1309461'],['12','20239'],['twelve','20239'],['13','20242'],['thirteen','20242']]){
  const key=root+suffix;
  if(familyKeys.some(e=>e.key===key))continue;
  const entry={key,alias:key,query:"ocean's",ids:id?[id]:oceanFamily.ids};
  if(!id){entry.minimum=5;entry.numbers=[1,2,3,4,0]}
  familyKeys.push(entry)
 }
}
// The six tri. films are a subseries inside the full Digimon timeline.
const triIDs=['1313338','56635','1314451','5645500','5645501','5645502'];
familyKeys.push({alias:'digimon adventure',key:'digimonadventure',query:'digimon',
 ids:['1309975','5633409','42194','5662884',...triIDs,'5654921','5673311']});
for(const alias of ['digimon tri','digimon adventure tri']){
 familyKeys.push({alias,key:norm(alias),query:'digimon',ids:triIDs})
}
// Actor aliases are local shortcuts. Send the movie title to the site.
for(const entry of familyKeys)if(!entry.query&&combinedById.has(entry.ids[0]))entry.query=combinedById.get(entry.ids[0]).key;
// Expand distinctive prefixes for every indexed collection. Preserve manually
// tuned shortcuts and allow initial articles to be dropped when typing.
for(const family of filmFamilies){
 const name=words(family.name),short=name.replace(/^(the|an|a) /,'');
 const entry=familyKeys.find(e=>e.ids===family.ids&&e.key===norm(name));
 if(!entry)continue;
 entry.minimum??=5;entry.query??=name;
 if(short!==name&&!familyKeys.some(e=>e.key===norm(short))){
  familyKeys.push({...entry,key:norm(short),alias:short})
 }
}
// Tokyo Night follows the US sequel in 2010. Keep the numbered films intact.
for(const entry of familyKeys)if(entry.ids===familyById.get('33488').ids)entry.numbers=[0,1,3,4,5,6,7];
// Star Wars episode numbers follow story order. Its strip still follows release order.
for(const entry of familyKeys)if(entry.ids===familyById.get('21358').ids)entry.numbers=[3,4,5,0,1,2,6,7,8];
function familyQuery(term){
 const match=lookupCollectionTerm(term)||lookupFamily(term,familyKeys,filmFamilies,films,familyById.get('23988').ids);
 if(!match)return hintQuery(term);
 const group=extendable.get(match.ids[0])?.group;
 if(group&&match.ids===group.base.ids)return {...match,ids:availableGroup(group).ids};
 if(group&&match.key&&match.ids.length===1){
  const suffix=norm(term).slice(match.key.length).match(/^([1-9]\d?)$/);
  if(suffix){
   const i=Number(suffix[1])-1,part=group.parts[i],slot=knownParts(group)[i];
   if(part)return {...match,ids:slot?[slot.id]:[],query:part[0]}
  }
 }
 return match
}
function familyHits(term){return familyQuery(term)?.ids||[]}
// Group other numbered films only when the loaded catalog has an unambiguous
// original and distinct, chronologically consistent sequels.
function numberedFilm(f){
 const match=f.name.match(/^(.+?)\s+(?:(?:part|chapter)\s+)?(II|III|IV|V|VI|VII|VIII|IX|X|[2-9]|10)(?:\s*[:–-].*)?$/i);
 if(!match)return {root:f.name,n:1};
 const n=Number(match[2])||['','','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(match[2].toUpperCase());
 return {root:match[1].replace(/:$/,''),n}
}
function collectionFor(id,extra=[]){
 if(extendable.has(id))return availableGroup(extendable.get(id).group);
 if(familyById.has(id))return mainFamily(id);
 const film=films[id];
 if(film.kind!=='film'||!film.year)return;
 const group=lookupCollections.find(g=>releaseIndex(g,film)>=0);
 if(group){
  const slots=matchedReleases(group,extra);
  if(slots.every(Boolean)&&slots.some(f=>f.id===id))return {name:group.name,ids:slots.map(f=>f.id)};
  return
 }
 const hit=identifyRelease(film);
 if(hit){
  trackRelease(film);
  const family=availableGroup(hit.group);
  if(family?.ids.includes(id))return family
 }
 const {root}=numberedFilm(film),key=sequelKey(root);
 if(key.length<3)return;
 const candidates=new Map(extra.map(item=>[item.id,item]));
 for(const item of Object.values(films)){
  if(item.kind!=='film'||!item.year||familyById.has(item.id))continue;
  if(sequelKey(item.name).startsWith(key))candidates.set(item.id,item)
 }
 const family=numberedGroup(key,candidates.values());
 return family?.ids.includes(id)?family:undefined
}
function numberedGroup(key,items){
 const parts=[];
 for(const item of items){
  const {root:title,n}=numberedFilm(item);
  if(sequelKey(title)!==key)continue;
  if(parts[n])return;
  parts[n]=item
 }
 const ordered=parts.filter(Boolean);
 if(parts[1]&&parts[2]&&ordered.every((v,i)=>parts[i+1]===v&&(!i||+v.year>=+ordered[i-1].year))){
  return {name:parts[1].name,ids:ordered.map(item=>item.id)}
 }
}

// Quietly fill gaps from the provider. Keep the existing DOM and remote focus.
async function fillFamilyArt(family,stillOpen,panel){
 const missing=family.ids.filter(v=>films[v].remote&&!films[v].image);
 if(!missing.length)return;
 const root=family.name.split(' (')[0];
 const terms=new Set([root,...missing.slice(0,2).map(v=>films[v].name)]);
 for(const term of terms){
  if(!stillOpen()||document.hidden||missing.every(v=>films[v].image))return;
  const {items}=await fetchCatalog('/search/?s='+encodeURIComponent(term.toLowerCase()),true);
  if(!stillOpen())return;
  for(const f of items){
   if(f.kind!=='film'||!missing.includes(f.id)||!f.image||films[f.id].image)continue;
   films[f.id].image=f.image;
   for(const node of panel.querySelectorAll('img[data-film="'+f.id+'"]'))node.src=f.image
  }
 }
}

// Look up just the original title, without navigating away or delaying Play.
// Reuse the search cache. Only adopt matching films, never the suggestions.
function sequelKey(root){return words(root).replace(/^the /,'')}
async function findSequels(id,panel,previous){
 const film=films[id];
 if(!tvPlatform.connected()||film.kind!=='film'||!film.year||document.hidden)return;
 const stillOpen=()=>modal==='detail'&&detailId===id&&panel===overlay.firstElementChild&&!movie;
 try{
  if(extendable.has(id)){
   await findIndexedFilms(id,extendable.get(id),previous,stillOpen);
   if(!stillOpen())return
  }
  if(familyById.has(id))return await fillFamilyArt(familyById.get(id),stillOpen,panel);
  const group=lookupCollections.find(g=>releaseIndex(g,film)>=0);
  if(group){
   if(previous)return;
   await resolveCollection(group,stillOpen);
   if(stillOpen()&&collectionFor(id))details(id,mx,true);
   return
  }
  const hit=identifyRelease(film);
  if(hit)return await findIndexedFilms(id,hit,previous,stillOpen);
  const root=numberedFilm(film).root,key=sequelKey(root);
  if(key.length<3||key.length>80||/^\d+$/.test(key))return;
  const {items}=await fetchCatalog('/search/?s='+encodeURIComponent(root.toLowerCase()),true);
  if(!stillOpen())return;
  const related=items.filter(f=>f.kind==='film'&&f.year&&!familyById.has(f.id)&&sequelKey(numberedFilm(f).root)===key);
  const family=collectionFor(id,related);
  if(!family||previous&&previous.ids.length>=family.ids.length)return;
  adopt(related.filter(f=>f.id!==id&&family.ids.includes(f.id)));
  // Never move the highlighted button or replace a panel the viewer left.
  if(stillOpen()&&!document.activeElement?.classList.contains('chapter'))details(id,mx,true)
 }catch(_){/* The original details and actions remain usable offline. */}
}

function familyStrip(family,id){
 const compact=family.ids.length<=3;
 const cards=family.ids.map((v,index)=>{
  const f=films[v];
  const kind=family.mixed?(f.kind==='series'?'Show · ':'Film · '):'';
  const art='<img src="'+safe(artFor(v))+'" alt="" data-film="'+v+'">';
  return button('chapter:'+v,art+'<b>'+((family.offset||0)+index+1)+'</b><span>'+(compact?'<strong>'+safe(f.name)+'</strong>':'')+kind+safe(f.year)+'</span>',
   'chapter'+(v===id?' current':''),f.name+' ('+f.year+')')
 }).join('');
 return '<section class="family'+(compact?' compact':'')+'"><h2>'+(family.playlist?'More from this list':'In this collection')+'<small data-label="'+(family.playlist?'List order':'Release order')+'"></small></h2><div class="chapterWindow"><div class="chapters">'+cards+'</div></div></section>'
}
function positionChapter(){
 const cards=$$('.chapter');
 if(!cards.length)return;
 const active=cards.findIndex(b=>b===document.activeElement);
 const current=cards.findIndex(b=>b.classList.contains('current'));
 const selected=active<0?current:active;
 const start=Math.max(0,Math.min(selected-3,cards.length-8));
 $('.saga').classList.toggle('choosing',active>=0);
 $('.chapters').style.transform='translateX('+(-start*9.25)+'vw)';
 const caption=$('.family small');
 caption.textContent=active<0?caption.dataset.label:films[cards[active].dataset.act.split(':')[1]].name
}
function moveChapter(dx,dy){
 const buttons=$$('#overlay button:not(:disabled)'),first=buttons.findIndex(b=>b.classList.contains('chapter'));
 if(mx<first){
  if(dy>0){
   const current=buttons.findIndex(b=>b.classList.contains('current'));
   mx=current<buttons.length-1?current+1:current-1
  }else mx=Math.max(0,Math.min(first-1,mx+dx))
 }else mx=dy<0?0:Math.max(first,Math.min(buttons.length-1,mx+dx));
 position()
}
