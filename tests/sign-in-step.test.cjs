const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict'),test=require('node:test');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const scripts=[...read('index.html').matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/min\.js$/.test(f)).map(read).join('\n');
const plain='<form method="post"><input type="text" name="username"><input type="password" name="password"></form>';
const asks=note=>'<div class="alert alert-danger">'+note+'</div><form method="post"><input type="hidden" name="step" value="2"><input type="text" name="username"><input type="password" name="password"><label>شماره موبایل</label><div><input type="text" name="phone_no"></div></form>';
const tick=()=>new Promise(r=>setTimeout(r,20));
test('Sign-in continues when the site asks for a mobile number',async()=>{
 const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only'}),w=env.window,d=w.document;
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};
 w.eval(scripts+`
;window.sent=[];window.stored=[];window.signedIn=false;
vault.get=async()=>window.stored[0]||null;vault.put=async p=>{window.stored[0]=p};
syncLists=()=>{};afterFeedLogin=()=>{};
request=async(path,body)=>{
 if(!body)return window.signedIn?'<a href="/post/film/123/">x</a>':window.plain;
 window.sent.push(body);const f=new URLSearchParams(body);
 if(!f.get('phone_no'))return window.asks('needs mobile');
 if(f.get('phone_no')!=='0900 000')return window.asks('wrong <b>mobile</b>');
 window.signedIn=true;return window.plain};
window.api={login,submitLogin,refreshLogin,manual:()=>read('manual',false),modal:()=>modal};`);
 w.plain=plain;w.asks=asks;
 const a=w.api,inputs=()=>[...d.querySelectorAll('.login input')],keys=(...kk)=>kk.forEach(k=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode:k})));
 a.login();inputs()[0].value='demo';inputs()[1].value='sample';await a.submitLogin();
 assert.equal(a.modal(),'login');assert.equal(inputs().length,1);
 assert.match(d.querySelector('.login').textContent,/Mobile number/);assert.match(d.querySelector('.login p').textContent,/needs mobile/);
 assert(!d.querySelector('.login').innerHTML.includes('sample'),'Password must stay out of the page');
 keys(13);assert.equal(d.activeElement.tagName,'INPUT');keys(13);assert.equal(d.activeElement.dataset.act,'submit');
 keys(39);assert.equal(d.activeElement.dataset.act,'back');keys(39);assert.equal(d.activeElement.dataset.act,'back');
 inputs()[0].value='1';await a.submitLogin();
 assert.match(d.querySelector('.login p').textContent,/wrong mobile/);assert.equal(w.stored.length,0);
 inputs()[0].value=' 0900 000 ';await a.submitLogin();await tick();
 const last=new URLSearchParams(w.sent.at(-1));
 assert.deepEqual([...last.entries()],[['username','demo'],['password','sample'],['step','2'],['phone_no','0900 000']]);
 assert.deepEqual([...w.stored[0]],['demo','sample']);assert.notEqual(a.modal(),'login');
 // An automatic renewal cannot answer the extra question. Ask the viewer once instead of failing.
 w.signedIn=false;const count=w.sent.length;
 assert.equal(await a.refreshLogin(),false);assert.equal(a.manual(),true);assert.equal(w.sent.length,count+1);
 assert.equal(await a.refreshLogin(),false);assert.equal(w.sent.length,count+1);
 w.close()
});
