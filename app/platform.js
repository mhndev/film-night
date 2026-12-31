'use strict';
// The build includes one local adapter. No plugin code is loaded from the network.
function createTVPlatform(adapter){
 const actions={MediaPlayPause:10252,MediaPlay:415,MediaPause:19,MediaStop:413,
  MediaRewind:412,MediaFastForward:417,GoBack:10009,BrowserBack:10009,Escape:27,Enter:13,
  ArrowLeft:37,ArrowRight:39,ArrowUp:38,ArrowDown:40};
 const pending=new Map();
 let serial=0,linked='',openLink=null;
 function receive(data){
  try{
   const reply=JSON.parse(data);
   if(typeof reply.join==='string'){if(openLink)openLink(reply.join);else linked=reply.join;return}
   pending.get(reply.id)?.(reply)
  }catch(_){}
 }
 const transport=adapter.connect?.(receive);
 function page(path,body,signal){
  const id=++serial;
  let abort;
  const promise=new Promise((resolve,reject)=>{
   let dispose;
   const finish=reply=>{
    if(!pending.delete(id))return;
    clearTimeout(timer);
    signal?.removeEventListener('abort',abort);
    dispose?.();
    if(reply?.returnValue===true&&typeof reply.text==='string')resolve(reply.text);
    else if(reply?.reason==='HTTP 429')reject(Object.assign(Error('Too many requests'),{limited:true}));
    else reject(Error('Could not load the movie page on this TV. Check the connection and try again.'+(/^[\w .-]{1,60}$/.test(reply?.reason||'')?'  •  '+reply.reason:'')))
   };
   abort=()=>finish();
   const timer=setTimeout(abort,19000);
   pending.set(id,finish);
   if(signal?.aborted)return abort();
   signal?.addEventListener('abort',abort,{once:true});
   try{
    dispose=transport.send({id,path,body:body||null},finish);
    if(!pending.has(id))dispose?.()
   }catch(_){finish()}
  });
  return {promise,abort}
 }
 function key(e){
  const mapped=adapter.keys?.[e.keyCode];
  if(mapped!==undefined)return mapped;
  return Object.prototype.hasOwnProperty.call(actions,e.key)?actions[e.key]:e.keyCode
 }
 function register(){
  for(const name of Object.keys(actions).filter(k=>k.startsWith('Media'))){
   try{adapter.registerKey?.(name)}catch(_){}
  }
 }
 return Object.freeze({
  target:adapter.target||document.documentElement?.dataset?.platform,
  connected:adapter.connected||(()=>true),key,register,page,nativePages:!!transport,
  exit:()=>adapter.exit(transport),
  // An invitation can arrive before the app is ready for it.
  onLink(open){openLink=open;if(linked){const code=linked;linked='';open(code)}},
  hosted:!!adapter.hosted,
  mediaCookies:adapter.mediaCookies!==false,
  picture:adapter.picture||(url=>url),shrinks:!!adapter.picture,
  animatePreview:adapter.animatePreview||(()=>false),
  introduceSync:adapter.introduceSync||(()=>false)
 })
}
