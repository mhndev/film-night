'use strict';
// Turns touch, mouse and trackpad input into the moves the remote already makes.
// The screens, focus rules and playback stay in app/.
(()=>{
 const root=document.body,unit=()=>innerWidth/100;
 const LEFT=37,UP=38,RIGHT=39,DOWN=40;
 const inside=(at,selector)=>at instanceof Element?at.closest(selector):null;
 const limit=(n,low,high)=>Math.max(low,Math.min(high,n));
 if(matchMedia('(any-pointer:coarse)').matches)root.classList.add('fingers');

 const backButton=document.createElement('button'),bar=document.createElement('div');
 backButton.id='touchBack';backButton.type='button';backButton.tabIndex=-1;backButton.hidden=true;
 backButton.setAttribute('aria-label','Back');
 backButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
 bar.id='touchBar';bar.hidden=true;
 bar.innerHTML=[['back10','−10','Back 10 seconds'],['toggle','','Play or pause'],['next10','+10','Forward 10 seconds'],['audio','Audio','Next audio track'],['menu','CC','Subtitles, quality and audio']]
  .map(([name,text,label])=>'<button type="button" tabindex="-1" data-touch="'+name+'" aria-label="'+label+'">'+text+'</button>').join('');
 root.append(backButton,bar);
 let used=root.classList.contains('fingers');
 // Writing an unchanged attribute would wake the observer below again.
 const show=(el,yes)=>{if(el.hidden===yes)el.hidden=!yes};
 const hudShown=()=>{const el=document.querySelector('#hud');return !!el&&!el.hidden};
 function refresh(){
  const playing=modal==='player';
  show(bar,used&&playing&&!menuOpen&&!seeking&&hudShown());
  show(backButton,used&&!locked&&(playing?menuOpen||hudShown():!!modal||page!==1||zone==='rail'));
  if(!bar.hidden){
   const toggle=bar.querySelector('[data-touch="toggle"]'),name=movie?.paused?'play':'pause';
   if(toggle.dataset.symbol!==name){toggle.dataset.symbol=name;toggle.innerHTML=ico(name)}
  }
 }
 function skip(seconds){
  if(!movie||!Number.isFinite(movie.duration))return;
  jump(movie.currentTime+seconds)
 }
 function jump(at){
  movie.userSeek=true;
  movie.currentTime=limit(at,0,Math.max(0,movie.duration-.25));
  hud()
 }

 // Scroll a home row by whole cards. Focus follows only when it would leave the screen.
 function shift(row,by){
  const ids=rows[row]?.ids;if(!ids)return;
  const start=limit((offsets[row]||0)+by,0,Math.max(0,ids.length-7));
  offsets[row]=start;
  if(zone==='rail'&&y===row)x=limit(x,start,start+6);
  position();
  if(by>0&&liveFeeds[rows[row].name])extendFeed(rows[row].name,start+6,ids.length)
 }
 function step(dx,dy,at){
  const key=dx?(dx>0?RIGHT:LEFT):dy>0?DOWN:UP;
  if(modal==='player')return menuOpen?menuKey(key):undefined;
  if(modal)return move(key);
  if(page===1){
   if(dx){
    const rail=inside(at,'.rail');
    if(rail)return shift([...document.querySelectorAll('.rail')].indexOf(rail),dx);
    if(zone!=='rail'){slide=(slide+dx+shelves.Spotlight.length)%shelves.Spotlight.length;hero();go('hero')}
    return
   }
   const next=Math.min(rows.length-1,(zone==='rail'?y:-1)+dy);
   return next<0?go('hero'):go('rail',offsets[next]||0,next)
  }
  if(!dy)return;
  if(page===5)zone=inside(at,'.listWindow')||!result.length?'lists':'grid';
  else if(page!==actorPage&&zone!=='grid'){
   if(dy<0||!result.length)return;
   zone='grid';x=0
  }else if(page===actorPage&&zone==='nav')return move(DOWN);
  x=zone==='lists'?selectedChart:Math.min(x,Math.max(0,(result.length||1)-1));
  move(key)
 }
 function pace(at){
  if(modal==='player')return [6,4];
  if(['seasons','detail','similar'].includes(modal))return [10,8];
  if(modal)return [6,4.5];
  return page===1?[13,13]:inside(at,'.listWindow')?[13,4.4]:[13,12]
 }

 // Safari reports every click as a mouse click. Remember what the press was.
 let drag=null,suppress=false,byMouse=false;
 document.addEventListener('pointerdown',e=>{
  used=true;suppress=false;byMouse=e.pointerType==='mouse';
  root.classList.toggle('fingers',e.pointerType!=='mouse');
  if(e.isPrimary)drag={id:e.pointerId,at:e.target,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,axis:'',mouse:e.pointerType==='mouse',time:e.timeStamp,steps:0};
  refresh()
 },true);
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!drag&&modal==='player'&&movie&&!menuOpen){used=true;hud();refresh()}
  if(!drag||e.pointerId!==drag.id)return;
  const u=unit(),dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
  if(drag.line||modal==='player'&&!menuOpen&&inside(drag.at,'.timeline')){drag.line=true;suppress=true;return}
  if(drag.mouse)return;
  if(!drag.axis){
   if(Math.max(Math.abs(dx),Math.abs(dy))<Math.max(10,1.4*u))return;
   drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';suppress=true
  }
  const size=pace(drag.at)[drag.axis==='x'?0:1]*u;
  let moved=drag.axis==='x'?drag.x-e.clientX:drag.y-e.clientY;
  // The first step comes early so a short flick still moves one place.
  const first=drag.steps?size:size*.45;
  if(Math.abs(moved)>=first){
   const way=Math.sign(moved);
   drag.steps++;drag.x=e.clientX;drag.y=e.clientY;
   drag.axis==='x'?step(way,0,drag.at):step(0,way,drag.at);
   refresh()
  }
 },true);
 document.addEventListener('pointerup',e=>{
  const d=drag;drag=null;
  if(!d||e.pointerId!==d.id)return;
  if(d.line||!d.axis&&modal==='player'&&!menuOpen&&inside(d.at,'.timeline')){
   const box=document.querySelector('.timeline')?.getBoundingClientRect();
   if(box&&movie&&Number.isFinite(movie.duration))jump(movie.duration*limit((e.clientX-box.left)/box.width,0,1));
   suppress=true
  }else if(d.axis==='x'&&modal==='player'&&!menuOpen)skip(d.x0<e.clientX?10:-10);
  else if(d.axis&&!d.mouse){
   // Carry a fast flick a little further.
   const far=d.axis==='x'?d.x0-e.clientX:d.y0-e.clientY,speed=Math.abs(far)/unit()/Math.max(1,e.timeStamp-d.time);
   if(!modal&&speed>.12)for(let i=0;i<Math.min(3,Math.floor(speed/.12));i++)d.axis==='x'?step(Math.sign(far),0,d.at):step(0,Math.sign(far),d.at)
  }
  refresh()
 },true);
 document.addEventListener('pointercancel',()=>{drag=null},true);

 document.addEventListener('click',e=>{
  if(suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation();return}
  if(inside(e.target,'#touchBack')){
   e.stopImmediatePropagation();
   if(modal==='player')playerKey(27);else back();
   return refresh()
  }
  const control=inside(e.target,'[data-touch]')?.dataset.touch;
  if(control){
   e.stopImmediatePropagation();
   if(control==='back10')skip(-10);
   if(control==='next10')skip(10);
   if(control==='toggle')playerKey(10252);
   if(control==='audio')playerKey(UP);
   if(control==='menu')playerKey(DOWN);
   return refresh()
  }
  if(modal!=='player')return;
  if(menuOpen){
   const tab=inside(e.target,'.settingTabs b'),row=inside(e.target,'.settingItem');
   if(tab){menuTab=[...tab.parentElement.children].indexOf(tab);drawMenu(true)}
   else if(row){menuRow=[...row.parentElement.children].indexOf(row);menuKey(13)}
   else if(!inside(e.target,'.settingsPanel,.viewerPanel'))menuKey(27)
  }else if(!inside(e.target,'button')&&movie){
   if(movie.paused)playerKey(13);
   else if(byMouse)playerKey(10252);
   else if(hudShown()){clearTimeout(hideTimer);document.querySelector('#hud').hidden=true}
   else hud()
  }
  refresh()
 },true);

 let wheel={x:0,y:0,last:0,moved:0};
 document.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  used=true;
  const scale=e.deltaMode===1?16:1,now=e.timeStamp;
  if(now-wheel.last>180)wheel.x=wheel.y=0;
  wheel.last=now;wheel.x+=e.deltaX*scale;wheel.y+=e.deltaY*scale;
  const axis=Math.abs(wheel.x)>Math.abs(wheel.y)?'x':'y',need=Math.min(90,pace(e.target)[axis==='x'?0:1]*unit()*.6);
  if(Math.abs(wheel[axis])<need||now-wheel.moved<(axis==='x'?70:110))return;
  const way=Math.sign(wheel[axis]);
  wheel.x=wheel.y=0;wheel.moved=now;
  axis==='x'?step(way,0,e.target):step(0,way,e.target);
  refresh()
 },{passive:true});

 document.addEventListener('focusin',e=>root.classList.toggle('typing',e.target.tagName==='INPUT'));
 document.addEventListener('focusout',()=>root.classList.remove('typing'));
 let still;
 document.addEventListener('mousemove',()=>{
  root.classList.remove('still');clearTimeout(still);
  still=setTimeout(()=>root.classList.add('still'),3500)
 });
 let watching=false;
 new MutationObserver(()=>{
  refresh();
  const now=root.classList.contains('watching');
  if(now!==watching){watching=now;filmNightHost.tell({watching})}
 }).observe(root,{attributes:true,attributeFilter:['class','hidden'],childList:true,subtree:true});
 refresh()
})();
