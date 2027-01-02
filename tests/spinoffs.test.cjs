const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={aliasQuery,adopt,films,linkedTitles,showLinks,movieLinks,details,action,back,move,changePage,
 mock(fn){memberPage=fn;searchCache.clear()},similar(){return openSimilar(detailId)}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const row=(id,name,year,kind='series')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/sample/">'+name+' ('+year+')</a></h3></div>';
const labels=()=>[...d.querySelectorAll('.suggestion')].map(b=>[b.dataset.act,b.querySelector('small')?.textContent]);
const saul=row(997715,'Better Call Saul',2015);
const url='/search/?s=better%20call%20saul';
(async()=>{
 a.changePage(0);assert.equal(a.aliasQuery('Better Call Sal'),'Better Call Saul');
 // A show should be discoverable even if absent from both local and site suggestions.
 const calls=[];
 w.tizen={};
 a.mock(async (path,independent)=>{
  calls.push(path);assert(independent);
  if(path===url)return row(997716,'Better Call Saul',2001)+row(997717,'Better Call Saul',2015,'film')+row(997718,'Better Call Saul Extras',2015)+saul;
  return row(24614,'The Wire',2002)+row(20922,'Breaking Bad',2008)
 });
 a.details('20922');await a.similar();
 assert.deepEqual(calls.sort(),[url,'/archive/category/suggestions/?type=series&ref=20922'].sort());
 assert.equal(act(),'recommend:997715');
 assert.deepEqual(labels().slice(0,3).map(([_,badge])=>badge),['Spin-off','Site','Genre']);
 assert.equal(labels().length,12);assert(!a.films['997716']&&!a.films['997717']&&!a.films['997718']);
 a.action(act());assert.equal(act(),'play:997715');assert.match(d.activeElement.textContent,/Episodes/);
 await a.similar();assert.equal(act(),'recommend:20922');assert.equal(labels()[0][1],'Original series');
 assert.equal(calls.filter(p=>p.startsWith('/search/')).length,1);
 a.back();assert.equal(act(),'similar');a.back();assert.equal(act(),'recommend:997715');a.back();assert.equal(act(),'similar');
 // A live repeat cannot duplicate the pinned show. Offline still uses local links.
 a.mock(async()=>row(24614,'The Wire',2002)+saul+saul);await a.similar();
 assert.equal(labels().filter(([key])=>key==='recommend:997715').length,1);a.back();
 delete w.tizen;await a.similar();assert.equal(act(),'recommend:997715');a.back();a.back();
 // The same title and year with two IDs is ambiguous.
 a.adopt([{...a.films['997715'],id:'997719',path:'/post/series/997719/duplicate/'}]);
 assert(!a.linkedTitles('20922')[0].item);
 // Film spin-offs work from every installment and keep the current collection out.
 a.details('27997');await a.similar();assert.deepEqual(labels()[0],['recommend:29844','Spin-off']);
 assert(!labels().some(([k])=>k==='recommend:16067'));a.action(act());await a.similar();
 assert.deepEqual(labels()[0],['recommend:16067','Original film']);a.back();a.back();a.back();a.back();
 a.details('5689275');await a.similar();
 assert.deepEqual(labels()[0],['recommend:1309812','Related films']);
 assert(!labels().some(([k])=>k==='recommend:9162'));a.action(act());await a.similar();
 assert.deepEqual(labels()[0],['recommend:9162','Related films']);
 assert.equal(labels().filter(([k])=>/Spider-Man/.test(a.films[k.split(':')[1]].name)).length,1);
 a.back();a.back();a.back();a.back();
 for(const [key,links] of a.showLinks)for(const link of links){
  assert(a.showLinks.get(link.key).some(other=>other.key===key))
 }
 for(const [key,links] of a.movieLinks)for(const link of links){
  assert(a.films[link.id].kind==='film'&&a.films[key].kind==='film'&&link.id!==key)
 }
 // A matching title alone cannot supply another film's cover.
 w.tizen={};
 a.mock(async path=>path==='/search/?s=creed'?
  row(997722,'Creed',2015,'film').replace('<h3>','<img src="/wrong.jpg"><h3>')+
  row(29844,'Creed',2015,'film').replace('<h3>','<img src="/right.jpg"><h3>'):'');
 a.details('16067');await a.similar();
 assert.match(a.films['29844'].image,/right[.]jpg$/);assert(!a.films['997722']);
 a.back();a.back();
 // Keep active choices stable if the user leaves while the site is responding.
 w.tizen={};let finish;
 a.mock(path=>path.startsWith('/search/')?new Promise(r=>{finish=r}):Promise.resolve(''));
 a.details('25235');const pending=a.similar();a.back();finish(row(997721,'Joey',2004));await pending;
 assert.equal(act(),'similar');assert(!a.films['997721']);
 a.mock(async path=>{if(path.startsWith('/search/'))throw Error('offline');return row(24998,'Modern Family',2009)});
 await a.similar();assert.equal(act(),'recommend:24998');assert.equal(labels()[0][1],'Site');
 console.log('Verified spin-offs, originals, remote focus, strict site matches, offline, duplicates and stale replies');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
