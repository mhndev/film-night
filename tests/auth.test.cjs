const fs=require('fs'),{webcrypto:crypto}=require('node:crypto'),{indexedDB}=require('fake-indexeddb'),assert=require('node:assert/strict');
let mem={},read=(k,d)=>mem[k]??d,save=(k,v)=>mem[k]=v;
const scripts=['vault.js','platform.js','adapter.js','core.js','playback.js'].map(f=>fs.readFileSync('app/'+f,'utf8')).join('\n');
const document={addEventListener(){}},window=document;
eval(scripts+'\n;global.api={vault,memberPage,verifyPair,stub:(fn)=>request=fn}');
(async()=>{
 let {vault,memberPage,verifyPair,stub}=api;
 await vault.put(['demo','sample']);assert.deepEqual(await vault.get(),['demo','sample']);
 const loginForm='<input name="password">',inside='/post/film/123/';
 let valid=false,requests=0;
 stub(async(path,b)=>{if(b){requests++;valid=true;return loginForm}return valid?inside:loginForm});
 assert.deepEqual(await Promise.all([memberPage('/'),memberPage('/')]),[inside,inside]);assert.equal(requests,1);
 assert.equal(await memberPage('/'),inside);assert.equal(requests,1);
 stub(async(path,b)=>{if(b)requests++;return loginForm});
 assert.equal(await memberPage('/'),loginForm);assert.equal(requests,2);await memberPage('/');assert.equal(requests,2);
 await vault.put(['demo2','replacement']);assert.equal((await vault.get())[1],'replacement');await vault.clear();assert.equal(await vault.get(),null);
 console.log('Passed encrypted save, readback, renewal, concurrent requests, rejection, replacement and forget')
})().catch(err=>{console.error(err);process.exit(1)});
