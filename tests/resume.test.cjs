const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
Object.assign(w.HTMLMediaElement.prototype,{play:async()=>{},pause(){},load(){}});
Object.defineProperty(w.HTMLMediaElement.prototype,'duration',{get(){return 1800}});
const show='20922',film='23989';
const seed={ [show]:{at:371.25,duration:1800,episode:'93'},[film]:{at:742,duration:1800,episode:'99'} };
for(const [k,v] of Object.entries({progress:seed,last:[film,show],introducedLists:true}))w.localStorage.setItem('FN2'+k,JSON.stringify(v));
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>!x.includes('.min.')).map(read).join('\n');
w.eval(js+`
window.api={mock(fn){memberPage=fn},get screen(){return modal},get video(){return movie},get saved(){return progress},details,action,
 get view(){return seriesView},get current(){return currentEpisode}};
`);
const a=w.api,act=()=>d.activeElement.dataset.act,tick=()=>new Promise(resolve=>setImmediate(resolve));
const keys=(...keys)=>keys.forEach(keyCode=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode})));
const series='var STREAM = {"main":{"1":{"1":{"id":91}},"3":{"5":{"id":92}}},"dub":{"3":{"5":{"id":93,"title":"Home"}}}}; /stream/91/20922/ /stream/92/20922/ /stream/93/20922/';
const filmPage='/stream/98/23989/?h=1080&lang=original /stream/99/23989/?h=720';
const calls=[];
function serve(path){
 calls.push(path);
 if(path.startsWith('/stream/'))return '<video src="/fixture.mp4"></video>';
 return path.includes('/series/')?series:filmPage
}
(async()=>{
 a.mock(serve);
 keys(39);assert(act().endsWith(':'+show));assert.match(d.querySelector('#info').textContent,/06:11/);
 keys(13);await tick();assert.equal(a.screen,'player');assert.equal(a.current,'93');
 assert.equal(a.view.index,1);assert.equal(calls.length,2);assert.equal(calls[1],'/stream/93/20922/');
 assert.match(d.querySelector('#hud').textContent,/Season 3, episode 5.*Home/);
 a.video.onloadedmetadata();assert.equal(a.video.currentTime,371.25);
 a.video.currentTime=401;keys(10009);assert.equal(a.screen,'');assert.equal(act(),'card:0-0:'+show);
 assert.equal(a.saved[show].at,401);
 keys(39,10252);await tick();assert.equal(a.current,'99');a.video.onloadedmetadata();
 assert.equal(a.video.currentTime,742);keys(10009);assert.equal(act(),'card:0-0:'+film);
 // Explicit season browsing must never be hijacked by Continue watching.
 a.details(show);assert.equal(act(),'continueShow:'+show);keys(39,13);await tick();assert.equal(a.screen,'seasons');keys(10009,10009);
 a.mock(()=>series.replace('/stream/93/20922/',''));keys(39,13);await tick();
 assert.equal(a.screen,'seasons');assert(!a.video);assert.equal(a.saved[show].episode,'93');
 keys(10009,10009);a.mock(()=>'/stream/98/23989/');keys(37,13);await tick();
 assert.equal(a.screen,'problem');assert(!a.video);assert.equal(act(),'back');keys(10009);
 a.mock(()=>{throw Error('offline')});keys(39,13);await tick();assert.equal(act(),'resume:'+show);
 a.mock(serve);keys(13);await tick();assert.equal(a.current,'93');a.video.onloadedmetadata();assert.equal(a.video.currentTime,401);
 keys(10009);
 keys(13);await tick();a.video.onloadedmetadata();a.video.currentTime=0;a.video.onplaying();a.video.onpause();
 assert.match(d.querySelector('#wait').textContent,/start over/);assert(!d.querySelector('#wait').hidden);
 a.video.currentTime=2;keys(10009);assert.equal(a.saved[show].at,401);
 // Resume on the title page returns to that page, not to Home.
 a.details(show);keys(13);await tick();assert.equal(a.screen,'player');assert.equal(a.current,'93');
 keys(10009);assert.equal(a.screen,'episodes');keys(10009,10009,10009);assert.equal(a.screen,'');
 let finish;a.mock(()=>new Promise(r=>finish=r));keys(13,10009);finish(series);await tick();
 assert.equal(a.screen,'');assert(!a.video);
 console.log('Verified one-click episode, cut, movie, timestamp, Back, regular browsing, unavailable versions, retry and cancellation');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
