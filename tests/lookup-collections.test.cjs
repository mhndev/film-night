const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={mock(fn){memberPage=fn;searchCache.clear()},adopt,films,collectionFor,changePage,action,move,back,details,searchFilters,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 results(){return result.slice()},focus(i){go('grid',i)},lookup(){return runLookup(searchSeq,q.trim())}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const row=(id,name,year,kind='film',slug='test')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/'+slug+'/">'+name+' ('+year+')</a></h3></div>';
const first=row(981911,'The Mask of Zorro',1998),second=row(981912,'The Legend of Zorro',2005);
const noise=row(981913,'The Legend of Zorro',1996,'series')+row(981914,'Zorro',1975)+row(981915,'The Mask of Zorro',1998,'series')+row(981916,'Zorro Unmasked',2005);
const search='/search/?s=zorro',mask='/search/?s=the%20mask%20of%20zorro',legend='/search/?s=the%20legend%20of%20zorro';
const ids=['981911','981912'];
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 a.changePage(3);a.action('filter:6');
 const slot=a.results().indexOf('zorro');assert(slot>=0);
 a.focus(slot);const card=act();assert.equal(card,'lookupCard:'+slot+':zorro');
 w.tizen={};
 // The card is navigation only. An unresolved ID must never reach the player.
 a.mock(async()=>{throw Error('offline')});
 await a.action(card);assert.equal(act(),'retryCollection:zorro');assert(!a.films.zorro);a.back();assert.equal(act(),card);
 let finish;a.mock(()=>new Promise(resolve=>{finish=resolve}));
 const pending=a.action(card);assert.equal(act(),'back');a.back();finish(first+second);await pending;
 assert.equal(act(),card);assert(!a.films[ids[0]]);
 const calls=[];let available=false;
 a.mock(async (url,independent)=>{assert(independent);if(!available)return noise;calls.push(url);return url===search?noise+second:first});
 await a.action(card);assert.equal(act(),'retryCollection:zorro');available=true;
 await a.action(act());assert.deepEqual(calls,[search,mask]);assert.equal(act(),'play:981911');
 assert(!a.films['981913']);assert(!a.films['981914']);assert(!a.films['981915']);assert(!a.films['981916']);
 assert.deepEqual([...d.querySelectorAll('.chapter')].map(e=>e.dataset.act),ids.map(id=>'chapter:'+id));
 a.move(40);assert.equal(act(),'chapter:981912');a.action(act());assert.equal(act(),'play:981912');
 a.back();assert.equal(act(),card);delete w.tizen;
 await a.action(card);assert.equal(act(),'play:981911');a.back();a.changePage(0);
 for(const term of ['zor','Zoro','ZORRO','زورو'])assert.deepEqual([...a.type(term)].slice(0,2).sort(),ids,term);
 for(const [term,id] of [['zoro 1',ids[0]],['Zorro 2',ids[1]],['زورو ۲',ids[1]],['Zoro 2005',ids[1]],['Legend of Zoro',ids[1]]])assert.equal(a.type(term)[0],id,term);
 a.searchFilters.year=1998;assert.deepEqual([...a.type('zorro')],ids.slice(0,1));a.searchFilters.year=0;
 delete a.films['981911'];delete a.films['981912'];
 w.tizen={};calls.length=0;
 a.mock(async url=>{calls.push(url);return url===legend?second:url===mask?first:noise});
 a.type('Zoro');await a.lookup();assert.deepEqual(calls,[search,mask,legend]);
 assert.deepEqual([...a.results()].slice(0,2).sort(),ids);assert(!a.collectionFor('981915'));assert(!a.collectionFor('981914'));
 delete a.films['981912'];a.mock(async()=>first);a.details('981911');await tick();
 assert(!d.querySelector('.chapter'));assert.equal(act(),'play:981911');a.back();
 a.mock(async url=>url===search?first:second);
 a.details('981911');a.move(39);await tick();assert.equal(act(),'save:981911');assert.equal(d.querySelectorAll('.chapter').length,2);
 a.back();
 a.adopt([{...a.films['981912'],id:'981917',path:'/post/film/981917/duplicate/'}]);
 assert(!a.collectionFor('981911'));assert(!a.collectionFor('981917'));
 console.log('Verified Zorro and Zoro search, browse, cancellation, focus, sparse listings, editions and offline navigation');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
