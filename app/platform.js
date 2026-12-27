'use strict';
// Target names are injected by the packager, never by a URL or user input.
const tvPlatform=(()=>{
 const target=document.documentElement?.dataset?.platform||(window.tizen?'samsung':'preview');
 const android=['android','fireos'].includes(target),lg=target==='webos';
 const actions={MediaPlayPause:10252,MediaPlay:415,MediaPause:19,MediaStop:413,
  MediaRewind:412,MediaFastForward:417,GoBack:10009,BrowserBack:10009,Escape:27,Enter:13,
  ArrowLeft:37,ArrowRight:39,ArrowUp:38,ArrowDown:40};
 const pending=new Map();
 let port,serial=0;
 // The Android host sends a channel only to the exact packaged page origin.
 if(android)window.addEventListener('message',event=>{
  if(port||event.data!=='FilmNight/1'||event.source||event.ports?.length!==1)return;
  port=event.ports[0];
  port.onmessage=({data})=>{
   try{
    const reply=JSON.parse(data);
    pending.get(reply.id)?.finish(reply)
   }catch(_){}
  };
  for(const entry of pending.values())entry.send()
 });
 function page(path,body,signal){
  const id=++serial;
  let abort;
  const promise=new Promise((resolve,reject)=>{
   let bridge;
   const finish=reply=>{
    if(!pending.delete(id))return;
    clearTimeout(timer);
    signal?.removeEventListener('abort',abort);
    if(bridge)bridge.onservicecallback=null;
    if(reply?.returnValue===true&&typeof reply.text==='string')resolve(reply.text);
    else reject(Error('Could not load the movie page on this TV. Check the connection and try again.'))
   };
   abort=()=>{try{bridge?.cancel()}catch(_){}finish()};
   const timer=setTimeout(abort,19000);
   function send(){
    try{
     const message=JSON.stringify({id,path,body:body||null});
     if(android)port.postMessage(message);
     else{
      bridge=new window.WebOSServiceBridge();
      bridge.onservicecallback=data=>{try{finish(JSON.parse(data))}catch(_){finish()}};
      bridge.call('luna://io.github.mhndev.filmnight.pages/request',message)
     }
    }catch(_){finish()}
   }
   pending.set(id,{send,finish});
   if(signal?.aborted)return abort();
   signal?.addEventListener('abort',abort,{once:true});
   if(!android||port)send()
  });
  return {promise,abort}
 }
 function key(e){
  if(e.keyCode===461)return 10009;
  if(e.keyCode===179)return 10252;
  return Object.prototype.hasOwnProperty.call(actions,e.key)?actions[e.key]:e.keyCode
 }
 function register(){
  if(!window.tizen)return;
  for(const k of Object.keys(actions).filter(k=>k.startsWith('Media'))){
   try{window.tizen.tvinputdevice.registerKey(k)}catch(_){}
  }
 }
 function exit(){
  if(window.tizen)return window.tizen.application.getCurrentApplication().exit();
  if(android){port?.postMessage(JSON.stringify({exit:true}));return}
  if(lg&&window.webOSSystem?.platformBack)return window.webOSSystem.platformBack();
  if(target==='titan'&&window.SmartTvA_API?.exit)return window.SmartTvA_API.exit();
  if(target!=='preview')window.close()
 }
 return {target,key,register,exit,page,nativePages:android||lg,
  connected:()=>!!window.tizen||android||lg||target==='titan'||target==='web'}
})();
