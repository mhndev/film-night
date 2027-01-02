'use strict';
// Runs the site client inside Electron against a local stand-in. No account or outside request.
const {app,net,session}=require('electron');
const assert=require('node:assert/strict'),http=require('node:http');
const {destination,createSite}=require('../site.js');
app.whenReady().then(async()=>{
 const seen=[],picture=Buffer.concat([Buffer.from([0xff,0xd8]),Buffer.alloc(200)]);
 let origin;
 const server=http.createServer((q,r)=>{
  let body='';q.on('data',c=>body+=c);q.on('end',()=>{
   seen.push({method:q.method,url:q.url,cookie:q.headers.cookie||'',body});
   const go=to=>{r.writeHead(302,{Location:to});r.end()};
   if(q.url==='/user/login/'&&q.method==='POST'){r.writeHead(302,{Location:'/home',...{'Set-Cookie':'sid=abc; Path=/; HttpOnly; SameSite=Lax'}});return r.end()}
   if(q.url==='/away')return go('https://example.org/');
   if(q.url==='/loop')return go('/loop');
   if(q.url==='/busy'){r.writeHead(429);return r.end()}
   if(q.url.startsWith('/img/')){r.writeHead(200);return r.end(/sid=abc/.test(q.headers.cookie||'')?picture:'no')}
   r.end('page '+q.url)
  })
 });
 try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  origin='http://127.0.0.1:'+server.address().port;
  const site=createSite({net,session:session.fromPartition('check'),origin});
  const poster='/img/236-346/'+'a'.repeat(32)+'.jpg.webp';
  await assert.rejects(site.poster(poster),/Not a picture/);
  assert.equal(await site.page('/user/login/','username=a&password=b'),'page /home');
  assert.equal(seen.at(-1).method,'GET');assert.equal(seen.at(-1).body,'');
  await site.rememberDisplay(2);
  assert.equal(await site.page('/next?a=1'),'page /next?a=1');
  assert.match(seen.at(-1).cookie,/sid=abc/);assert.match(seen.at(-1).cookie,/scr=2/);
  assert.equal((await site.poster(poster)).type,'image/jpeg');
  await assert.rejects(site.page('/away'),/redirect https example\.org/);
  await assert.rejects(site.page('/loop'),/redirect loop/);
  await assert.rejects(site.page('/busy'),/^Error: HTTP 429$/);
  await assert.rejects(site.poster('/img/../user/'));
  for(const path of ['//example.org','/\\example.org','https://example.org','/\r',null])assert.throws(()=>destination(path));
  assert.throws(()=>destination('/other','form'));assert.throws(()=>destination('/user/login/','x'.repeat(8193)));
  console.log('Desktop site client: all checks passed')
 }catch(error){console.error(error);process.exitCode=1}
 server.close();app.exit(process.exitCode||0)
});
