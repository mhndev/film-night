// Run: node tests/player.test.cjs
const assert=require('node:assert/strict'),fs=require('fs'),{test}=require('node:test'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('app/index.html','utf8');
const js=[...html.matchAll(/<script src="([^"]+)"/g)].filter(m=>!m[1].includes('.min.')).map(m=>fs.readFileSync('app/'+m[1],'utf8')).join('\n;');
const show='20922',page='<script>var STREAM={"main":{"1":{"1":{"id":1},"2":{"id":2},"3":{"id":3}}},"dub":{"1":{"1":{"id":11},"2":{"id":12},"3":{"id":13}}}};</script>'+[1,2,3,11,12,13].map(n=>'/stream/'+n+'/'+show+'/').join(' ');
function open(t){
 const w=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test'}).window;
 t.after(()=>w.close());
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLMediaElement.prototype.load=()=>{};
 let paused=true;
 Object.defineProperty(w.HTMLMediaElement.prototype,'paused',{get:()=>paused});
 w.HTMLMediaElement.prototype.pause=()=>{paused=true};w.HTMLMediaElement.prototype.play=async()=>{paused=false};
 w.eval(js+';window.run=code=>eval(code)');
 w.siteHtml=page;w.run("save('introducedLists',true);loadTitles=async()=>{};memberPage=async path=>path.startsWith('/stream/')?'<video src=\"/e.mp4\"></video>':siteHtml");
 const d=w.document;
 return {run:w.run,d,text:s=>d.querySelector(s)?.textContent,keys:(...ks)=>ks.forEach(keyCode=>d.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode}))),
  first:()=>{Object.defineProperty(w.run('movie'),'duration',{value:1200,configurable:true});w.run('movie.onloadedmetadata();movie.onplaying()')}}
}
const tick=()=>new Promise(r=>setTimeout(r,5));
async function episode(a,i){a.run(`details('${show}');action('play:${show}')`);await tick();a.run(`showEpisodes(0);action('episode:${i}')`);await tick()}

test('Artwork and title cover the wait, then the player takes over',async t=>{
 const a=open(t),opening=()=>a.d.body.classList.contains('opening');
 a.run(`details('${show}');action('play:${show}')`);assert(opening());assert.equal(a.d.activeElement.dataset.act,'back');
 await tick();assert(!opening(),'the seasons open without the loading screen');
 a.run("showEpisodes(0);action('episode:1')");assert(opening());assert.match(a.text('.openTitle .over'),/Season 1, episode 2|Breaking|·/);
 await tick();assert.equal(a.run('modal'),'player');assert(opening());assert(a.d.querySelector('#hud').hidden);
 a.keys(40);assert(!a.d.querySelector('#hud').hidden,'quality can be changed before the video starts');a.keys(10009);assert(a.d.querySelector('#hud').hidden);
 a.first();assert(!opening());assert(!a.d.querySelector('#hud').hidden);assert.equal(a.text('#duration'),'−20:00');assert.match(a.text('#endsAt'),/^Ends at /);
 a.keys(10009);assert.equal(a.run('modal'),'episodes');assert(!a.d.body.classList.contains('watching'))
});
test('Buttons, episode row and Back close one level at a time',async t=>{
 const a=open(t),bar=()=>a.run('bar');
 await episode(a,0);a.first();
 a.keys(38);assert.equal(bar(),'buttons');assert.equal(a.text('.control.focused'),'Subtitles');
 a.keys(39,39,39,39);assert.equal(a.text('.control.focused'),'Next episode');assert.equal(a.run('seeking'),null);
 a.keys(40);assert.equal(bar(),'episodes');assert.match(a.text('.playerCard.focused'),/Now playing/);
 a.keys(39,39,39);assert.match(a.text('.playerCard.focused'),/03/);
 a.keys(38);assert.equal(bar(),'buttons');a.keys(40,10009);assert.equal(bar(),'');assert.equal(a.run('modal'),'player');
 a.keys(13);assert(a.run('movie.paused'));a.keys(13);assert(!a.run('movie.paused'));
 a.keys(40,13);assert(a.run('menuOpen'));a.keys(10009);assert(!a.run('menuOpen'));assert.equal(bar(),'buttons');a.keys(10009,10009);assert.equal(a.run('modal'),'episodes')
});
test('Choosing another episode keeps the version and a saved position',async t=>{
 const a=open(t);
 a.run(`save('point/${show}/3',{at:300,duration:1200,episode:'3'})`);
 await episode(a,0);
 a.keys(10009,40,13);await tick();assert.equal(a.run('currentEpisode'),'11');a.first();
 a.keys(40,40,39,13);await tick();assert.equal(a.run('currentEpisode'),'12','still dubbed');a.first();
 a.keys(40,40,13);assert.equal(a.run('currentEpisode'),'12');assert.equal(a.run('bar'),'');
 a.keys(40,40,39,13);await tick();assert.equal(a.run('currentEpisode'),'3','the saved version wins');a.first();assert.equal(a.run('movie.currentTime'),300);
 a.keys(40);assert.equal(a.d.querySelectorAll('.control').length,3,'the last episode has nothing after it')
});
test('Next episode starts at once and films have no episode row',async t=>{
 const a=open(t);
 await episode(a,0);a.first();a.keys(40,39,39,39,13);await tick();
 assert.equal(a.run('currentEpisode'),'2');assert.equal(a.run('modal'),'player');assert.equal(a.d.querySelectorAll('video').length,1);
 a.keys(10009);a.run("startVideo('/f.mp4','A film','')");a.first();a.keys(40,40);
 assert.equal(a.run('bar'),'buttons');assert.equal(a.d.querySelectorAll('.control').length,3);assert.equal(a.text('#hud h2'),'A film');a.run('cancelPlayback()')
});
