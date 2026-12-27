const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
 window.api={loadFeed,restoreFeeds,seriesFeeds,shelves,changePage,move,action,go,back,feedKey,
  get result(){return result},get rows(){return rows},get x(){return x},
  mock(fn){memberPage=fn}}
`);
const a=w.api,pop='Popular series',recent='New series';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const dates=Date.now();
let calls=0;
function archive(url,independent){
 assert(independent);calls++;
 const prefix=url.includes('playlist')?a.seriesFeeds[pop].base:a.seriesFeeds[recent].base;
 const n=Number(url.slice(prefix.length).replace('/',''))||1;
 const start=(prefix.includes('playlist')?8000000:8500000)+(n-1)*8;
 const card=(id,kind='series')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/sample/">Show '+id+' (2025)</a></h3><img src="/img/'+id+'.webp"></div>';
 return card(start)+Array.from({length:8},(_,i)=>card(start+i)).join('')+card(9000000,'film')+
  (n<(prefix.includes('playlist')?13:8)?'<a rel="next" href="'+prefix+(n+1)+'/">Next</a>':'')
}
(async()=>{
 w.tizen={};w.setTimeout=fn=>{queueMicrotask(fn);return 1};a.mock(archive);
 assert.equal(a.shelves[pop].length,8);
 await Promise.all([a.loadFeed(pop),a.loadFeed(pop),a.loadFeed(recent)]);
 assert.equal(calls,18);
 assert.equal(a.shelves[pop].length,104);assert.equal(a.shelves[recent].length,40);
 assert.equal(a.shelves[recent][0],'8500000');assert.equal(a.shelves[pop][81],'8000081');
 const row=a.rows.findIndex(r=>r.name===pop);
 assert.equal(a.rows[row].ids.length,104);
 a.go('rail',26,row);a.move(39);
 const focused=d.activeElement.dataset.act;
 await tick();
 assert.equal(a.rows[row].ids.length,104);assert.equal(d.activeElement.dataset.act,focused);
 a.seriesFeeds['Iranian series'].at=Date.now();
 a.changePage(2);assert.equal(new Set(a.result).size,a.result.length);
 a.action('filter:2');a.go('grid',28);a.move(40);
 const id=a.result[a.x];await tick();
 assert.equal(a.result.length,56);assert.equal(a.result[a.x],id);
 assert.equal(d.activeElement.dataset.act,'card:35:'+id);
 await a.loadFeed(recent,true);assert.equal(a.result.length,64);
 assert.equal(a.seriesFeeds[recent].more,false);
 assert.equal(d.querySelector('#showCount').textContent,'64 shows');
 a.shelves[recent]=[];a.restoreFeeds();assert.equal(a.shelves[recent].length,64);
 const old=calls;await a.loadFeed(recent);assert.equal(calls,old);
 const stored=w.localStorage.getItem('FN2'+a.feedKey(recent));
 a.seriesFeeds[recent].at=dates-7*3600000;
 a.mock(async()=>'<input name="password">');
 await a.loadFeed(recent);assert.equal(a.shelves[recent].length,64);
 assert.equal(w.localStorage.getItem('FN2'+a.feedKey(recent)),stored);
 assert.equal(a.seriesFeeds[recent].error,true);
 a.seriesFeeds[recent].retry=0;
 a.mock(async url=>archive(url,true).replace('new-tv-show/2/','other/2/'));
 await a.loadFeed(recent);assert.equal(a.seriesFeeds[recent].error,true);
 assert.equal(a.shelves[recent].length,64);
 console.log('Verified live feeds, paging, deduplication, navigation, focus, cached restart, stale refresh and bad links');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
