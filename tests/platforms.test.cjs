const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {JSDOM}=require('jsdom');
const {destination,client}=require('../platforms/webos/service/provider.js');
const appId='io.github.mhndev.filmnight';
const src=fs.readFileSync('app/platform.js','utf8');
function runtime(target,globals={}){
 const {window:w}=new JSDOM('<html data-platform="'+target+'"></html>',{runScripts:'outside-only'});
 Object.assign(w,globals);
 w.eval(src+'\nwindow.api=tvPlatform');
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
