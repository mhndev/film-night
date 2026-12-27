'use strict';
const tvPlatform=createTVPlatform({
 keys:{461:10009,179:10252},
 connect(){
  return {
   send(request,finish){
    const bridge=new window.WebOSServiceBridge();
    bridge.onservicecallback=data=>{
     bridge.onservicecallback=null;
     try{finish(JSON.parse(data))}catch(_){finish()}
    };
    bridge.call('luna://io.github.mhndev.filmnight.pages/request',JSON.stringify(request));
    return ()=>{
     if(!bridge.onservicecallback)return;
     bridge.onservicecallback=null;
     try{bridge.cancel()}catch(_){}
    }
   }
  }
 },
 exit:()=>window.webOSSystem?.platformBack?window.webOSSystem.platformBack():window.close()
});
