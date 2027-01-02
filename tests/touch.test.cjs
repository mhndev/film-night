// Run: node tests/touch.test.cjs
// Loads the real screens with the touch layer that only phone, tablet and desktop builds include.
const assert=require('node:assert/strict'),fs=require('fs'),{test}=require('node:test'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('app/index.html','utf8');
const js=[...html.matchAll(/<script src="([^"]+)"/g)].filter(m=>!m[1].includes('.min.')).map(m=>fs.readFileSync('app/'+m[1],'utf8')).join('\n;');
const show='20922',ids=Array.from({length:12},(_,i)=>i+1),numbers=from=>Object.fromEntries(ids.map(n=>[n,{id:from+n}]));
const page='<script>var STREAM='+JSON.stringify({main:{1:numbers(0),2:numbers(20)}})+';</script>'+ids.flatMap(n=>[n,n+20]).map(n=>'/stream/'+n+'/'+show+'/').join(' ');
const tick=(ms=5)=>new Promise(r=>setTimeout(r,ms));
function open(t){
 const w=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test'}).window,d=w.document,errors=[];
 t.after(()=>{assert.deepEqual(errors,[]);w.close()});
 w.addEventListener('error',e=>{errors.push(e.message);e.preventDefault()});
 w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLMediaElement.prototype.load=()=>{};
 let paused=true;
 Object.defineProperty(w.HTMLMediaElement.prototype,'paused',{get:()=>paused});
 w.HTMLMediaElement.prototype.pause=()=>{paused=true};w.HTMLMediaElement.prototype.play=async()=>{paused=false};
 w.eval(js+';window.run=code=>eval(code);window.addLayer=code=>eval(code)');
 w.siteHtml=page;w.run("save('introducedLists',true);loadTitles=async()=>{};memberPage=async path=>path.startsWith('/stream/')?'<video src=\"/e.mp4\"></video>':siteHtml;changePage(1)");
 w.filmNightHost={tell(){}};w.addLayer(fs.readFileSync('platforms/universal/touch.js','utf8'));
 const find=at=>typeof at==='string'?d.querySelector(at):at;
 const point=(el,type,x,y)=>el.dispatchEvent(new w.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,pointerType:'touch',isPrimary:true,clientX:x,clientY:y}));
 return {run:w.run,d,$:s=>d.querySelector(s),$$:s=>[...d.querySelectorAll(s)],
  // Distances are in vw, like the page. Slow enough not to count as a flick.
  async swipe(at,dx,dy){
   const u=w.innerWidth/100,el=find(at);point(el,'pointerdown',500,400);
   for(let i=1;i<=10;i++){await tick(12);point(el.isConnected?el:d.body,'pointermove',500+dx*u*i/10,400+dy*u*i/10)}
   await tick(150);point(d.body,'pointerup',500+dx*u,400+dy*u);await tick()
  },
  async tap(at){const el=find(at);point(el,'pointerdown',500,400);point(el,'pointerup',500,400);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));await tick()},
  first(){Object.defineProperty(w.run('movie'),'duration',{value:1200,configurable:true});w.run('movie.onloadedmetadata();movie.onplaying()')}}
}
async function play(a,i=0){a.run(`details('${show}');action('play:${show}')`);await tick();a.run(`showEpisodes(0);action('episode:${i}')`);await tick();a.first();await tick()}

test('Home rows scroll under the finger and the artwork changes the title',async t=>{
 const a=open(t),rail=i=>a.$$('.rail')[i],at=()=>a.run('[y,x]').join();
 assert(a.run('rows[0].ids.length')>4);
 await a.swipe(rail(0),-40,0);assert(a.run('offsets[0]')>0,'a wide row shows four cards, so the fifth needs a scroll');
 await a.swipe(rail(0),60,0);assert.equal(a.run('offsets[0]'),0);
 a.run("go('rail',0,0)");await a.swipe('#info',-14,0);assert.equal(at(),'0,1');
 await a.swipe('#info',0,-12);assert.equal(a.run('y'),1);
 await a.swipe('#info',0,40);assert.equal(a.run('y'),0);assert.equal(a.run('zone'),'rail');
 await a.swipe('#info',-14,0);assert.equal(a.run('zone'),'rail');assert(a.$('#touchBack').hidden,'Home has nothing to go back to')
});
test('The side menu opens, closes and leads to a page with Back',async t=>{
 const a=open(t);
 await a.tap('#top .now');assert.equal(a.run('zone'),'nav');await a.swipe('#info',-14,0);assert.equal(a.run('zone'),'rail');
 a.run('changePage(3)');await tick();assert(!a.$('#touchBack').hidden);
 a.run("go('grid',0)");await a.swipe('.grid',0,30);assert.notEqual(a.run('zone'),'nav','scrolling to the top must not open the menu');
 await a.tap('#touchBack');await tick();assert.equal(a.run('page'),1)
});
test('Episodes slide on the title page and a vertical swipe moves one level',async t=>{
 const a=open(t);
 a.run(`details('${show}');action('play:${show}')`);await tick();
 await a.swipe('.seasonScroll',-45,0);assert.equal(a.run('modal'),'episodes');assert(a.$('.seasonScroll').start>0);
 await a.swipe('.titleInfo',0,40);assert.equal(a.run('modal'),'seasons');
 await a.swipe('.titleInfo',0,40);assert.equal(a.run('modal'),'detail')
});
test('Every player button opens its own panel and a second tap closes it',async t=>{
 const a=open(t);await play(a);
 for(const [i,name] of ['Subtitles','Audio','Quality'].entries()){
  await a.tap(a.$$('.control')[i]);assert(a.run('menuOpen'));assert.equal(a.$('#viewMenu h3').textContent,name);assert(a.$('#touchBar').hidden);
  await a.tap(a.$$('.control')[i]);assert(!a.run('menuOpen'));assert(!a.$('#hud').hidden);assert(!a.run('movie.paused'))
 }
 await a.tap(a.$$('.control')[0]);await a.tap(a.$$('.control')[2]);assert.equal(a.$('#viewMenu h3').textContent,'Quality');
 await a.tap('#touchBack');assert(!a.run('menuOpen'));assert.equal(a.run('modal'),'player')
});
test('A tap in Quality chooses the line under the finger, also below the Load ahead heading',async t=>{
 const a=open(t);await play(a);
 a.run("stream={config:{},levels:[],audioTracks:[],subtitleTracks:[],destroy(){}};save('bufferSeconds',300)");
 await a.tap(a.$$('.control')[2]);
 const lines=a.$$('#viewMenu .settingItem'),choices=a.run('panelOptions(1)');assert.equal(lines.length,choices.length);
 const i=choices.findIndex(c=>c.buffer&&c.value===60);assert(i>0);assert.equal(a.$('.settingHead').nextElementSibling,lines[choices.findIndex(c=>c.buffer)]);
 await a.tap(lines[i]);assert.equal(a.run("read('bufferSeconds',0)"),60);assert(!a.run('menuOpen'))
});
test('The episode row opens by button or swipe and a card starts that episode',async t=>{
 const a=open(t);await play(a);
 await a.tap('[data-touch="episodes"]');assert.equal(a.run('bar'),'episodes');assert(a.$('#touchBar').hidden);
 const time=a.run('movie.currentTime');await a.swipe('#playerRow',-45,0);assert.equal(a.run('movie.currentTime'),time,'sliding the row must not seek');
 assert.doesNotMatch(a.$('.playerCard.focused').textContent,/Now playing/);
 await a.tap('#touchBack');assert.equal(a.run('bar'),'');assert.equal(a.run('modal'),'player');
 await a.swipe('.player video',0,-20);assert.equal(a.run('bar'),'episodes');
 await a.tap('.playerCard[data-at="2"]');await tick();assert.equal(a.run('currentEpisode'),'3');a.first();await tick();
 await a.swipe('.player video',20,0);assert.equal(a.run('movie.currentTime'),10);
 await a.tap(a.$$('.control')[3]);await tick();assert.equal(a.run('currentEpisode'),'4');a.first();await tick();
 await a.tap('#touchBack');assert.equal(a.run('modal'),'episodes')
});
