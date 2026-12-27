const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={adopt,films,collectionFor,filmFamilies,changePage,action,move,back,details,searchFilters,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 results(){return result.slice()},focus(i){go('grid',i)},
 async add(items){fetchCatalog=async()=>({items,next:''});await runLookup(searchSeq,q.trim())}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const item=(id,name,rating,year='2016',kind='film')=>({id:String(id),name,rating,kind,year,remote:true,path:'/post/'+kind+'/'+id+'/sample/'});
const rocky=['16067','27997','27996','27999','27995','27998'];
(async()=>{
 a.changePage(0);
 assert.equal(a.filmFamilies.length,8);
 for(const family of a.filmFamilies){
  assert(family.ids.every((id,i)=>a.films[id].path.startsWith('/post/film/'+id+'/')&&(!i||a.films[id].year>=a.films[family.ids[i-1]].year)));
  for(const id of family.ids)assert.equal(a.collectionFor(id),family)
 }
 assert.deepEqual([...a.type('rocky').slice(0,6)].sort(),rocky.slice().sort());
 a.focus(0);assert.equal(act(),'card:0:16067');
 await a.add([item(980001,'Rise of Rockstar',9.9),item(980002,'Reel Rock',9.8),item(980003,'Rocky',9.6,'1981')]);
 const ids=[...a.results()];assert.deepEqual(ids.slice(0,6).sort(),rocky.slice().sort());
 assert.equal(ids[0],'16067');assert.equal(ids[6],'980003');assert(ids.includes('980002'));assert(ids.indexOf('980001')>6);
 assert.equal(act(),'card:0:16067');a.action(act());assert.equal(act(),'play:16067');
 assert.deepEqual([...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.split(':')[1]),rocky);
 a.move(40);assert.equal(act(),'chapter:27997');a.move(39);assert.equal(act(),'chapter:27996');
 a.action(act());assert.equal(act(),'play:27996');assert.equal(d.querySelector('.saga h1').textContent,'Rocky III');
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
 console.log('Verified franchise results, literal vs fuzzy ranking, year and score filtering, collection navigation and ambiguous titles');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
