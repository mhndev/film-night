const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={mock(fn){fetchCatalog=fn},adopt,films,parseCatalog,changePage,action,move,back,details,searchFilters,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 lookup(){return runLookup(searchSeq,q)},similar(){return openSimilar(detailId)},relatedTitles}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const item=(id,name,kind='film')=>({id:String(id),name,kind,year:'2014',remote:true,path:'/post/'+kind+'/'+id+'/film/'});
(async()=>{
 a.changePage(0);
 a.adopt([{...item(922321,'Seven Continents'),rating:9.9}]);
 for(const [term,id] of [['seven',21381],['Se7en',21381],['Seven 1995',21381],['هفت',21381],['Zoomania',31059],
  ['LiveDieRepeat',17629],['zootropolis',31059],['TDK',19848],['The Professional',21216],
  ['la vita e bella',21399],['cidade de deus',21280],['Das Leben der Anderen',23244],['شهر اشباح',13231],['千と千尋の神隠し',13231],
  ['Kimi no Na wa',46486],['기생충',3533559],['پدرخوانده',8759],['Harry Potter and the Philosophers Stone',13681]]){
   assert.equal(a.type(term)[0],String(id),term)
 }
 let path;
 a.mock(async url=>{path=url;return {items:[a.films['17629']],next:''}});
 a.type('Live Die Repeat');await a.lookup();assert.equal(path,'/search/?s=edge%20of%20tomorrow');
 a.details('17629');assert.match(d.querySelector('.note').textContent,/Live Die Repeat/);
 a.move(39);a.move(39);a.move(39);assert.equal(act(),'similar');a.action(act());
 assert.match(d.querySelector('.cap').textContent,/Matching genres/);
 assert.equal(act(),'recommend:9014'); // The Avengers shares both action and sci-fi.
 assert.deepEqual([...a.films['9014'].genres],[1,17]);a.move(39);a.move(40);
 const prev=act();assert.equal(d.querySelector('.suggestHeading strong').textContent,a.films[prev.split(':')[1]].name);
 a.action(prev);assert.equal(act(),prev.replace('recommend:','play:'));
 a.back();assert.equal(act(),prev);a.back();assert.equal(act(),'similar');a.back();
 const listing='<div class="postMeta"><h3><a href="/post/film/90001/another-name/">Public title (2011)</a></h3><a href="/post/film/90001/another-name/">Local name (2011)</a><a href="/post/film/90002/other/">Other movie (2011)</a></div>';
 a.adopt(a.parseCatalog(listing).items);
 a.adopt([item(90001,'Changed title')]);
 for(const term of ['another name','public title','local name','changed title'])assert.equal(a.type(term)[0],'90001');
 assert(!a.type('Other movie').includes('90001'));
 a.searchFilters.kind='series';assert(!a.type('Seven').includes('21381'));a.searchFilters.kind='both';
 a.details('25235');assert.equal(d.querySelector('[data-act=similar]').textContent,'Similar shows');
 a.move(39);a.move(39);a.move(39);assert.equal(act(),'similar');await a.similar();
 const matches=()=>[...d.querySelectorAll('.suggestion')].map(e=>e.dataset.act.split(':')[1]);
 assert(matches().includes('24998'));assert(matches().every(id=>id!=='25235'&&a.films[id].kind==='series'));
 assert(d.querySelector('.suggestion img[data-show]'));assert.match(d.querySelector('.cap').textContent,/Matching genres/);
 const rec=act();a.action(rec);assert.match(d.activeElement.textContent,/Episodes/);
 a.back();assert.equal(act(),rec);a.back();assert.equal(act(),'similar');a.back();
 w.tizen={};
 a.mock(async url=>{path=url;return {items:[a.films['20922'],item(950,'Movie'),item(951,'Friends','series'),
  item(952,'Friends','series'),item(953,'Breaking Bad','series'),a.films['24614']]}});
 a.details('20922');await a.similar();
 assert.equal(path,'/archive/category/suggestions/?type=series&ref=20922');
 assert.deepEqual(matches().slice(0,2),['951','24614']);assert.equal(matches().length,12);assert(!matches().includes('20922'));assert.equal(new Set(matches()).size,12);assert(!a.films['950']);assert(!a.films['952']);
 a.back();a.mock(async()=>({items:[item(950,'Film only')]}));await a.similar();
 assert(matches().includes('24614'));assert(!matches().includes('950'));a.back();a.back();
 const items=[a.films['23989'],a.films['23988'],a.films['21236'],a.films['21239'],item(903,'TV','series'),item(904,'The Matrix'),item(905,'District 9')];
 w.tizen={};
 a.mock(async (url,independent)=>{path=url;assert(independent);return {items}});
 a.details('23989');await a.similar();
 assert.equal(path,'/archive/category/suggestions/?type=film&ref=23989');
 assert.deepEqual(matches().slice(0,2),['21236','905']);assert(!matches().includes('23988'));assert(!matches().includes('904'));assert(matches().every(id=>a.films[id].kind==='film'));
 a.move(38);assert.equal(act(),'back');a.move(40);assert.equal(act(),'recommend:21236');a.back();
 let finish;a.mock(()=>new Promise(resolve=>finish=resolve));
 const pending=a.similar();a.back();finish({items:[item(902,'Stale')]});await pending;
 assert.equal(act(),'similar');assert(!a.films['902']);
 a.mock(async()=>{throw Error('offline')});await a.similar();assert.match(d.querySelector('.cap').textContent,/Matching genres/);
 a.back();a.back();a.details('90001');await a.similar();assert.equal(act(),'back');a.back();assert.equal(act(),'similar');
 console.log('Verified regional titles, original scripts, secondary titles, remote focus, live suggestions, genre fallback and late replies');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
