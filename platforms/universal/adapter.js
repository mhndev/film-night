'use strict';
// One adapter for the Expo app (iOS, iPadOS, Android, Android TV) and the Electron app.
const filmNightHost=(()=>{
 const desktop=window.filmNightDesktop,apple=window.webkit?.messageHandlers?.filmnight;
 const waiting=[];
 let port,receive=()=>{};
 // Android hands over a private message port, as in platforms/android/adapter.js.
 function attach(event){
  if(port||event.data!=='FilmNight/1'||event.source||event.ports?.length!==1)return;
  port=event.ports[0];
  window.removeEventListener('message',attach);
  port.onmessage=({data})=>receive(data);
  for(const message of waiting.splice(0))port.postMessage(message)
 }
 if(apple)window.filmNightReceive=data=>receive(data);
 else if(!desktop)window.addEventListener('message',attach);
 function tell(message){
  if(desktop)return void desktop.send(message).then(reply=>{if(reply)receive(JSON.stringify(reply))},()=>{});
  const text=JSON.stringify(message);
  if(apple)apple.postMessage(text);
  else if(port)port.postMessage(text);
  else waiting.push(text)
 }
 return {tell,listen:callback=>{receive=callback},ownPosters:!!(desktop||apple)}
})();
const tvPlatform=createTVPlatform({
 keys:{179:10252},
 mediaCookies:false,
 connect(receive){
  filmNightHost.listen(receive);
  return {send(request){filmNightHost.tell(request)},exit(){filmNightHost.tell({exit:true})}}
 },
 exit:transport=>transport.exit()
});
// Site posters need the signed-in session, which browsers leave out of image requests.
// Apple and desktop hosts block the direct request. Ask the host for the picture instead.
// Android already answers the original address. Runs before the core's own error handler.
if(filmNightHost.ownPosters)window.addEventListener('error',event=>{
 const image=event.target;
 if(image?.tagName!=='IMG')return;
 const direct='https://lisa.andrei-tarkovsky.net/img/',hosted=new URL('site-img/',location.href).href;
 let next;
 if(image.src.startsWith(direct))next=hosted+image.src.slice(direct.length);
 else if(image.src.startsWith(hosted))next=image.src.replace('/354-519/','/118-173/').replace('/236-346/','/354-519/').replace('/762-1142/','/236-346/');
 if(!next||next===image.src)return;
 event.stopImmediatePropagation();
 image.dataset.triedSite=1;
 image.src=next
},true);
