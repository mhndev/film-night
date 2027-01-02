const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={siteVotes,loadFeed,restoreFeeds,restoreOrder,seriesFeeds,shelves,changePage,move,action,go,back,feedKey,
 get view(){return result.join()},get order(){return showOrder},get rows(){return rows},get pos(){return x},
 search(term){q=term;return rankedIDs()},mock(fn){memberPage=fn}}
`);
const a=w.api,name='Iranian series',feed=a.seriesFeeds[name],act=()=>d.activeElement.dataset.act;
const [language,country]=feed.sources;
const card=(id,title,score,votes,kind='series')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/test/">'+title+' (2015)</a></h3>'+score+' از ۱۰ '+(votes?'با '+votes+' رای':'')+'</div>';
const pages=new Map([
 [language(1),card(5290596,'Shahrzad',8,'۱۳ هزار')+card(11,'B',9,'300')+'<a rel="next" href="'+language(2)+'">Next</a>'],
 [language(2),card(12,'C',7,'')+card(13,'Film',8,'۴ میلیون','film')],
 [country(1),card(5290596,'Shahrzad',8,'۱۳ هزار')+card(14,'D',6,'۲۱ هزار')]
]);
(async()=>{
 assert.equal(a.siteVotes('۹٫۴ از ۱۰ با ۱ میلیون و ۲۱۲ هزار رای'),1212000);
 assert.equal(a.siteVotes('8 از 10 با ۲٬۱۳۷ رأی'),2137);
 assert.equal(a.siteVotes('8 از 10'),0);
 assert.match(language(1),/language=1&type=series.*order=votes/);
 assert.match(language(2),/advancedSearch\/2\//);
 assert.equal(country(2),'/archive/series/country/iran/2/');
 w.tizen={};w.setTimeout=fn=>{queueMicrotask(fn);return 1};
 let calls=0;a.mock(async(url,silent)=>{assert(silent);calls++;return pages.get(url)});
 await a.loadFeed(name);
 assert.equal(calls,3);assert.equal(feed.more,false);assert.equal(feed.pages,3);
 assert.equal(a.rows.find(r=>r.name===name).ids.join(),'14,5290596,11,12');
 for(const term of ['شهرزاد','shahrzad','shahezad','shahrezad'])assert(a.search(term).includes('5290596'));
 delete w.tizen;
 a.changePage(2);a.action('filter:5');assert.equal(a.view,'14,5290596,11,12');
 assert.match(d.querySelector('.sortShows').textContent,/Popularity/);
 a.action(act());assert.equal(act(),'sortBy:0');a.move(40);a.action(act());assert.equal(a.view,'11,5290596,12,14');
 a.restoreOrder();assert.equal(a.order,0);
 // Home shows the same order. Left from the first card opens the side menu.
 a.changePage(1);a.go('rail',0,a.rows.findIndex(r=>r.name===name));a.move(37);
 assert.equal(act(),'page:1');a.move(39);assert(act().endsWith(':14')||act().endsWith(':11')||act().startsWith('card:'));
 a.move(39);a.action(act());assert.equal(act(),'play:5290596');a.back();assert(act().endsWith(':5290596'));
 a.shelves[name]=[];a.restoreFeeds();assert.equal(a.shelves[name].length,4);
 w.tizen={};await a.loadFeed(name);assert.equal(calls,3);
 feed.at=Date.now()-8*86400000;
 const saved=w.localStorage.getItem('FN2'+a.feedKey(name));
 a.mock(async url=>pages.get(url).replace('advancedSearch/2/','advancedSearch/3/'));
 await a.loadFeed(name);assert(feed.error);assert.equal(w.localStorage.getItem('FN2'+a.feedKey(name)),saved);
 console.log('Verified Persian and Iran union, votes, bilingual aliases, separate order, cache and navigation');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
