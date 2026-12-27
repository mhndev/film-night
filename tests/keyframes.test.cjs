const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
let now=0,drew=0,disposed=0,closed=0,release,requests=[];
w.performance.now=()=>now;w.setInterval=()=>1;
w.HTMLMediaElement.prototype.load=w.HTMLMediaElement.prototype.pause=()=>{};
w.HTMLMediaElement.prototype.play=()=>Promise.resolve();
w.HTMLCanvasElement.prototype.getContext=()=>({fillRect(){},drawImage(){drew++}});
w.Hls=class {
 static isSupported(){return true}
 static Events={};
 levels=[{details:{live:false,fragments:[0,1,2].map(n=>({start:n*100,duration:100,url:'https://example.test/'+n,byteRange:[]}))}}];
 currentLevel=0;
 on(){}loadSource(){}attachMedia(){}destroy(){}
};
w.Mediabunny={
 BufferSource:class{},UrlSource:class{},Input:class{
  async getPrimaryVideoTrack(){return {getDecoderConfig:async()=>({codec:'avc1.42001f'}),getFirstTimestamp:async()=>5}}
  dispose(){disposed++}
 },
 EncodedPacketSink:class{
  async getKeyPacket(timestamp){return {timestamp,toEncodedVideoChunk(){return {}}}}
 }
};
w.EncodedVideoChunk=class{};
w.VideoDecoder=class{
 constructor(init){this.init=init}
 configure(config){assert.equal(config.hardwareAcceleration,'prefer-software')}
 decode(){this.init.output({displayWidth:640,displayHeight:360,close(){closed++}})}
 async flush(){}
 close(){this.state='closed'}
};
w.fetch=async(url,options)=>{
 requests.push([url.pathname,options]);
 if(url.pathname==='/1')await new Promise(r=>release=r);
 return {ok:true,headers:new Map(),arrayBuffer:async()=>new ArrayBuffer(8)}
};
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={startVideo,beginSeek,finishSeek,cancelPlayback,tick:t=>seekPosition(seeking,t),
 get main(){return movie},get shot(){return seeking?.shot},get stream(){return stream}};
`);
const a=w.api,wait=()=>new Promise(r=>setImmediate(r));
const card=()=>d.querySelector('#seekCard'),ready=()=>d.querySelector('#seekImage.ready');
(async()=>{
 a.startVideo('https://example.test/video.m3u8','Sample','');
 Object.defineProperty(a.main,'duration',{value:300});
 assert(d.body.classList.contains('watching'));a.beginSeek(39);
 const tick=async t=>{now=t;a.tick(now);await wait()};
 await tick(500);assert(ready());assert.equal(a.shot.frameTime,10);
 assert.equal(d.querySelectorAll('video').length,1);assert.equal(drew,1);
 assert.equal(a.shot.canvas.parentNode,ready());assert.equal(requests[0][1].credentials,'omit');
 await tick(2000);assert.equal(requests.length,1);assert.equal(drew,2);
 await tick(4000);assert(a.shot.pending);assert.equal(requests.length,2);
 const signal=requests[1][1].signal;
 await tick(4300);assert.equal(requests.length,2);
 a.finishSeek(false);assert(signal.aborted);release();await wait();
 assert(!ready()&&card().hidden);assert.equal(drew,2);assert.equal(closed,2);
 assert.equal(disposed,1);assert(!d.querySelector('canvas'));assert.equal(a.main.currentTime,0);
 a.stream.levels[0].details.fragments[0].encrypted=true;
 a.beginSeek(39);await tick(4800);
 assert(card().classList.contains('anchored'));assert.equal(requests.length,2);
 assert(!d.querySelector('canvas'));assert(a.shot.video.muted);
 a.cancelPlayback();assert(!d.body.classList.contains('watching'));assert(!card().classList.contains('anchored'));
 console.log('Verified canvas ownership, keyframe offsets, buffering, cancellation, stale completion and stationary fallback');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
