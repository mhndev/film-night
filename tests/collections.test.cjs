const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={mock(fn){fetchCatalog=fn},adopt,films,collectionFor,filmFamilies,familyById,changePage,action,move,back,details,searchFilters,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 results(){return result.slice()},focus(i){go('grid',i)},
 async lookup(){await runLookup(searchSeq,q.trim())},
 async add(items){fetchCatalog=async()=>({items,next:''});await runLookup(searchSeq,q.trim())}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const item=(id,name,rating,year='2016',kind='film')=>({id:String(id),name,rating,kind,year,remote:true,path:'/post/'+kind+'/'+id+'/sample/'});
const rocky=['16067','27997','27996','27999','27995','27998'];
(async()=>{
 a.changePage(0);
 assert.equal(a.filmFamilies.length,264);
 for(const family of a.filmFamilies){
  assert(family.ids.every((id,i)=>a.films[id].path.startsWith('/post/film/'+id+'/')&&(!i||a.films[id].year>=a.films[family.ids[i-1]].year)));
  for(const id of family.ids)assert.equal(family.key?a.collectionFor(id):a.familyById.get(id),family)
 }
 assert.equal(new Set(a.filmFamilies.flatMap(f=>f.ids)).size,894);
 const oceans=['35601','20236','20239','20242','1309461'];
 for(const term of ['ocea','ocean','oceans','Ocean’s Eleven','ocean 11','occean eleven','occeans 11','یاران اوشن']){
  assert.deepEqual([...a.type(term)].slice(0,5).sort(),oceans.slice().sort(),term);
  assert.match(d.querySelector('.gridTitle').textContent,/5 films in collection/);
 }
 a.type('occean eleven');await a.add([item(980050,'Ocean Waves',9.9,'1993')]);
 assert.deepEqual([...a.results()].slice(0,5).sort(),oceans.slice().sort());
 for(const [term,id] of [['ocean 11 1960','35601'],['oceans eleven 2001','20236'],['occean 12','20239'],['oceans 13','20242'],['Ocean Eight','1309461'],['اوشن ۱۹۶۰','35601']]){
  assert.equal(a.type(term)[0],id,term);
  a.focus(0);const origin=act();a.action(origin);
  assert.deepEqual([...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.slice(8)),oceans);
  assert.equal(d.querySelector('.chapter.current').dataset.act,'chapter:'+id);
  a.back();assert.equal(act(),origin)
 }
 const avengers=['9014','22321','1309123','2044987','5727718'],strange=['33242','5677502'];
 for(const [term,expected] of [['avengers',avengers],['The Avengers',avengers],['اونجرز',avengers],['Dr. Strange',strange],['DoctorStrange',strange]]){
  assert.deepEqual([...a.type(term)].slice(0,expected.length).sort(),expected.slice().sort(),term);
  await a.add([item(980041,'The Avengers',9.8,'1998'),item(980042,'Doctor Strange',9.9,'2007')]);
  assert.deepEqual([...a.results()].slice(0,expected.length).sort(),expected.slice().sort(),term);
  assert.deepEqual([...a.collectionFor(expected[1]).ids],expected)
 }
 // Use the on-screen remote actions and then simulate a noisy website reply.
 let urlSeen;
 a.action('key:clear');
 for(const ch of 'DR STRANGE'){
  a.action('key:'+(ch===' '?'space':ch));
  const typed=d.querySelector('.query span').textContent.trim();
  if(typed==='DR')assert([...a.results()].slice(0,4).includes('33242'));
  if(typed.length<4)continue;
  assert.deepEqual([...a.results()].slice(0,2),strange,typed);
  await a.add([item(980043,'Strange Tales',9.9),item(980042,'Doctor Strange',9.9,'2007')]);
  assert.deepEqual([...a.results()].slice(0,2),strange,typed)
 }
 a.action('key:delete');assert.deepEqual([...a.results()].slice(0,2),strange);
 for(const term of ['Dr. St','drstr','dr strange','dr strange 2016','drstrange2']){
  a.type(term);a.mock(async url=>{urlSeen=url;return {items:[]}});
  await a.lookup();assert.equal(urlSeen,'/search/?s=doctor%20strange',term);
  assert.equal(a.results()[0],term.endsWith('2')?'5677502':'33242',term)
 }
 assert.equal(a.type('Dr No')[0],'25226');await a.lookup();assert.equal(urlSeen,'/search/?s=dr.%20no');
 assert.equal(a.type('Dr Strange 2007')[0],'980042');
 a.searchFilters.year=2016;assert.deepEqual([...a.type('dr s')],['33242']);a.searchFilters.year=0;
 const turtles=['35711','33889','33758','33870','54492','20851','31788','4068619','5708543','5720914','5736801'];
 const live=['23926','23927','24177','24302','24303','33341','5692584','5741636'];
 const animated=['26139','26140','46401','5720773'];
 for(const [terms,expected,query] of [
  [['tmn','tmnt','ninja turtle','ninja turtles','turt','turtle n','turtle ninja','turtles ninja'],'turtles','teenage%20mutant%20ninja%20turtles'],
  [['RE','res','resi','res e','res evil','resident','resident evil','Biohazard'],'live','resident%20evil'],
  [['RE animated','RE CGI','resident evil animation'],'animated','resident%20evil']
 ]){
  const group={turtles,live,animated}[expected];
  for(const name of terms){
   const initial=a.type(name);
   assert.deepEqual([...initial].slice(0,group.length).sort(),group.slice().sort(),name);
   a.mock(async url=>{urlSeen=url;return {items:[item(980080,'Turtle Ninja Documentary',9.9),item(980081,'Resident Evil Documentary',9.9)]}});
   await a.lookup();assert.equal(urlSeen,'/search/?s='+query,name);
   assert.deepEqual([...a.results()].slice(0,group.length).sort(),group.slice().sort(),name)
  }
  assert.deepEqual([...a.collectionFor(group[0]).ids],group)
 }
 for(const [term,id] of [['RE 2','23927'],['RE 2002','23926'],['Resident Evil 2026','5741636'],['RE Death Island','5720773'],['TMNT 2007','33870'],['Ninja Turtles 2014','20851'],['Turtle Ninja 1990','35711'],['TMNT 2','33889'],['Mutant Mayhem','5720914']]){
  assert.equal(a.type(term)[0],id,term)
 }
 a.type('TMNT');const slot=a.results().indexOf('20851');a.focus(slot);
 assert.match(d.activeElement.querySelector('.score').textContent,/2014/);
 a.action(act());assert.equal(d.querySelectorAll('.chapter').length,11);
 a.move(40);assert.equal(act(),'chapter:31788');a.back();assert.equal(act(),'card:'+slot+':20851');
 assert(!a.collectionFor('980041'));assert(!a.collectionFor('980042'));
 for(const [term,id] of [['Avengers 1998','980041'],['Dr Strange 2','5677502'],['Infinity War','1309123'],['Endgame','2044987'],['Avengers 2','22321'],['Star Wars Episode 4','21358'],['Bond 25','5634239']]){
  assert.equal(a.type(term)[0],id,term)
 }
 const spider=['9162','9171','10201','10734','13420','33337','1493748','2456980','5690522','5689275','5735190'];
 for(const term of ['spi','spider','spider m','spiderman','Spider-Man','Spider Man','مرد عنکبوتی','اسپایدرمن']){
  assert.deepEqual([...a.type(term)].slice(0,11).sort(),spider.slice().sort(),term);
  a.mock(async url=>{urlSeen=url;return {items:[item(980091,'Spider-Man',9.9,'1994','series'),item(980092,'Spider-Man documentary',9.8)]}});
  await a.lookup();assert.equal(urlSeen,'/search/?s=spider-man',term);
  assert.deepEqual([...a.results()].slice(0,11).sort(),spider.slice().sort(),term)
 }
 for(const [term,id] of [['Spider Man 2','9171'],['Amazing Spider-Man 2','13420'],['TASM 2','13420'],['Spiderman 2017','33337'],['Spider Verse 2','5689275'],['No Way Home','5690522']]){
  assert.equal(a.type(term)[0],id,term)
 }
 const editions=[['Tobey Maguire Spider-Man',spider.slice(0,3)],['Spider-Man Andrew',spider.slice(3,5)],['Spider Man Tom Holland',['33337','2456980','5690522','5735190']],['Miles Morales',['1493748','5689275']]];
 for(const [term,ids] of editions){
  assert.deepEqual([...a.type(term)].slice(0,ids.length).sort(),ids.slice().sort(),term);
  a.details(ids[0]);assert.deepEqual([...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.split(':')[1]),spider);a.back()
 }
 a.changePage(3);for(let n=0;n<6;n++)a.move(39);
 assert.equal(act(),'filter:6');a.action(act());
 assert.equal(a.results().length,267);assert(d.querySelectorAll('.grid .poster').length<=84);
 a.focus(a.results().indexOf('spider-man'));const full=act();a.action(full);
 assert.equal(act(),'play:9162');a.move(40);for(let n=0;n<9;n++)a.move(39);
 assert.equal(act(),'chapter:5735190');a.action(act());assert.equal(act(),'play:5735190');
 assert.equal(d.querySelectorAll('.chapter').length,11);a.back();assert.equal(act(),full);
 for(const [,ids] of editions){
  a.focus(a.results().indexOf(ids[0]));const card=act();a.action(card);
  assert.deepEqual([...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.split(':')[1]),ids);
  a.move(40);a.action(act());assert.equal(d.querySelectorAll('.chapter').length,ids.length);a.back();assert.equal(act(),card)
 }
 const index=a.results().indexOf('9014');a.focus(index);a.action(act());
 assert.equal(act(),'play:9014');a.move(40);a.move(39);assert.equal(act(),'chapter:1309123');
 a.action(act());assert.equal(act(),'play:1309123');a.back();assert.equal(act(),'card:'+index+':9014');
 const lastSlot=a.results().indexOf('31059');a.focus(lastSlot);const lastCard=act();assert.equal(lastCard,'card:'+lastSlot+':31059');
 a.action(lastCard);a.back();assert.equal(act(),lastCard);a.changePage(0);
 assert.deepEqual([...a.type('rocky').slice(0,6)].sort(),rocky.slice().sort());
 a.focus(0);assert.equal(act(),'card:0:16067');
 await a.add([item(980001,'Rise of Rockstar',9.9),item(980002,'Reel Rock',9.8),item(980003,'Rocky',9.6,'1981')]);
 const ids=[...a.results()];assert.deepEqual(ids.slice(0,6).sort(),rocky.slice().sort());
 assert.equal(ids[0],'16067');assert.equal(ids[6],'980003');assert(ids.includes('980002'));assert(ids.indexOf('980001')>6);
 assert.equal(act(),'card:0:16067');a.action(act());assert.equal(act(),'play:16067');
 assert.deepEqual([...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.split(':')[1]),rocky);
 a.move(40);assert.equal(act(),'chapter:27997');a.move(39);assert.equal(act(),'chapter:27996');
 a.action(act());assert.equal(act(),'play:27996');assert.equal(d.querySelector('.titleInfo h1').textContent,'Rocky III');
 a.move(40);a.move(38);assert.equal(act(),'play:27996');a.back();assert.equal(act(),'card:0:16067');
 assert.equal(a.type('rocky 4')[0],'27999');assert.equal(a.type('rocky v')[0],'27995');
 assert.equal(a.type('rocky 1981')[0],'980003');assert.equal(a.type('راکی')[0],'16067');
 assert.deepEqual([...a.type('batman').slice(0,3)],['19848','18701','14770']);
 a.searchFilters.rating=8;assert.deepEqual([...a.type('rocky')].slice(0,2),['16067','980003']);
 a.searchFilters.rating=0;
 a.details('18701');a.move(40);assert.equal(act(),'chapter:19848');a.back();
 a.details('980003');assert(!d.querySelector('.family'));a.back();
 a.adopt([item(980010,'The Journey',6),item(980011,'The Journey II',6,'2018'),item(980012,'The Journey 3',6,'2020'),item(980013,'The Journey',6,'2019','series')]);
 assert.deepEqual([...a.collectionFor('980012').ids],['980010','980011','980012']);
 assert(!a.collectionFor('980013'));a.adopt([item(980014,'The Journey',4,'1999')]);assert(!a.collectionFor('980011'));
 const term=['23988','23989','9970','24876','25176','4231697'],home=['22873','22923','22980','43392','25133','5689154'];
 for(const [query,expected] of [['terminator',term],['home alone',home],['تنها در خانه',home]]){
  const ids=a.type(query);assert.deepEqual([...ids.slice(0,6)].sort(),[...expected].sort());
  a.details(ids[0]);assert.deepEqual([...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.split(':')[1]),expected);a.back()
 }
 assert.equal(a.type('terminator 5')[0],'25176');assert.equal(a.type('T2')[0],'23989');
 assert.equal(a.type('home alone 6')[0],'5689154');assert.equal(a.type('jurassic world 2')[0],'1309446');
 assert.equal(a.films['43392'].path,'/post/film/43392/the-wonderful-world-of-disney-home-alone-4/');
 const tick=()=>new Promise(resolve=>setImmediate(resolve));
 a.adopt([item(981001,'The Sample',7),item(981003,'Other Title',6)]);
 let complete,url,independent;
 a.mock((path,quiet)=>{url=path;independent=quiet;return new Promise(done=>{complete=done})});
 w.tizen={};a.details('981001');assert.equal(url,'/search/?s=the%20sample');assert(independent);a.move(39);
 complete({items:[item(981002,'Sample 2: Winter',8,'2017'),item(981004,'Other Film',5)]});await tick();
 assert.equal(d.querySelectorAll('.chapter').length,2);assert.equal(act(),'save:981001');assert(!a.films['981004']);
 a.details('981003');a.details('23989');complete({items:[item(981005,'Other Title II',7,'2018')]});await tick();
 assert.equal(act(),'play:23989');assert(!a.films['981005']);
 a.mock(async()=>{throw Error('offline')});a.details('981003');await tick();assert.equal(act(),'play:981003');
 // Refresh incomplete artwork only for known IDs and never change focus.
 const art='https://example.test/cover.jpg';
 a.mock(async()=>({items:[{...item(22556,'Mission: Impossible',7),image:art},item(981007,'Unrelated',6)]}));
 a.details('22556');a.move(40);const chapter=act();await tick();
 // The poster follows the chosen card.
 assert.equal(act(),chapter);assert.equal(d.querySelector('.cover').dataset.title,chapter.split(':')[1]);
 assert.equal(d.querySelector('.chapter[data-act="chapter:22556"] img').src,art);
 a.move(38);assert.equal(d.querySelector('.cover').dataset.title,'22556');a.move(40);assert.equal(act(),chapter);assert(!a.films['981007']);
 a.mock(()=>new Promise(done=>{complete=done}));
 a.details('9011');a.details('33242');complete({items:[{...item(9011,'The Hobbit',8),image:art}]});await tick();
 assert.equal(act(),'play:33242');assert(!a.films['9011'].image);
 const cover=d.querySelector('.cover');
 cover.dispatchEvent(new w.Event('error'));assert.match(cover.src,/354-519/);
 cover.dispatchEvent(new w.Event('error'));assert.match(cover.src,/118-173/);
 cover.dispatchEvent(new w.Event('error'));assert.match(cover.src,/metahub.*tt1211837/);
 cover.dispatchEvent(new w.Event('error'));assert.match(cover.src,/^data:image/);
 delete w.tizen;a.back();
 console.log('Verified franchise results, literal vs fuzzy ranking, year and score filtering, collection navigation and ambiguous titles');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
