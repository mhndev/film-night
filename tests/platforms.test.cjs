const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {JSDOM}=require('jsdom');
const {destination,client}=require('../platforms/webos/service/provider.js');
const appId='io.github.mhndev.filmnight';
const targets=require('../platforms/targets.json');
const src=fs.readFileSync('app/platform.js','utf8');
function runtime(target,globals={}){
 const {window:w}=new JSDOM('<html data-platform="'+target+'"></html>',{runScripts:'outside-only'});
 Object.assign(w,globals);
 const adapter=fs.readFileSync(targets[target||'samsung'].adapter,'utf8');
 w.eval(src+'\n'+adapter+'\nwindow.api=tvPlatform');
 return w
}
test('desktop stays offline, Samsung registers keys and hosted TVs can exit',()=>{
 const keys=[];
 const preview=runtime('');
 assert.equal(preview.api.connected(),false);
 const samsung=runtime('',{tizen:{tvinputdevice:{registerKey:k=>keys.push(k)}}});
 samsung.api.register();
 assert.equal(samsung.api.target,'samsung');
 assert(keys.includes('MediaRewind')&&keys.includes('MediaPlayPause'));
 let exited=false;
 const tv=runtime('titan',{SmartTvA_API:{exit:()=>exited=true}});
 assert.equal(tv.api.connected(),true);
 assert.equal(tv.api.nativePages,false);
 assert.equal(tv.api.key({keyCode:461}),10009);
 assert.equal(tv.api.key({keyCode:179}),10252);
 assert.equal(tv.api.key({keyCode:8}),8);
 assert.equal(tv.api.key({key:'ArrowRight'}),39);
 tv.api.exit();
 assert(exited)
});
test('LG calls its private service, handles errors and returns to the launcher',async()=>{
 let exited=false;
 class Bridge {
  call(address,json){
   assert.equal(address,'luna://'+appId+'.pages/request');
   this.onservicecallback(JSON.parse(json).path==='/'?'{"returnValue":true,"text":"page"}':'invalid')
  }
 }
 const {api}=runtime('webos',{WebOSServiceBridge:Bridge,webOSSystem:{platformBack:()=>exited=true}});
 assert.equal(await api.page('/').promise,'page');
 await assert.rejects(api.page('/error').promise);
 api.exit();assert(exited)
});
test('LG service limits forms and redirects to the authorized provider',async()=>{
 const good=(path,body)=>destination(appId,path,body);
 assert.equal(good('/user/login/','form').protocol,'https:');
 assert.throws(()=>destination('other','/'));
 for(const path of ['//example.org','/\\example.org','https://example.org','/\r'])assert.throws(()=>good(path));
 assert.throws(()=>good('/other','form'));
 const {EventEmitter}=require('node:events');
 let calls=0;
 const read=client({request(url,options,cb){
  calls++;
  const request=new EventEmitter();
  request.setTimeout=()=>{};
  request.end=()=>cb(Object.assign(new EventEmitter(),{statusCode:302,headers:{location:'https://example.org/'},resume(){}}));
  return request
 }},{getCookieStringSync(){return ''}});
 await assert.rejects(read(appId,{path:'/'}));
 assert.equal(calls,1)
});
for(const target of ['android','fireos'])test(target+' waits for its own host channel and ignores late replies',async()=>{
 const w=runtime(target),sent=[];
 const port={postMessage:s=>sent.push(JSON.parse(s))};
 const a=w.api.page('/'),b=w.api.page('/title');
 const message=source=>w.dispatchEvent(new w.MessageEvent('message',{source,data:'FilmNight/1',ports:[port]}));
 message(w);assert.equal(sent.length,0);
 message(null);assert.deepEqual(sent.map(r=>r.path),['/','/title']);
 const reply=m=>port.onmessage({data:JSON.stringify({id:m.id,returnValue:true,text:'ok'})});
 b.abort();reply(sent[1]);reply(sent[0]);
 await assert.rejects(b.promise);
 assert.equal(await a.promise,'ok');
 w.api.exit();assert.deepEqual(sent[2],{exit:true})
});
test('tvOS catalog can decode all IDs, titles and aliases from the shared catalog',()=>{
 const data=JSON.parse(execFileSync(process.execPath,['scripts/catalog.cjs']));
 const ids=new Set(data.entries.map(x=>x.id));
 assert(ids.size>100&&ids.size===data.entries.length);
 for(const entry of data.entries){
  for(const field of ['id','title','kind','year','overview','path','art'])assert.equal(typeof entry[field],'string');
  assert(Number.isFinite(entry.rating));
  assert(entry.aliases.every(a=>typeof a==='string'));
  if(entry.art.startsWith('art/'))assert(fs.existsSync('app/'+entry.art))
 }
 assert(data.families.some(f=>f.name.includes('Home Alone')));
 for(const row of [...data.rows,...data.families])assert(row.ids.every(id=>ids.has(id)))
});
test('new hosted targets can use the adapter contract without vendor switches in the core',()=>{
 const w=new JSDOM('<html data-platform="sample">',{runScripts:'outside-only'}).window;
 w.eval(src+'\nwindow.api=createTVPlatform({keys:{999:10009},hosted:true,exit:()=>window.done=true})');
 assert.equal(w.api.key({keyCode:999}),10009);
 assert.equal(w.api.target,'sample');
 w.api.exit();assert(w.done);
 for(const file of ['platform','core','launch','playback','catalog','collections','discovery','sync','feeds']){
  const text=fs.readFileSync('app/'+file+'.js','utf8');
  assert.doesNotMatch(text,/window\.(tizen|SmartTvA_API|webOSSystem|WebOSServiceBridge)|tvPlatform\.target/,file)
 }
});
test('all web adapters load independently, with no deferred requests after cancellation',async()=>{
 for(const [target,spec] of Object.entries(targets)){
  if(!spec.adapter)continue;
  const w=runtime(target,target==='samsung'?{tizen:{}}:{});
  assert.equal(w.api.target,target);
  assert(w.api.connected());
  if(spec.builder==='apk'){
   const pending=w.api.page('/');pending.abort();
   await assert.rejects(pending.promise);
   const sent=[],port={postMessage:s=>sent.push(s)};
   w.dispatchEvent(new w.MessageEvent('message',{data:'FilmNight/1',ports:[port]}));
   assert.equal(sent.length,0)
  }
  w.close()
 }
});
test('native catalog search uses the shared ranking, numeric aliases and typo rules',()=>{
 const json=execFileSync(process.execPath,['scripts/catalog.cjs'],{encoding:'utf8'});
 const search=require('node:vm').runInNewContext(fs.readFileSync('app/core.js','utf8')+'\ncreateCatalogSearch(json)',{json});
 const results=term=>Array.from(search(term));
 assert.deepEqual(results('homealone'),results('Home Alone'));
 assert.equal(results('Home Alone').length,6);
 assert.equal(results('T۲')[0],'23989');
 assert.equal(results('Termintaor')[0],results('Terminator')[0]);
 assert.equal(results('parano').slice(0,8).length,8);
 assert.deepEqual(results('paranormal activities').slice(0,8),results('parano').slice(0,8));
 assert.equal(results('parano 3')[0],'33546');
 assert.deepEqual(results('occean eleven').slice(0,5).sort(),['1309461','20236','20239','20242','35601']);
 assert.equal(results("Ocean's 11 1960")[0],'35601');
 assert.equal(results('ocean 8')[0],'1309461');
 assert.equal(results('spiderman').length,11);
 assert.deepEqual(results('spider man'),results('Spider-Man'));
 assert.equal(results('Spider-Man 2017')[0],'33337');
 assert.equal(results('Seven')[0],'21381');
 assert.equal(results('Rocky')[0],'16067');
 for(const term of ['dr s','dr.st','drstr','doctor st','DR STRANGE'])assert.deepEqual(results(term).slice(0,2),['33242','5677502'],term);
 assert.equal(results('dr str 2')[0],'5677502');
 assert.equal(results('dr sleep')[0],'4617907');
 assert.equal(results('doctor no')[0],'25226');
 assert.deepEqual(results('TMNT').slice(0,11),results('turtle ninja').slice(0,11));
 assert.equal(results('RE 2')[0],'23927');assert.equal(results('TMNT 2014')[0],'20851');
 assert.equal(results('Live Die Repeat')[0],'17629')
});
test('Android hosts load media without cookies and Samsung keeps them',()=>{
 for(const [target,expected] of [['android',false],['fireos',false],['samsung',true]])
  assert.equal(runtime(target,target==='samsung'?{tizen:{}}:{}).api.mediaCookies,expected,target)
});
