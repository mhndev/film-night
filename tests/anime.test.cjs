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
const tsubasa=['32988','1314390','5291086','5743627','5290858','1309398'];
const digimon=['1309975','5633409','42194','5662884','1309976','5725687','5725698','1309977','5725981','5633424','1309978','5726112','5664505','5648873','1313338','56635','1314451','5633425','5645500','5645501','5645502','5654921','5673311','5687959','5736846'];
const chapters=()=>[...d.querySelectorAll('.chapter')].map(b=>b.dataset.act.slice(8));
(async()=>{
 for(const [ids,series] of [[tsubasa,5],[digimon,12]]){
  assert.equal(ids.filter(id=>a.films[id].kind==='series').length,series);
  for(const [index,id] of ids.entries()){
   const f=a.films[id];assert(f.path.startsWith('/post/'+f.kind+'/'+id+'/'));
   if(index)assert(f.year>=a.films[ids[index-1]].year);
   assert.deepEqual([...a.collectionFor(id).ids],ids)
  }
 }
 a.changePage(0);
 for(const [terms,ids] of [[['tsu','tsubasa','captain ts','Captain Tsubasa','فوتبالیست ها','سوباسا'],tsubasa],[['digi','Digimon','Dejimon','دیجیمون','دیجی مون'],digimon]]){
  for(const term of terms){
   assert.deepEqual([...a.type(term)].slice(0,ids.length).sort(),ids.slice().sort(),term);
   assert.match(d.querySelector('.gridTitle').textContent,/titles in collection/);
  }
 }
 for(const [term,id] of [['Captain Tsubasa 1983','32988'],['tsubasa 2018','1309398'],['Shin Captain Tsubasa','5291086'],['Digimon tri 4','5645500'],['Digimon Adventure 02','5633409'],['Digimon Adventure 1999','1309975'],['Digimon Xros Wars','5664505']])assert.equal(a.type(term)[0],id,term);
 a.searchFilters.kind='film';assert.equal(a.type('Digimon').length,13);
 a.searchFilters.kind='series';assert.equal(a.type('Captain Tsubasa').length,5);
 a.searchFilters.kind='both';a.type('tsu');
 await a.add([{id:'999144',kind:'series',name:'Reservoir Chronicle: Tsubasa',year:'2005',rating:9.9,remote:true,path:'/post/series/999144/other/'}]);
 assert.deepEqual([...a.results()].slice(0,6).sort(),tsubasa.slice().sort());assert(!a.collectionFor('999144'));
 a.changePage(2);for(let n=0;n<6;n++)a.move(39);
 assert.equal(act(),'filter:6');a.action(act());assert.equal(act(),'card:0:32988');
 assert.deepEqual([...a.results()],['32988','1309975']);assert.equal(d.querySelectorAll('.mixedCard').length,2);
 a.action(act());assert.equal(d.activeElement.textContent,'Episodes');assert.deepEqual(chapters(),tsubasa);
 a.move(40);assert.equal(act(),'chapter:1314390');a.action(act());assert.equal(d.activeElement.textContent,'Play');
 assert.deepEqual(chapters(),tsubasa);a.back();assert.equal(act(),'card:0:32988');
 a.move(39);a.action(act());assert.deepEqual(chapters(),digimon);a.move(40);
 for(let i=0;i<23;i++)a.move(39);
 assert.equal(act(),'chapter:5736846');a.action(act());assert.equal(d.activeElement.textContent,'Episodes');
 a.back();assert.equal(act(),'card:1:1309975');a.move(38);a.move(37);assert.equal(act(),'filter:5');
 a.changePage(3);a.action('filter:6');
 for(const ids of [tsubasa,digimon]){
  const ix=a.results().indexOf(ids[0]);assert(ix>=0);a.focus(ix);const before=act();
  assert.match(d.activeElement.textContent,/titles/);a.action(before);assert.deepEqual(chapters(),ids);a.back();assert.equal(act(),before)
 }
 console.log('Verified Captain Tsubasa and Digimon search, site paths, editions, mixed collections and remote navigation');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
