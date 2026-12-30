const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={liveFeeds,films,shelves,allShows,allMovies,loadFeed,restoreFeeds,restoreOrder,changePage,move,action,go,back,feedKey,orderLabel,
 get view(){return result},get rows(){return rows},get pos(){return x},
 search(term){q=term;return rankedIDs()},mock(fn){memberPage=fn}}
`);
const a=w.api,classic='Movie classics',animation='Animation',act=()=>d.activeElement.dataset.act;
const c=a.liveFeeds[classic],f=a.liveFeeds[animation];
const drama=a.liveFeeds.Drama,releases=a.liveFeeds['New releases'];
const card=(id,score,kind='film')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/test/">Film '+id+' (2015)</a></h3>'+score+' از ۱۰ با ۳۰۰ رای</div>';
const page=(start,size,next)=>Array.from({length:size},(_,i)=>card(start+i,9-i)).join('')+card(start,9)+card(999997,8,'series')+
 (next?'<a rel="next" href="'+next+'">Next</a>':'');
const catalog=new Map();
for(const [feed,id] of [[c,7000000],[f,7100000],[drama,7300000]]){
 const path=n=>feed.base+(n>1?n+'/':'');
 for(let n=1;n<=13;n++)catalog.set(path(n),page(id+(n-1)*8,n===13?4:8,n<13?path(n+1):''))
}
for(let n=1;n<=25;n++)catalog.set(f.archive(n),page(n===1?7100000:7200000+n*8,8,n<25?f.archive(n+1):''));
for(let n=1;n<=25;n++){
 catalog.set(drama.archive(n),page(n===1?7300000:7500000+n*8,8,n<25?drama.archive(n+1):''));
 catalog.set(releases.archive(n),page(7600000+n*8,8,n<25?releases.archive(n+1):'').replaceAll('(2015)','('+(2000+n)+')'))
}
(async()=>{
 assert(!a.rows.some(row=>row.name==='Dubbed in Persian'));
 a.changePage(3);
 assert.deepEqual([...d.querySelectorAll('.filters button')].map(b=>b.textContent),['All','New releases',classic,animation,'Iranian movies','Drama','Collections']);
 for(const id of ['5744605','5745560','5729853','5735088','5743554','5744265','5744491','5738478'])assert(a.view.includes(id));
 a.changePage(1);
 assert.equal(c.base,'/archive/playlist/show/top-100-classic-movies/');
 assert.equal(f.base,'/archive/playlist/show/top-100-animation-movies/');
 assert.match(f.archive(2),/advancedSearch\/2\/\?genre=3&.*country=all.*type=film.*order=votes/);
 assert.equal(drama.base,'/archive/playlist/show/top-100-drama-movies/');
 assert(drama.archive(1).startsWith('/archive/advancedSearch/?genre=8&'));assert(drama.archive(1).includes('type=film'));
 assert.equal(releases.archive(1),'/archive/category/new-films/');assert.equal(releases.archive(2),'/archive/category/new-films/2/');
 const calls=[];
 w.tizen={};w.setTimeout=fn=>{queueMicrotask(fn);return 1};
 a.mock(async(url,silent)=>{assert(silent);calls.push(url);return catalog.get(url)});
 await a.loadFeed('New releases');await a.loadFeed('Drama');
 assert.equal(a.shelves['New releases'].length,160);assert.equal(a.shelves.Drama.length,258);
 for(const name of ['New releases','Drama']){
  assert(a.liveFeeds[name].more);assert.equal(a.liveFeeds[name].archivePages,20);
  a.shelves[name]=[];a.restoreFeeds();calls.length=0;
  await a.loadFeed(name,true);
  assert.deepEqual(calls,[21,22,23,24,25].map(a.liveFeeds[name].archive));
  assert(!a.liveFeeds[name].more&&!a.liveFeeds[name].error)
 }
 assert.equal(a.shelves['New releases'].length,200);assert.equal(a.shelves.Drama.length,298);
 assert(a.search('7600200').includes('7600200'));assert(a.search('7500200').includes('7500200'));
 delete w.tizen;a.changePage(3);a.action('filter:1');
 assert.equal(a.films[a.view[0]].year,'2025');assert.equal(a.films[a.view.at(-1)].year,'2001');
 a.action(act());assert.equal(act(),'sortBy:2');a.action('sortBy:3');a.restoreOrder();
 assert.equal(a.orderLabel('New releases'),'Oldest');assert.equal(a.orderLabel('Drama'),'IMDb rating');
 a.action('filter:5');a.action(act());assert.equal(act(),'sortBy:1');a.action('sortBy:4');a.restoreOrder();
 assert.equal(a.orderLabel('Drama'),'A–Z');assert.equal(a.orderLabel(animation),'IMDb rating');
 a.changePage(1);w.tizen={};
 const before=a.shelves['New releases'].join();
 releases.at=Date.now()-7*3600000;
 const second=catalog.get(releases.archive(2));catalog.delete(releases.archive(2));
 await a.loadFeed('New releases');assert(releases.error);assert.equal(a.shelves['New releases'].join(),before);
 catalog.set(releases.archive(2),second);releases.retry=0;await a.loadFeed('New releases');
 assert.equal(releases.archivePages,20);assert(!releases.error);
 await a.loadFeed(classic);await a.loadFeed(animation);
 assert(!c.more&&!c.error);assert.equal(c.pages,13);assert.equal(a.shelves[classic].length,108);
 assert(f.more&&!f.error);assert.equal(f.archivePages,20);assert.equal(a.shelves[animation].length,263);
 await a.loadFeed(animation,true);
 assert(!f.more&&!f.error);assert.equal(f.archivePages,25);assert.equal(a.shelves[animation].length,303);
 for(const name of [classic,animation]){
  const ids=a.shelves[name];
  assert.equal(new Set(ids).size,ids.length);
  assert(a.liveFeeds[name].starters.every(id=>ids.includes(id)));
  assert(ids.every(id=>a.films[id].kind==='film'));assert.equal(a.orderLabel(name),'IMDb rating')
 }
 assert(!a.allShows().includes('7200200'));assert(a.allMovies().includes('7200200'));assert(a.search('7200200').includes('7200200'));
 delete w.tizen;a.changePage(3);a.action('filter:2');
 assert.match(d.querySelector('#showCount').textContent,/108 movies.*IMDb rating/);
 assert(a.view.every((id,i)=>!i||(a.films[id].rating||0)<=(a.films[a.view[i-1]].rating||0)));
 a.action(act());assert.equal(act(),'sortBy:1');a.move(40);a.action(act());a.restoreOrder();
 assert.equal(a.orderLabel(classic),'Newest');assert.equal(a.orderLabel(animation),'IMDb rating');
 assert.equal(a.orderLabel('Iranian movies'),'Popularity');
 a.action('filter:3');a.go('grid',186);
 const selected=act();assert.match(selected,/^card:186:/);a.action(selected);a.back();assert.equal(act(),selected);
 assert.equal(d.querySelectorAll('.grid button').length,84);
 a.changePage(1);const j=a.rows.findIndex(r=>r.name===animation);
 a.go('rail',160,j);const poster=act();a.action(poster);a.back();assert.equal(act(),poster);
 assert(d.querySelectorAll('.rail')[j].querySelectorAll('button').length<=35);
 a.go('rail',0,j);a.move(37);assert.equal(act(),'page:1');a.move(39);assert.equal(act(),'card:'+j+'-0:'+a.rows[j].ids[0]);
 w.tizen={};calls.length=0;
 a.shelves[animation]=[];a.restoreFeeds();await a.loadFeed(animation);
 assert.equal(calls.length,0);assert.equal(a.shelves[animation].length,303);
 const key='FN2'+a.feedKey(animation),saved=w.localStorage.getItem(key);
 f.at=Date.now()-25*3600000;
 catalog.set(f.archive(2),page(7400000,8,f.archive(4)));
 await a.loadFeed(animation);
 assert(f.error);assert.equal(w.localStorage.getItem(key),saved);assert.equal(a.shelves[animation].length,303);
 console.log('Verified movie charts, archive paging, retained picks, search, separate sort, deep focus and saved results');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
