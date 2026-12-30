'use strict';
// Requests to the movie site. Only the packaged page can ask for them.
const ORIGIN='https://lisa.andrei-tarkovsky.net';
const POSTER=/^\/img\/[0-9]{2,4}-[0-9]{2,4}\/[a-f0-9]{32}\.jpg(\.webp)?$/;
class Refused extends Error{}
function destination(path,body,origin=ORIGIN){
 if(typeof path!=='string'||!/^\/(?!\/)/.test(path)||/[\\\r\n]/.test(path))throw Error('Invalid request');
 const url=new URL(path,origin);
 if(url.origin!==origin||url.username||url.password)throw Error('Invalid address');
 if(body!=null&&(typeof body!=='string'||body.length>8192||path!=='/user/login/'))throw Error('Invalid form');
 return url.href
}
function createSite({net,session,origin=ORIGIN}){
 function read(url,{body=null,limit=4000000}={}){
  return new Promise((resolve,reject)=>{
   const request=net.request({url,method:body==null?'GET':'POST',session,credentials:'include',redirect:'manual',cache:'no-store'});
   let hops=0;
   const stop=error=>{clearTimeout(timer);reject(error);request.abort()};
   const timer=setTimeout(()=>stop(new Refused('timeout')),17000);
   request.on('redirect',(status,method,next)=>{
    let to;try{to=new URL(next)}catch(_){return stop(new Refused('bad redirect'))}
    if(to.origin!==origin||to.username||to.password)return stop(new Refused('redirect '+to.protocol.slice(0,-1)+' '+to.hostname));
    if(++hops>4)return stop(new Refused('redirect loop'));
    request.followRedirect()
   });
   request.on('response',response=>{
    if(response.statusCode!==200)return stop(new Refused('HTTP '+response.statusCode));
    const chunks=[];let size=0;
    response.on('data',chunk=>{size+=chunk.length;if(size>limit)return stop(new Refused('too large'));chunks.push(chunk)});
    response.on('error',stop);
    response.on('end',()=>{clearTimeout(timer);resolve(Buffer.concat(chunks))})
   });
   request.on('error',error=>{clearTimeout(timer);reject(error)});
   if(body!=null)request.setHeader('Content-Type','application/x-www-form-urlencoded');
   request.end(body??undefined)
  })
 }
 // The site's first-visit script stores the display scale here. Its iframe cannot.
 async function rememberDisplay(scale){
  if((await session.cookies.get({url:origin,name:'scr'})).length)return;
  await session.cookies.set({url:origin,name:'scr',value:String(scale),path:'/',secure:origin.startsWith('https'),sameSite:'lax',expirationDate:Date.now()/1000+31536000})
 }
 let pausedUntil=0;
 async function poster(path){
  if(!POSTER.test(path)||Date.now()<pausedUntil)throw Error('Unavailable');
  let bytes;
  try{bytes=await read(origin+path,{limit:3000000})}
  catch(error){if(error.message==='HTTP 429')pausedUntil=Date.now()+65000;throw error}
  // A missing or signed-out poster arrives as status 200 with a few bytes of text.
  const type=bytes.length<101?'':bytes[0]===0xff&&bytes[1]===0xd8?'image/jpeg':bytes.toString('latin1',0,4)==='RIFF'?'image/webp':bytes.toString('latin1',1,4)==='PNG'?'image/png':'';
  if(!type)throw Error('Not a picture');
  return {bytes,type}
 }
 return {
  poster,rememberDisplay,
  async page(path,body){return (await read(destination(path,body,origin),{body})).toString('utf8')}
 }
}
module.exports={ORIGIN,POSTER,Refused,destination,createSite};
