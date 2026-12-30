const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={liveFeeds,films,shelves,allShows,allMovies,loadFeed,restoreFeeds,restoreOrder,changePage,move,action,go,back,feedKey,publishFeed,
 get view(){return result},get rows(){return rows},get pos(){return x}, get ord(){return movieOrder},get series(){return iranianOrder},
 search(term){q=term;return rankedIDs()},mock(fn){memberPage=fn}}
`);
const a=w.api,name='Iranian movies',feed=a.liveFeeds[name],act=()=>d.activeElement.dataset.act;
const [path]=feed.sources;
const card=(id,votes,year,kind='film')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/test/">Film '+id+' ('+year+')</a></h3>7 از ۱۰ '+(votes?'با '+votes+' رای':'')+'</div>';
function contents(n){
 const id=8000000+n*8;
 return Array.from({length:8},(_,i)=>card(n===1&&!i?33212:id+i,i||n!==25?5000-n*10-i:0,1990+n)).join('')+
  card(999997,9000,2020,'series')+card(33212,4990,1991)+(n<25?'<a rel="next" href="'+path(n+1)+'">Next</a>':'')
}
(async()=>{
 assert.match(path(1),/country=1&language=all&type=film.*order=votes/);
 assert.equal(feed.sources.length,1);
 w.tizen={};w.setTimeout=fn=>{queueMicrotask(fn);return 1};
 let calls=[],interrupt=true;
 a.mock(async(url,silent)=>{
  assert(silent);const n=Number(url.match(/advancedSearch\/(\d+)/)?.[1])||1;
  calls.push(n);
  if(interrupt&&n===22)throw Error('Offline');
  return contents(n)
 });
 await a.loadFeed(name);
 assert(feed.error&&feed.more);assert.equal(feed.pages,20);assert.equal(a.shelves[name].length,160);
 feed.pending=null;a.shelves[name]=[];a.restoreFeeds();
 assert.equal(a.shelves[name].length,160);
 calls=[];interrupt=false;await a.loadFeed(name);
 assert.deepEqual(calls,[21,22,23,24,25]);assert(!feed.error&&!feed.more);
 assert.equal(a.shelves[name].length,200);assert.equal(new Set(a.shelves[name]).size,200);
 assert(!a.shelves[name].includes('999997'));assert(!a.allShows().includes('33212'));assert(a.allMovies().includes('33212'));
 assert(a.search('جدایی').includes('33212'));assert(a.search('').includes('8000200'));
 delete w.tizen;a.changePage(3);a.action('filter:4');
 assert.equal(a.view[0],'33212');assert.equal(a.view.at(-1),'8000200');
 assert.match(d.querySelector('#showCount').textContent,/200 movies.*Popularity/);
 a.action(act());assert.equal(act(),'sortBy:0');a.move(40);a.move(40);a.action(act());
 assert.equal(a.films[a.view[0]].year,'2015');a.restoreOrder();assert.equal(a.ord,2);assert.equal(a.series,0);
 a.go('grid',105);a.move(40);
 assert.equal(a.pos,112);assert.equal(d.querySelectorAll('.grid button').length,84);
 const id=a.view[112];assert.equal(act(),'card:112:'+id);
 a.action(act());assert.equal(act(),'play:'+id);a.back();assert.equal(act(),'card:112:'+id);
 a.changePage(1);const j=a.rows.findIndex(r=>r.name===name);
 a.go('rail',0,j);a.move(37);assert.equal(act(),'page:1');a.move(39);assert.equal(act(),'card:'+j+'-0:'+a.rows[j].ids[0]);
 a.go('nav',0);a.action('page:3');a.action('filter:4');a.action(act());assert.equal(act(),'sortBy:2');a.action('sortBy:0');a.changePage(1);
 a.go('rail',157,j);const selected=act();a.action(selected);a.back();assert.equal(act(),selected);
 assert(d.querySelectorAll('.rail')[j].querySelectorAll('button').length<=35);
 w.tizen={};calls=[];await a.loadFeed(name);assert.equal(calls.length,0);
 const key='FN2'+a.feedKey(name),saved=w.localStorage.getItem(key);
 feed.at=Date.now()-8*86400000;
 a.mock(async()=>contents(1).replace('advancedSearch/2/','advancedSearch/3/'));
 await a.loadFeed(name);assert(feed.error);assert.equal(w.localStorage.getItem(key),saved);
 assert.equal(a.shelves[name].length,200);
 console.log('Verified Iran movie filter, resume, separate sorting, search, bounded posters and deep focus');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
