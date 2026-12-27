const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;
w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
let fail=true,requests=[],released=0,hits=new Map(),pause;
w.fetch=async()=>{throw Error('offline')};
w.URL.createObjectURL=()=> 'blob:test';
w.URL.revokeObjectURL=()=>released++;
w.HTMLImageElement.prototype.decode=async function(){Object.defineProperty(this,'naturalWidth',{value:720})};
w.IntersectionObserver=class {
 constructor(fn){this.fn=fn}
 observe(target){this.fn([{target,isIntersecting:true}])}
 disconnect(){}
 unobserve(){}
};
w.download=async url=>{
 requests.push(url);
 if(pause)await pause;
 if(fail||url.includes('image.tmdb.org'))throw Error('unavailable');
 return {size:100}
};
w.hits=hits;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
 thumbnail=window.download;
 posterCache.read=async key=>window.hits.get(key);
 posterCache.write=async (key,blob,source)=>window.hits.set(key,{blob,source});
 window.api={details,films,showPosters,showSource,artFor};
`);
const {details,films,showPosters,showSource,artFor}=w.api;
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const cover=()=>d.querySelector('.cover');
(async()=>{
 await tick();requests=[];
 const shows=Object.values(films).filter(f=>!f.remote&&f.kind==='series');
 assert.equal(shows.length,37);
 for(const {id} of shows){
  assert(fs.existsSync('app/'+artFor(id)));
  for(const url of showPosters[id]){
   assert(showSource(url));assert.match(url,/^https:/);assert.equal(new URL(url).search,'')
  }
 }
 assert.equal(shows.filter(f=>showPosters[f.id].length).length,36);
 details('25235');await tick();
 assert.equal(cover().getAttribute('src'),'art/25235.webp');
 assert.equal(d.activeElement.dataset.act,'play:25235');
 fail=false;requests=[];details('25235');await tick();
 assert.equal(requests.length,2);
 assert.equal(cover().dataset.source,'TVmaze');
 assert.equal(released,1);
 fail=true;requests=[];details('25235');await tick();
 assert.equal(requests.length,0);assert.equal(cover().dataset.source,'TVmaze');
 let resume;pause=new Promise(done=>resume=done);fail=false;
 details('24614');await tick();details('56442');resume();await tick();
 assert.equal(cover().getAttribute('src'),'art/56442.webp');
 films['99999999']={kind:'series',remote:true,id:'99999999',name:'A & B <C>',image:'https://example.test/error.jpg'};
 details('99999999');cover().dispatchEvent(new w.Event('error'));
 assert.match(cover().src,/^data:image\/svg\+xml/);
 assert(decodeURIComponent(cover().src).includes('A &amp; B &lt;C&gt;'));
 console.log('Verified poster coverage, outage fallback, cache hits, focus, stale requests and escaped title cards');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
