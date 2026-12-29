const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict'),test=require('node:test');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const scripts=[...read('index.html').matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/min\.js$/.test(f)).map(read).join('\n');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function app(){
 const w=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true}).window;
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};
 // Answer page requests through the same XHR path the hosted builds use.
 w.eval(`window.hits=[];window.answer=200;window.XMLHttpRequest=class{open(m,u){this.url=u}setRequestHeader(){}abort(){}
  send(){hits.push(this.url);setTimeout(()=>{this.status=window.answer;this.responseURL=this.url;this.responseText='page';this.onload()},1)}};`);
 w.eval(scripts+'\n;window.run=code=>eval(code)');return w
}
test('After a 429 nothing is sent until the pause ends, then the viewer request continues by itself',async()=>{
 const w=app();w.answer=429;
 await assert.rejects(w.run("request('/a',null,true)"),/slow down/);assert.equal(w.hits.length,1);
 assert(w.run('coolUntil-Date.now()')>60000);
 await assert.rejects(w.run("request('/b',null,true)"),/slow down/);assert.equal(w.hits.length,1);
 w.answer=200;w.run("coolUntil=Date.now()+700;busy('Movie')");
 const film=w.run("memberPage('/film')");await wait(60);
 assert.match(w.document.querySelector('.minipanel p').textContent,/Continuing in 1 seconds/);assert.equal(w.hits.length,1);
 assert.equal(await film,'page');assert.equal(w.hits.length,2);
 w.run('coolUntil=Date.now()+700');const cancelled=w.run("memberPage('/film')");w.run('ticket++');
 await assert.rejects(cancelled);assert.equal(w.hits.length,2);w.close()
});
test('Catalog pages are spaced out and a limited page is tried again later',async()=>{
 const w=app();w.run('feedGap=150');
 const all=w.run("Promise.all(['/1','/2','/3'].map(u=>feedPage(u,'x')))");
 await wait(60);assert.equal(w.hits.length,1);await wait(150);assert.equal(w.hits.length,2);
 await all;assert.equal(w.hits.length,3);
 w.answer=429;const late=w.run("feedPage('/4','x')");await wait(250);
 assert.equal(w.hits.length,4);assert.equal(w.run('feedQueue.length'),1);assert.equal(w.run('feedGap'),300);
 w.answer=200;w.run('coolUntil=0;nextFeedAt=0;drainPages()');assert.equal(await late,'page');
 await w.run("request('/film')");const quiet=w.run("feedPage('/5','x')");quiet.catch(()=>{});await wait(400);
 assert.equal(w.hits.length,6,'Sync must stay quiet after a viewer request');w.run('pauseFeeds()');w.close()
});
test('A refused playlist waits and reloads by itself, then gives up after two tries',async()=>{
 const w=app();
 w.eval(`window.loads=[];window.HTMLMediaElement.prototype.pause=window.HTMLMediaElement.prototype.load=()=>{};
 window.Hls=class{static isSupported(){return true}constructor(){this.on2={};this.config={};this.levels=[];this.audioTracks=[];this.subtitleTracks=[]}
  on(e,f){this.on2[e]=f}loadSource(u){loads.push(u)}attachMedia(){}destroy(){}startLoad(){}};
 Hls.Events=new Proxy({},{get:(_,k)=>k});Hls.ErrorDetails={BUFFER_FULL_ERROR:'full'};`);
 const refuse=()=>w.run("stream.on2.ERROR(null,{fatal:true,type:'networkError',details:'manifestLoadError',response:{code:0}})");
 w.run("startVideo(site+'/json/m3u8/master.m3u8','Movie','5738478')");assert.equal(w.loads.length,1);
 for(let n=2;n<4;n++){
  refuse();assert.equal(w.run('modal'),'player');assert.match(w.document.querySelector('#wait').textContent,/Starting in 6\d seconds/);
  await wait(30);assert.equal(w.loads.length,n-1);w.run('coolUntil=0');await wait(560);assert.equal(w.loads.length,n)
 }
 refuse();assert.equal(w.run('modal'),'problem');w.close()
});
