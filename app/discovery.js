'use strict';
// Stable site IDs keep regional releases, nicknames and transliterations tied
// to one movie. A known alternate title also works before the first feed sync.
function release(id,name,year,rating,slug,poster,codes,aliases){
 id=String(id);
 if(!films[id])films[id]={id,name,year:String(year),rating,genres:codes,kind:'film',category:'Movie',remote:true,
  path:'/post/film/'+id+'/'+slug+'/',image:site+'/img/236-346/'+poster+'.jpg.webp'};
 titleAliases[id]=[...new Set([...(titleAliases[id]||[]),...aliases])]
}
release(17629,'Edge of Tomorrow',2014,7.9,'edge-of-tomorrow','e8825b40306bd62ecbc640cdeea4765a',[1,17],['Live Die Repeat','All You Need Is Kill','لبه فردا'])
release(21216,'Léon: The Professional',1994,8.5,'l%C3%A9on-the-professional','dedb550d627f413ebf4762f83911ba12',[1,6,8],['The Professional','Leon','لئون حرفه ای'])
release(21381,'Se7en',1995,8.6,'se7en','853379edd371f2acfdce85c502e8304a',[6,8,15],['Seven','Sieben','هفت'])
release(21399,'Life Is Beautiful',1997,8.6,'life-is-beautiful','db09716c69e0cf67ada0e72fe93738af',[5,8,16],['La vita è bella','Das Leben ist schön','زندگی زیباست'])
release(24339,'Amélie',2001,8.2,'am%C3%A9lie','d6ecc2264c75c2732007e94a6760c5ca',[5,16],['Le Fabuleux Destin d’Amélie Poulain','Amelie Poulain','Die fabelhafte Welt der Amélie','املی'])
release(3533559,'Parasite',2019,8.5,'parasite','268ab8a06266fe8bf8c919cdfa5a0159',[8,19],['Gisaengchung','기생충','انگل'])
release(21283,'The Intouchables',2011,8.5,'the-intouchables','51ca0981c64f86f0c779871f25d3370a',[5,8],['Intouchables','Untouchable','Ziemlich beste Freunde','دست نیافتنی ها'])
release(31059,'Zootopia',2016,8,'zootopia','ceb38ae5ef9c7848384d41dd9dfec432',[3,2,5,9],['Zootropolis','Zoomania','زوتوپیا'])
release(21280,'City of God',2002,8.6,'city-of-god','106d227db952a33169252eeb57140c9a',[6,8],['Cidade de Deus','شهر خدا'])
release(46486,'Your Name.',2016,8.4,'your-name','04ce60f42fa790df5d9939522127a006',[3,8,10,16],['Kimi no Na wa','君の名は','نام تو'])
release(20511,"Pan's Labyrinth",2006,8.2,'pans-labyrinth','8c1fb41d3f51b3012e66b72d68449e7f',[8,10,20],['El laberinto del fauno','هزارتوی پن'])
release(21616,'Cinema Paradiso',1988,8.5,'cinema-paradiso','14ad790b949df9ff06fea650cc6f259d',[8,16],['Nuovo Cinema Paradiso','سینما پارادیزو'])
release(23244,'The Lives of Others',2006,8.4,'the-lives-of-others','b9e69e5f9b26f48bcdf8e75dec97f710',[8,15,19],['Das Leben der Anderen','زندگی دیگران'])
release(33212,'A Separation',2011,8.3,'a-separation','849b304a5c7377ca81d5f118595ae467',[8],['Nader and Simin A Separation','Nader und Simin','Jodaeiye Nader az Simin'])
Object.assign(titleAliases,{
 5675619:['Tokyo Night','Paranormal Activity Tokyo Night'],31242:['The Marked Ones','Marked Ones'],
 29387:['The Ghost Dimension','Ghost Dimension'],5688746:['Paranormal Activity Next of Kin'],
 33337:['Homecoming'],2456980:['Far From Home'],5690522:['No Way Home'],5735190:['Brand New Day'],
 1493748:['Into the Spider-Verse'],5689275:['Across the Spider-Verse'],
 33889:['Secret of the Ooze','TMNT 2'],31788:['Out of the Shadows','TMNT Out of the Shadows'],
 4068619:['Batman vs TMNT'],5708543:['Rise of the TMNT'],5720914:['Mutant Mayhem','TMNT Mutant Mayhem'],
 5736801:['Chrome Alone 2'],5692584:['Raccoon City','RE Welcome to Raccoon City'],
 26139:['RE Degeneration'],26140:['RE Damnation'],46401:['RE Vendetta'],5720773:['RE Death Island'],
 22321:['Age of Ultron'],1309123:['Infinity War'],2044987:['Endgame','Avengers End Game'],
 5727718:['Avengers Doomsday'],5677502:['Multiverse of Madness','Dr Strange in the Multiverse of Madness','Dr Strange Multiverse of Madness'],
 13231:['Sen to Chihiro no Kamikakushi','千と千尋の神隠し','Chihiros Reise ins Zauberland','شهر اشباح'],
 25272:['Kaguya hime no Monogatari','The Tale of Princess Kaguya'],
 21335:['Twelve Angry Men','Die zwölf Geschworenen','۱۲ مرد خشمگین'],
 9217:['Shawshank','Die Verurteilten','رستگاری در شاوشنک'],
 8759:['Der Pate','Il padrino','پدرخوانده'],8922:['Der Pate 2','Godfather 2','پدرخوانده ۲'],
 19848:['TDK','Batman The Dark Knight','شوالیه تاریکی'],18701:['TDKR','Batman The Dark Knight Rises'],
 13681:["Harry Potter and the Philosopher's Stone","Philosopher's Stone",'Harry Potter und der Stein der Weisen','هری پاتر و سنگ جادو'],
 22873:['Kevin allein zu Haus','Kevin allein zu Hause'],22923:['Kevin allein in New York'],
 23989:['Terminator II','T2 Judgment Day','Terminator 2 Judgement Day','روز داوری'],
 21236:['ماتریکس'],16067:['Rocky 1','راکی ۱'],27998:['Rocky VI'],
 15068:['LOTR Fellowship of the Ring','Die Gefährten'],15170:['LOTR The Two Towers','Die zwei Türme'],15231:['LOTR Return of the King','Die Rückkehr des Königs']
});
function rememberNames(f,names){
 const seen=new Set([norm(f.name),f.fa&&norm(f.fa)]),aliases=[];
 for(const raw of [...(f.aliases||[]),...names]){
  if(!raw||raw.length>140||/[<>…]|\.\.\.|https?:/i.test(raw))continue;
  const key=norm(raw);
  if(!key||seen.has(key)||/^\d+$/.test(key))continue;
  seen.add(key);aliases.push(compact(raw));
  if(aliases.length===6)break
 }
 if(aliases.length)f.aliases=aliases
}
titleAliases['24653']=['Constanine','کنستانتین'];
titleAliases['23825']=['Chak De! India'];
const releaseQueries=new Map();
for(const [id,names] of Object.entries(titleAliases)){
 if(films[id]?.kind==='film')for(const name of names)releaseQueries.set(norm(name),id)
}
function aliasQuery(text){
 const key=norm(text);
 if(key==='bettercallsal'||key==='bettercallsaul')return 'Better Call Saul';
 const id=releaseQueries.get(key);
 return id&&films[id]?.name
}

// Use the same suggestions archive as the site's More link. The local genre
// fallback also works at launch, before the larger catalog has arrived.
const familyGenres={
 Rocky:[8],'The Dark Knight':[1,6,8],'The Godfather':[6,8],'The Lord of the Rings':[2,10],
 'John Wick':[1,6,19],'The Matrix':[1,17],'Toy Story':[3,9,5],'Harry Potter':[2,9,10],
 Terminator:[1,17],'Home Alone':[5,9],'Back to the Future':[2,5,17],'Die Hard':[1,19],
 'Indiana Jones':[1,2],Shrek:[3,9,5,10],'Jurassic Park':[2,17],'Lethal Weapon':[1,6,5]
};
// Genre IDs for bundled shows whose starter cards have no site metadata.
// Live genre tags always take precedence. These hints only affect suggestions.
const showGenres={
 20922:[6,8,19],24614:[6,8,19],24881:[6,8],25159:[8,11,20],25235:[5,16],
 27770:[3,2,10],30378:[7],32813:[7],56441:[6,15],56442:[8],56450:[8,11],
 1309490:[5,6],1309491:[5,8],1309547:[5,9],3509209:[3,2,10],3920632:[8,11,19],
 5686410:[5,6,15],5699796:[12,15,19],5733595:[6,8,19],5741274:[2,9,10],
 5741286:[7],5743430:[8,17,19],5744593:[8,16],5744721:[3,5],5744826:[7],
 5744866:[6,8],5744996:[6,8],5745242:[5,7],5745247:[6,8],5745706:[6,8,15],
 5745858:[6,8,16],5746251:[8,16],5746353:[8],5746413:[5,16],5746479:[8,16],
 5663109:[5],1307876:[3,9],5695274:[3,9,5],3762247:[5],24998:[5,16],
 5725491:[8,16],5736297:[5],5663462:[6,8,15],4630898:[5,6],112508:[8,15,17],
 5732194:[8],5739126:[8,19]
};
function similarLabel(f){return f.kind==='series'?'Similar shows':'Similar movies'}
function similarGenres(f){
 if(f.genres?.length)return f.genres;
 const family=familyGenres[familyById.get(f.id)?.name];
 if(family)return family;
 if(f.kind==='series'&&showGenres[f.id])return showGenres[f.id];
 return genres.slice(1).filter(([label])=>f.genre?.includes(label)).map(g=>g[1])
}
// Look up shows by exact title and premiere year. Never substitute a similarly
// named film, recap or remake. Provider IDs remain the keys for playback.
const showLinks=new Map(),movieLinks=new Map();
function addLink(map,key,link){
 if(!map.has(key))map.set(key,[]);
 map.get(key).push(link)
}
function showPair(parent,year,child,first,label='Spin-off',reverse='Original series'){
 const a={name:parent,key:year+'|'+norm(parent)},b={name:child,key:first+'|'+norm(child)};
 addLink(showLinks,a.key,{...b,label});
 addLink(showLinks,b.key,{...a,label:reverse})
}
showPair('Breaking Bad',2008,'Better Call Saul',2015);
showPair('Game of Thrones',2011,'House of the Dragon',2022,'Prequel');
showPair('Game of Thrones',2011,'A Knight of the Seven Kingdoms',2026,'Prequel');
showPair('The Big Bang Theory',2007,'Young Sheldon',2017,'Prequel');
showPair('Young Sheldon',2017,"Georgie & Mandy's First Marriage",2024);
showPair('Friends',1994,'Joey',2004);
showPair('Cheers',1982,'Frasier',1993);
showPair('The Boys',2019,'Gen V',2023);
showPair('The Boys',2019,'The Boys Presents: Diabolical',2022);
showPair('Dexter',2006,'Dexter: New Blood',2021,'Sequel');
showPair('Dexter',2006,'Dexter: Original Sin',2024,'Prequel');
showPair('Dexter',2006,'Dexter: Resurrection',2025,'Sequel');
showPair('Dexter: New Blood',2021,'Dexter: Resurrection',2025,'Sequel','Previous series');
showPair('Yellowstone',2018,'1883',2021,'Prequel');
showPair('Yellowstone',2018,'1923',2022,'Prequel');
showPair('The Walking Dead',2010,'Fear the Walking Dead',2015);
showPair('The Walking Dead',2010,'The Walking Dead: Daryl Dixon',2023);
showPair('The Walking Dead',2010,'The Walking Dead: Dead City',2023);
showPair('The Walking Dead',2010,'The Walking Dead: The Ones Who Live',2024);
showPair('The Walking Dead',2010,'The Walking Dead: World Beyond',2020);
showPair('The Walking Dead',2010,'Tales of the Walking Dead',2022);
showPair('The Vampire Diaries',2009,'The Originals',2013);
showPair('The Originals',2013,'Legacies',2018);
showPair('The Vampire Diaries',2009,'Legacies',2018);
showPair('Narcos',2015,'Narcos: Mexico',2018);
showPair('Money Heist',2017,'Berlin',2023);
showPair('Vikings',2013,'Vikings: Valhalla',2022,'Sequel');
showPair('Suits',2011,'Pearson',2019);
showPair('Suits',2011,'Suits LA',2025);
showPair('Bosch',2014,'Bosch: Legacy',2022,'Sequel');
showPair('Bosch',2014,'Ballard',2025);
showPair('Avatar: The Last Airbender',2005,'The Legend of Korra',2012,'Sequel');
showPair('The Mandalorian',2019,'The Book of Boba Fett',2021);
showPair('The Mandalorian',2019,'Ahsoka',2023);
showPair('The Witcher',2019,'The Witcher: Blood Origin',2022,'Prequel');
showPair('The Good Wife',2009,'The Good Fight',2017);
showPair('The Good Wife',2009,'Elsbeth',2024);
showPair('The Office',2005,'The Paper',2025);
showPair('How I Met Your Mother',2005,'How I Met Your Father',2022);
showPair('Bridgerton',2020,'Queen Charlotte: A Bridgerton Story',2023,'Prequel');
showPair('The Fosters',2013,'Good Trouble',2019);
showPair('Stargate SG-1',1997,'Stargate Atlantis',2004);
showPair('Stargate SG-1',1997,'Stargate Universe',2009);
showPair('Doctor Who',2005,'Torchwood',2006);
showPair('Doctor Who',2005,'The Sarah Jane Adventures',2007);
showPair('The X-Files',1993,'The Lone Gunmen',2001);
showPair('Buffy the Vampire Slayer',1997,'Angel',1999);
showPair('Grey’s Anatomy',2005,'Private Practice',2007);
showPair('Grey’s Anatomy',2005,'Station 19',2018);

// A film points to the first installment of the related collection. The
// current collection already has a separate strip on the details page.
function moviePair(parent,child,label='Spin-off',reverse='Original film'){
 const a=mainFamily(String(parent)),b=mainFamily(String(child));
 for(const key of a.ids)addLink(movieLinks,key,{id:b.ids[0],label});
 for(const key of b.ids)addLink(movieLinks,key,{id:a.ids[0],label:reverse})
}
moviePair(9162,1309812,'Related films','Related films'); // Spider-Man and Venom
moviePair(16067,29844); // Rocky and Creed
moviePair(25509,52395); // Shrek and Puss in Boots
moviePair(22619,25338); // Despicable Me and Minions
moviePair(13681,32786,'Prequel'); // Harry Potter and Fantastic Beasts
moviePair(15068,9011,'Prequel'); // The Lord of the Rings and The Hobbit
moviePair(22263,15119); // X-Men and Wolverine
moviePair(22263,30693); // X-Men and Deadpool
moviePair(18691,18463); // The Conjuring and Annabelle
moviePair(18691,1309808); // The Conjuring and The Nun
moviePair(21943,38369,'Crossover'); // Alien and Alien vs. Predator
moviePair(13566,38369,'Crossover'); // Predator and Alien vs. Predator

function showKeys(f){
 if(f?.kind!=='series'||!f.year||!f.path?.startsWith('/post/series/'+f.id+'/'))return [];
 return [f.name,...(f.aliases||[])].map(name=>f.year+'|'+norm(name))
}
function showTargets(f){
 for(const key of showKeys(f))if(showLinks.has(key))return showLinks.get(key);
 return []
}
function linkedTitles(id,extra=[]){
 const f=films[id];
 if(f.kind==='film')return (movieLinks.get(id)||[]).map(link=>{
  const item=films[link.id];
  if(!item.remote||item.image)return {...link,item};
  const art=extra.find(row=>row.kind==='film'&&row.id===item.id&&row.image)?.image;
  return {...link,item:art?{...item,image:art}:item,name:item.name,missing:!art}
 });
 const targets=showTargets(f);
 if(!targets.length)return [];
 const wanted=new Map(targets.map(link=>[link.key,new Map()]));
 const years=new Set(targets.map(link=>link.key.slice(0,4)));
 for(const item of [...Object.values(films),...extra]){
  if(item.kind!=='series'||!years.has(String(item.year))||item.id===id||films[item.id]&&films[item.id].kind!=='series')continue;
  for(const key of showKeys(item))wanted.get(key)?.set(item.id,item)
 }
 return targets.map(link=>{
  const found=wanted.get(link.key);
  return {...link,item:found.size===1?found.values().next().value:null,missing:found.size===0}
 })
}

const similarTrail=[],similarColumns=6;
let similarView;
function relatedTitles(id,suggestions,extra=[]){
 const f=films[id],root=sequelKey(numberedFilm(f).root),seen=new Set(collectionFor(id)?.ids||[id]);
 const names=new Set([norm(f.name)]),groups=new Set(),ids=[];
 const show=f.kind==='series',badges=[],updates=[];
 function accept(item,badge=''){
  if(!item||item.kind!==f.kind||!item.path||seen.has(item.id)||names.has(norm(item.name)))return;
  if(films[item.id]&&films[item.id].kind!==f.kind)return;
  const group=show?norm(item.name):mainFamily(item.id)?.name||sequelKey(numberedFilm(item).root);
  if((!show&&group===root)||groups.has(group))return;
  if(badge)badges.push(badge);
  if(item!==films[item.id])updates.push(item);
  ids.push(item.id);names.add(norm(item.name));groups.add(group);seen.add(item.id)
 }
 for(const link of linkedTitles(id,[...suggestions,...extra])){
  if(link.item)accept(link.item,link.label)
 }
 for(const item of suggestions){
  accept(item);
  if(ids.length===2*similarColumns)break
 }
 const live=ids.length-badges.length;
 if(updates.length)adopt(updates);
 if(ids.length<2*similarColumns){
  const codes=similarGenres(f),ranked=[];
  for(const item of Object.values(films)){
   if(item.kind!==f.kind||seen.has(item.id)||item.remote&&!item.image)continue;
   const other=similarGenres(item);
   const gap=f.year&&item.year?Math.abs(Number(f.year)-Number(item.year)):20;
   const score=genreScore(codes,other,item.rating,gap);
   if(score!==null)ranked.push({item,score})
  }
  ranked.sort((a,b)=>b.score-a.score);
  for(const row of ranked){
   accept(row.item);
   if(ids.length===2*similarColumns)break
  }
 }
 return {id,ids,live,badges,index:0}
}
function drawSimilar(view){
 similarView=view;detailId=view.id;
 const {ids,id,index,live,badges=[]}=view;
 const cards=ids.map((v,i)=>{
  const f=films[v],label=f.name+(f.year?' ('+f.year+')':'');
  const attr=f.kind==='series'?posterAttribute(v):'data-film="'+v+'" ';
  const img='<img alt="" '+attr+'src="'+safe(f.remote&&!f.image?fallbackTitle(v):artFor(v))+'">';
  const mixed=badges.length>0||live>0&&live<ids.length;
  const source=badges[i]||(mixed?(i<badges.length+live?'Site':'Genre'):'');
  const badge=source?'<small class="matchSource'+(badges[i]?' linked':'')+'">'+safe(source)+'</small>':'';
  return button('recommend:'+v,img+badge+'<strong dir="auto">'+safe(f.name)+'</strong><span>'+safe(f.year||'')+
   (f.rating?'<b>★ '+safe(f.rating)+'</b>':'')+'</span>','suggestion',badges[i]?source+' · '+label:label)
 }).join('');
 const label=similarLabel(films[id]);
 const hint=badges.length?'Related titles first':ids.length?(live?(live===ids.length?'From the movie site':'Site picks + genres'):'Matching genres'):'';
 popup('similar','<section class="suggestions"><div class="cap"><i></i>'+label+'<span>'+hint+'</span></div><div class="suggestHeading"><h2 dir="auto">'+safe(films[id].name)+'</h2><strong dir="auto"></strong></div>'+
  (cards?'<div class="suggestGrid">'+cards+'</div>':'<p role="status">'+(view.loading?'Finding matches…':'No matches available right now.')+'</p>')+
  button('back','Back')+'</section>',index)
}
async function openSimilar(id){
 const pending={id,ids:[],index:0,loading:true};
 drawSimilar(pending);
 let items=[],extra=[],timeout;
 const current=()=>modal==='similar'&&similarView===pending;
 if(tvPlatform.connected()){
  // Bound requests and share the existing deadline. A slow or failed lookup
  // must not discard suggestions already returned by the site's archive.
  let finished=false;
  async function load(url,receive){
   try{
    const response=await fetchCatalog(url,true);
    if(!finished&&current())receive(response.items)
   }catch(_){/* Keep any other results and the local catalog. */}
  }
  const jobs=linkedTitles(id).filter(link=>link.missing).slice(0,2).map(link=>
   load('/search/?s='+encodeURIComponent(link.name.toLowerCase()),rows=>extra.push(...rows)));
  jobs.push(load('/archive/category/suggestions/?type='+films[id].kind+'&ref='+encodeURIComponent(id),rows=>{items=rows}));
  await Promise.race([Promise.all(jobs),new Promise(resolve=>{timeout=setTimeout(resolve,5500)})]);
  finished=true;clearTimeout(timeout)
 }
 if(current())drawSimilar(relatedTitles(id,items,extra))
}
function positionSimilar(){
 const id=similarView.ids[mx];
 $('.suggestHeading strong').textContent=id?films[id].name:''
}
function moveSimilar(dx,dy){
 const n=similarView.ids.length;
 if(!n)return;
 if(mx===n){if(dy>0||dx<0)mx=similarView.index}
 else{
  const col=mx%similarColumns;
  if(dy<0)mx=mx<similarColumns?n:mx-similarColumns;
  else if(dy>0&&mx<similarColumns&&n>similarColumns)mx=Math.min(mx+similarColumns,n-1);
  else if(dx>0&&col<similarColumns-1&&mx+1<n)mx++;
  else if(dx<0&&col>0)mx--;
  if(mx<n)similarView.index=mx
 }
 position()
}
function chooseSimilar(id,play=false){
 if(modal!=='similar'||!similarView.ids.includes(id))return;
 if(similarTrail.length>=12)similarTrail.shift();
 similarTrail.push({...similarView,index:similarView.ids.indexOf(id)});
 if(play)return action('play:'+id);
 details(id)
}
