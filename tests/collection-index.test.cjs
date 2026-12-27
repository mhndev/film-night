const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={collectionIndex,identifyRelease,liveCards,mock(fn){fetchCatalog=fn},adopt,films,collectionFor,filmFamilies,familyById,changePage,action,move,back,details,searchFilters,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 results(){return result.slice()},focus(i){go('grid',i)},
 async lookup(){await runLookup(searchSeq,q.trim())},
 async add(items){fetchCatalog=async()=>({items,next:''});await runLookup(searchSeq,q.trim())}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const item=(id,name,rating,year='2016',kind='film')=>({id:String(id),name,rating,kind,year,remote:true,path:'/post/'+kind+'/'+id+'/sample/'});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const site=(id,title,year)=>item(id,title,6,String(year));
const ids=['33488','39399','5675619','33546','42445','31242','29387','5688746'];
(async()=>{
 a.changePage(0);
 let url;
 a.mock(async path=>{url=path;return {items:[site(999001,'Unknown Dimension: The Story of Paranormal Activity',2021),site(999002,'Paranoia',2013)]}});
 for(const c of 'PARANORMAL ACTIVITIES'){
  a.action('key:'+(c===' '?'space':c));
  const term=d.querySelector('.query span').textContent.trim();
  if(term.length<5)continue;
  await a.lookup();
  assert.equal(url,'/search/?s=paranormal%20activity',term);
  assert.deepEqual([...a.results()].slice(0,8).sort(),ids.slice().sort(),term);
  assert.match(d.querySelector('.gridTitle').textContent,/Paranormal Activity.*8 films/)
 }
 for(const term of ['Parano','Paranormal Activity','Paranormal Activities','فعالیت فراطبیعی']){
  assert.deepEqual([...a.type(term)].slice(0,8).sort(),ids.slice().sort(),term)
 }
 for(const [term,id] of [['parano 2','39399'],['parano 3','33546'],['paranormal activity 4','42445'],['paranormal activities 7','5688746'],['The Marked Ones','31242'],['Tokyo Night','5675619'],['Ghost Dimension','29387'],['Paranormal Activity 2015','29387']]){
  assert.equal(a.type(term)[0],id,term)
 }
 a.type('parano');a.focus(0);const initial=act();a.action(initial);
 assert.deepEqual([...d.querySelectorAll('.chapter')].map(e=>e.dataset.act.slice(8)),ids);
 a.move(40);a.move(39);assert.equal(act(),'chapter:5675619');
 a.action(act());assert.equal(act(),'play:5675619');a.back();assert.equal(act(),initial);
 // Every row of the generated index can match its own titles, without ever
 // turning a public database ID into a playable movie.
 let i=5000000;
 for(const [name,parts] of a.collectionIndex){
  assert(parts.length>=2);
  for(const [pos,[title,year]] of parts.entries()){
   const hit=a.identifyRelease(site(i++,title,year));
   assert.equal(hit?.group.name,name,title);assert.equal(hit.pos,pos)
  }
 }
 w.tizen={};
 a.mock(async path=>({items:path==='/search/?s=split'?[site(997111,'Split',2016),site(997112,'Split',2017)]:[]}));
 a.details('15084');await tick();
 assert.deepEqual([...a.collectionFor('15084').ids],['15084','997111','1309791']);
 assert.deepEqual([...a.collectionFor('997111').ids],['15084','997111','1309791']);
 assert.equal(a.films['997112'],undefined);a.back();delete w.tizen;
 assert.equal(a.type('Unbreakable 2')[0],'997111');
 const jaws=site(998101,'Jaws',1975),jaws2=site(998102,'Jaws 2',1978),late=site(998103,'Jaws: The Revenge',1987);
 const show=item(998104,'Jaws',9.9,'1975','series'),remake=site(998105,'Jaws',2021);
 a.adopt([jaws,show,remake]);assert(!a.collectionFor(jaws.id));
 w.tizen={};
 const calls=[];
 a.mock(async path=>{calls.push(path);return {items:[jaws,jaws2,late,show,remake,site(998106,'Other Movie',1979)]}});
 a.details(jaws.id);a.move(39);await tick();
 assert.deepEqual([...a.collectionFor(jaws.id).ids],[jaws.id,jaws2.id,late.id]);
 assert(!a.films['998106']);assert(!a.collectionFor(remake.id));assert(!a.collectionFor(show.id));
 assert.equal(act(),'save:'+jaws.id);assert.equal(calls.length,2);
 a.back();delete w.tizen;
 a.adopt([site(998201,'North of Nowhere',2001),site(998202,'North of Nowhere II',2004)]);
 a.changePage(3);a.action('filter:6');
 const grid=[...a.liveCards].find(([,v])=>v.name==='Jaws');assert(grid);
 assert(a.results().includes('numbered-998201'));
 a.focus(a.results().indexOf(grid[0]));const origin=act();a.action(origin);
 assert.equal(act(),'play:'+jaws.id);assert.equal(d.querySelectorAll('.chapter').length,3);a.back();assert.equal(act(),origin);
 a.changePage(0);a.adopt([site(998107,'Jaws 2',1978)]);
 assert(!a.collectionFor(jaws2.id));assert.deepEqual([...a.collectionFor(jaws.id).ids],[jaws.id,late.id]);
 a.mock(async path=>{url=path;return {items:[site(998301,'Dirty Harry',1971),site(998302,'Magnum Force',1973)]}});
 a.type('dirty h');await a.lookup();assert.equal(url,'/search/?s=dirty%20harry');
 assert.deepEqual([...a.results()].slice(0,2).sort(),['998301','998302']);
 let done;w.tizen={};a.mock(()=>new Promise(r=>{done=r}));
 a.details('998301');a.back();done({items:[site(998303,'The Enforcer',1976)]});await tick();assert(!a.films['998303']);
 console.log('Verified partial searches, full release order, all index records, collection cards, duplicate protection and Back');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
