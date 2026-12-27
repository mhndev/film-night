const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
let time=0;
w.performance.now=()=>time;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.HTMLMediaElement.prototype.load=function(){};
w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};
w.HTMLMediaElement.prototype.pause=function(){};
w.eval(js+`
window.api={startVideo,beginSeek,finishSeek,cancelPlayback,
 tick:t=>seekPosition(seeking,t),get main(){return movie},
 get shot(){return seeking?.shot},get stream(){return stream}};
`);
const a=w.api,card=()=>d.querySelector('#seekCard'),box=()=>d.querySelector('#seekImage');
const set=(v,p)=>Object.keys(p).forEach(k=>Object.defineProperty(v,k,{configurable:true,value:p[k]}));
function start(hls=false){
 a.startVideo(hls?'https://example.test/a.m3u8':'test.mp4','Preview','');
 set(a.main,{duration:3600,videoWidth:1920,videoHeight:1080,paused:true});
 a.main.currentTime=900
}
const tick=ms=>{time+=ms;a.tick(time)};
function ready(){
 const v=a.shot.video;
 set(v,{duration:3600,readyState:2,seeking:false});v.onloadedmetadata();v.onseeked();
 assert(v.muted&&v.paused);assert(box().classList.contains('ready'))
}
function cleared(){
 assert.equal(d.querySelectorAll('video').length,1);assert(!box().classList.contains('ready'));
 assert(card().hidden);assert(!d.querySelector('#hud').classList.contains('scrubbing'))
}
start();
a.beginSeek(39);tick(100);assert(!a.shot);a.finishSeek();cleared();assert.equal(a.main.currentTime,910);
a.beginSeek(39);tick(500);ready();const first=a.shot.video,late=first.onseeked;
assert.equal(first.currentTime,920);tick(100);assert.equal(first.currentTime,920);
tick(1400);assert.equal(first.currentTime,950);ready();
assert.equal(parseFloat(card().style.getPropertyValue('--at')),95000/3600);
tick(2000);assert.equal(first.currentTime,1030);ready();assert.equal(a.main.currentTime,910);
tick(2000);ready();assert.equal(a.shot.shown,1190);assert.equal(a.shot.video,first);
assert(!card().hidden&&first.isConnected);a.finishSeek();assert(!first.isConnected);
late();cleared();assert.equal(a.main.currentTime,1190);
a.beginSeek(37);tick(500);ready();assert.equal(a.shot.shown,1180);
a.shot.video.onerror();tick(1600);assert(!a.shot);assert(!card().hidden);
a.finishSeek(false);cleared();assert.equal(a.main.currentTime,1190);
a.beginSeek(37);tick(550);tick(1850);assert(!a.shot);a.finishSeek(false);cleared();
set(a.main,{videoWidth:3840});a.beginSeek(39);tick(2000);assert(!a.shot);a.finishSeek();cleared();
w.Hls=class {
 static isSupported(){return true}
 static Events={};
 constructor(options){this.options=options}
 on(){}
 loadSource(url){this.url=url;this.autoLevelCapping=-1}
 attachMedia(v){this.video=v}
 destroy(){this.destroyed=true}
};
start(true);a.beginSeek(37);tick(2000);
const h=a.shot.hls;assert.equal(h.options.startPosition,860);
assert.equal(h.autoLevelCapping,0);assert.equal(h.url,a.stream.url);
assert.notEqual(h,a.stream);assert.notEqual(h.video,a.main);
ready();tick(2000);assert.equal(a.shot.target,780);a.finishSeek();
assert(h.destroyed);assert(!a.stream.destroyed);cleared();assert.equal(a.main.currentTime,780);
// The fastest interval advances 640 media seconds per real second. Verify the
// picture keeps changing away from the endpoints, with one reader per hold.
for(const [key,dir] of [[37,-1],[39,1],[412,-1],[417,1]]){
 a.main.currentTime=1800;a.beginSeek(key);tick(500);ready();
 const reader=a.shot.hls;
 for(const [delta,speed,distance] of [[1500,2,40],[2000,4,120],[2000,8,280],[2000,16,600],[2000,32,1240]]){
  tick(delta);ready();
  assert.equal(a.shot.hls,reader);assert(!reader.destroyed);
  assert.equal(a.shot.shown,1800+dir*distance);
  assert(d.querySelector('#seekBadge').textContent.includes(speed+'×'));
  assert.equal(a.main.currentTime,1800);assert(!card().hidden)
 }
 tick(300);const pending=a.shot.target;tick(300);assert.equal(a.shot.target,pending);
 ready();tick(100);assert.equal(a.shot.target,1800+dir*1688);
 a.finishSeek();assert(reader.destroyed);cleared();assert.equal(a.main.currentTime,1800+dir*1688)
}
w.tizen={};a.beginSeek(37);tick(500);const last=a.shot.hls,v=a.shot.video;
let plays=0,stopped=false;
v.play=()=>{assert(v.muted);plays++;return Promise.resolve()};v.pause=()=>{stopped=true};
ready();assert.equal(plays,1);
a.cancelPlayback();assert(last.destroyed&&stopped);cleared();
console.log('Verified forward and reverse previews through 32×, timing, position, mute, isolation, fallback, cancellation, HLS cap and release');
w.close();
