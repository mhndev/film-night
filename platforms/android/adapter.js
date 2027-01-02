'use strict';
// Android TV and Fire OS use the same WebMessagePort protocol.
const tvPlatform=createTVPlatform({
 keys:{179:10252},
 mediaCookies:false,
 // The app resizes large artwork before the page decodes it.
 picture:(url,width)=>'/shrink/'+width+'/'+encodeURIComponent(url),
 connect(receive){
  let port;
  const queue=new Map();
  function attach(event){
   if(port||event.data!=='FilmNight/1'||event.source||event.ports?.length!==1)return;
   port=event.ports[0];
   window.removeEventListener('message',attach);
   port.onmessage=({data})=>receive(data);
   for(const message of queue.values())port.postMessage(message);
   queue.clear()
  }
  window.addEventListener('message',attach);
  return {
   send(request){
    const message=JSON.stringify(request);
    if(port)port.postMessage(message);else queue.set(request.id,message);
    return ()=>queue.delete(request.id)
   },
   exit(){if(port)port.postMessage('{"exit":true}');else queue.set('exit','{"exit":true}')}
  }
 },
 exit:transport=>transport.exit()
});
