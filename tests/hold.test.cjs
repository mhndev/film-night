const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
let w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};w.requestAnimationFrame=()=>1;w.HTMLElement.prototype.scrollIntoView=()=>{};
const js=['library.js','vault.js','platform.js','adapter.js','core.js','playback.js','options.js','catalog.js','sync.js','titles.js','artwork.js','series.js','feeds.js','people.js','stars.js','actors.js','franchises.js','collection-index.js','collections.js','discovery.js','search-index.js','viewers.js','watching.js','screens.js','qr.js','together.js','launch.js'].map(read).join('\n');
w.eval(js+`
popup('player','<div id="viewMenu"></div><div id="caption"><span></span></div><div id="hud"><div id="seekBadge" hidden></div><span id="elapsed"></span><span id="duration"></span><span id="toggle"></span><div id="buffer"></div><div id="sound"></div></div>');
movie={currentTime:1000,duration:3200,paused:false,pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
currentFilm='mock';
stream={levels:[{width:854,height:428},{width:1280,height:640},{width:1920,height:960}],audioTracks:[{name:'One'},{name:'Two'}],currentLevel:0,audioTrack:0,subtitleTracks:[],subtitleTrack:-1};
window.test={movie,stream,setFiles:s=>captionFiles=captionsFromPage(s,site+'/'),mock:data=>{request=async()=>data},cueAt,menuOptions,drawCaptions};
`);
let time=0,timer=null;
w.performance.now=()=>time;
w.setInterval=fn=>{assert.equal(timer,null);timer=fn;return 1};
w.clearInterval=()=>{timer=null};
const video=w.test.movie;
const down=(keyCode,repeat=false)=>d.dispatchEvent(new w.KeyboardEvent('keydown',{keyCode,bubbles:true,repeat}));
const up=keyCode=>d.dispatchEvent(new w.KeyboardEvent('keyup',{keyCode,bubbles:true}));
const advance=ms=>{time+=ms;if(timer)timer()};
const badge=()=>d.querySelector('#seekBadge');
for(const [key,dir] of [[37,-1],[39,1],[412,-1],[417,1]]){
 video.currentTime=1000;video.paused=false;
 down(key);advance(160);up(key);assert.equal(video.currentTime,1000+dir*10);assert(!video.paused);assert(!timer);
 video.currentTime=1000;down(key);
 for(let i=1;i<=50;i++){
  advance(100);down(key,true);
  if(i===10||i===20||i===40)assert(badge().textContent.includes((i===10?1:i===20?2:4)+'×'));
  assert.equal(video.currentTime,1000);
 }
 assert(video.paused);up(key);assert.equal(video.currentTime,1000+dir*200);assert(!video.paused);assert(badge().hidden);assert(!timer);
 advance(3000);assert.equal(video.currentTime,1000+dir*200);
}
for(const [key,dir] of [[37,-1],[39,1],[412,-1],[417,1]]){
 for(const [seconds,rate,distance] of [[1.9,1,38],[2,2,40],[3.9,2,116],[4,4,120],[5.9,4,272],[6,8,280],[7.9,8,584],[8,16,600],[8.1,16,632],[9.9,16,1208],[10,32,1240],[10.1,32,1304],[12,32,2520],[16,32,5080]]){
  video.duration=12000;video.currentTime=6000;video.paused=false;
  down(key);
  for(let n=0;n<seconds*10;n++){advance(100);down(key,true)}
  assert(badge().textContent.split('  ')[1].trim()===rate+'×');assert.equal(video.currentTime,6000);
  up(key);assert.equal(video.currentTime,6000+dir*distance);assert(!timer);assert(!video.paused);
  advance(1000);assert.equal(video.currentTime,6000+dir*distance);
 }
}
video.duration=3200;video.currentTime=600;video.paused=true;down(39);advance(2200);assert(badge().textContent.includes('2×'));up(39);assert.equal(video.currentTime,648);assert(video.paused);
down(37);advance(4200);assert(badge().textContent.includes('4×'));down(39);up(37);advance(800);assert(badge().textContent.includes('1×'));up(39);assert.equal(video.currentTime,528);
video.currentTime=3;down(37);up(37);assert.equal(video.currentTime,0);
video.currentTime=3197;down(39);up(39);assert.equal(video.currentTime,3199.75);
down(40);down(39);assert(!timer);down(13);down(39);assert(!timer);down(10009);down(10009);
down(37);advance(600);w.dispatchEvent(new w.Event('blur'));assert(!timer);assert(video.paused);
console.log('Tap, 1× through 32× timing and cap, both directions, release, paused state, direction reversal, boundaries, menu and focus loss passed');
w.close();
