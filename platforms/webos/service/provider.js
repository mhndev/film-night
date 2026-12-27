'use strict';
// This service has no listening socket. Only the matching app can use its session.
const origin='https://lisa.andrei-tarkovsky.net';
const appId='io.github.mhndev.filmnight';
function destination(sender,path,body){
 if(sender!==appId||typeof path!=='string'||!/^\/(?!\/)/.test(path)||/[\\\r\n]/.test(path))
  throw Error('Invalid request');
 const url=new URL(path,origin);
 if(url.origin!==origin||url.username||url.password||url.hash)throw Error('Invalid address');
 if(body!=null&&(typeof body!=='string'||body.length>8192||path!=='/user/login/'))throw Error('Invalid form');
 return url
}
function client(https,jar){
 function read(url,form,remaining=4){
  return new Promise((resolve,reject)=>{
   const headers={Accept:'text/html, application/json, text/plain'};
   const cookie=jar.getCookieStringSync(url.href);
   if(cookie)headers.Cookie=cookie;
   if(form!=null)headers['Content-Type']='application/x-www-form-urlencoded';
   const request=https.request(url,{method:form!=null?'POST':'GET',headers},response=>{
    response.on('error',reject);
    try{
     for(const c of response.headers['set-cookie']||[])jar.setCookieSync(c,url.href,{ignoreError:true});
     if(response.statusCode!==200){
      response.resume();
      const redirect=response.headers.location;
      if(response.statusCode>=300&&response.statusCode<400&&redirect&&remaining>0){
       const next=new URL(redirect,url);
       if(next.origin===origin&&!next.username&&!next.password)return resolve(read(next,null,remaining-1))
      }
      return reject(Error('Page unavailable'))
     }
     let size=0;
     const chunks=[];
     response.on('data',chunk=>{
      size+=chunk.length;
      if(size>4000000){response.destroy(Error('Response too large'));return}
      chunks.push(chunk)
     });
     response.on('end',()=>resolve(Buffer.concat(chunks).toString('utf8')))
    }catch(error){response.destroy();reject(error)}
   });
   request.setTimeout(14000,()=>request.destroy(Error('Site timeout')));
   request.on('error',reject);
   request.end(form||undefined)
  })
 }
 return async(sender,payload)=>read(destination(sender,payload.path,payload.body),payload.body)
}
module.exports={destination,client};
