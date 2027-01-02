const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const read=f=>fs.readFileSync(f,'utf8');
function host(globals={}){
 const {window:w}=new JSDOM('<body><img></body>',{runScripts:'outside-only',url:'https://app.test/index.html'});
 Object.assign(w,globals);
 w.eval(read('app/platform.js')+'\n'+read('platforms/universal/adapter.js')+'\nwindow.api=tvPlatform;window.host=filmNightHost');
 return w
}
test('Android waits for its private port, then sends queued requests',async()=>{
 const w=host(),sent=[],port={postMessage:s=>sent.push(JSON.parse(s))};
 const page=w.api.page('/');
 w.host.tell({watching:true});
 w.dispatchEvent(new w.MessageEvent('message',{source:w,data:'FilmNight/1',ports:[port]}));
 assert.equal(sent.length,0);
 w.dispatchEvent(new w.MessageEvent('message',{data:'FilmNight/1',ports:[port]}));
 assert.deepEqual(sent.map(m=>m.path||m.watching),['/',true]);
 port.onmessage({data:JSON.stringify({id:sent[0].id,returnValue:true,text:'home'})});
 assert.equal(await page.promise,'home');
 assert.equal(w.host.ownPosters,false);assert.equal(w.api.mediaCookies,false)
});
test('Apple and desktop hosts answer by request id and pass on a short reason',async()=>{
 const sent=[],apple=host({webkit:{messageHandlers:{filmnight:{postMessage:s=>sent.push(JSON.parse(s))}}}});
 const page=apple.api.page('/a');
 apple.filmNightReceive(JSON.stringify({id:sent[0].id,returnValue:true,text:'a'}));
 assert.equal(await page.promise,'a');
 apple.api.exit();assert.deepEqual(sent.at(-1),{exit:true});
 const desktop=host({filmNightDesktop:{send:async m=>m.path==='/ok'?{id:m.id,returnValue:true,text:'ok'}:m.path?{id:m.id,reason:'HTTP 429'}:null}});
 assert.equal(await desktop.api.page('/ok').promise,'ok');
 await assert.rejects(desktop.api.page('/busy').promise,e=>e.limited===true)
});
test('blocked site posters go through the host, try other sizes and then use the core fallback',()=>{
 const w=host({filmNightDesktop:{send:async()=>null}}),image=w.document.querySelector('img');
 let core=0;w.document.addEventListener('error',()=>core++,true);
 const fail=()=>{image.dispatchEvent(new w.Event('error'));return image.src};
 const name='/'+'a'.repeat(32)+'.jpg.webp';
 image.src='https://lisa.andrei-tarkovsky.net/img/236-346'+name;
 assert.equal(fail(),'https://app.test/site-img/236-346'+name);
 assert.equal(fail(),'https://app.test/site-img/354-519'+name);
 assert.equal(fail(),'https://app.test/site-img/118-173'+name);
 assert.equal(core,0);fail();assert.equal(core,1);
 image.src='https://example.org/a.jpg';fail();assert.equal(core,2)
});
