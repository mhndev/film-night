'use strict';
// Turns touch, mouse and trackpad input into the moves the remote already makes.
// The screens, focus rules and playback stay in app/.
(()=>{
 const root=document.body,unit=()=>innerWidth/100;
 const LEFT=37,UP=38,RIGHT=39,DOWN=40;
 const inside=(at,selector)=>at instanceof Element?at.closest(selector):null;
 const limit=(n,low,high)=>Math.max(low,Math.min(high,n));
 if(matchMedia('(any-pointer:coarse)').matches)root.classList.add('fingers');

 const backButton=document.createElement('button'),pad=document.createElement('div');
 backButton.id='touchBack';backButton.type='button';backButton.tabIndex=-1;backButton.hidden=true;
 backButton.setAttribute('aria-label','Back');
 backButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
 pad.id='touchBar';pad.hidden=true;
 pad.innerHTML=[['back10','−10','Back 10 seconds'],['toggle','','Play or pause'],['next10','+10','Forward 10 seconds'],['episodes',ico('lists'),'Episodes']]
  .map(([name,text,label])=>'<button type="button" tabindex="-1" data-touch="'+name+'" aria-label="'+label+'">'+text+'</button>').join('');
 root.append(backButton,pad);
 const episodesButton=pad.querySelector('[data-touch="episodes"]');
 let used=root.classList.contains('fingers');
 // Writing an unchanged attribute would wake the observer below again.
 const show=(el,yes)=>{if(el.hidden===yes)el.hidden=!yes};
 const hudShown=()=>{const el=document.querySelector('#hud');return !!el&&!el.hidden};
 function refresh(){
  const playing=modal==='player';
  show(pad,used&&playing&&!menuOpen&&!seeking&&hudShown()&&bar!=='episodes');
  // The artwork hides the timeline until the first frame. Leaving must still be possible.
  show(backButton,used&&!locked&&(playing?menuOpen||hudShown()||root.classList.contains('opening'):!!modal||page!==1&&zone!=='nav'));
  if(!pad.hidden){
   show(episodesButton,hasEpisodes());
   const toggle=pad.querySelector('[data-touch="toggle"]'),name=movie?.paused?'play':'pause';
   if(toggle.dataset.symbol!==name){toggle.dataset.symbol=name;toggle.innerHTML=ico(name)}
  }
 }
 const hasEpisodes=()=>playingSeason()?.episodes.length>1;
 function skip(seconds){
  if(!movie||!Number.isFinite(movie.duration))return;
  jump(movie.currentTime+seconds)
 }
 // The buttons under the timeline are drawn for the remote, so open what was pressed.
 function pressOption(i){
  const tab=panelTabs[i],same=menuOpen&&!editingCaptions&&menuTab===tab;
  if(menuOpen){if(editingCaptions)menuKey(27);menuKey(27)}
  if(tab===undefined)return playUpcoming();
  if(same)setBar('');else openOptions(tab)
 }
 function jump(at){
  movie.userSeek=true;
  movie.currentTime=limit(at,0,Math.max(0,movie.duration-.25));
  hud()
 }

 // Scroll a row by whole cards. Focus follows only when it would leave the screen.
 function extend(row){
  const {name,ids}=rows[row];
  if(liveFeeds[name])extendFeed(name,Math.min(ids.length,(offsets[row]||0)+rowShape(row).visible)-1,ids.length)
 }
 function shift(row,by){
  const ids=rows[row]?.ids;if(!ids)return;
  const {visible}=rowShape(row),start=limit((offsets[row]||0)+by,0,Math.max(0,ids.length-visible));
  offsets[row]=start;
  if(y===row)x=limit(x,start,start+visible-1);
  position();
  if(by>0)extend(row)
 }
 function stepHome(dx,dy,at){
  const rail=inside(at,'.rail');
  if(dx&&rail)return shift([...document.querySelectorAll('.rail')].indexOf(rail),dx);
  // The artwork shows the selected title, so a swipe there goes to the next one.
  if(dx)x=limit(x+dx,0,rows[y].ids.length-1);
  else if(rows[y+dy])changeRow(dy);
  position();extend(y)
 }
 // Cards under the finger follow it, whichever button of the title page has the focus.
 // Returns false where the remote's own move fits.
 function slideCards(by,at){
  const first=(start,count,visible)=>limit(start+by,0,Math.max(0,count-visible));
  if(inside(at,'.seasonWindow')){if(modal!=='seasons')showSeasons();return false}
  if(inside(at,'.seasonScroll')){
   const season=seriesView.seasons[seriesView.index],now=at.start||0,start=first(now,season.episodes.length,4);
   if(start!==now){
    season.index=by>0?start+3:start;
    if(modal==='episodes')positionEpisode();else showEpisodes(seriesView.index)
   }
   return true
  }
  const track=inside(at,'.titleRow')?.querySelector('.group');
  if(!track)return false;
  const cards=[...track.querySelectorAll('button')],now=track.start||0,start=first(now,cards.length,9);
  if(start!==now){
   modal='detail';
   mx=[...document.querySelectorAll('#overlay button:not(:disabled)')].indexOf(cards[by>0?start+8:start]);
   position()
  }
  return true
 }
 function stepPlayer(dx,dy,at,key){
  if(menuOpen)return menuKey(key);
  if(dx){if(bar==='episodes'&&inside(at,'#playerRow'))barKey(key);return}
  if(dy>0&&bar!=='episodes'&&hasEpisodes())setBar('episodes');
  if(dy<0&&bar==='episodes')setBar('')
 }
 function step(dx,dy,at){
  const key=dx?(dx>0?RIGHT:LEFT):dy>0?DOWN:UP;
  if(modal==='player')return stepPlayer(dx,dy,at,key);
  if(titleScreens.includes(modal)&&dx&&slideCards(dx,at))return;
  if(modal)return move(key);
  if(zone==='nav')return dx<0?undefined:move(key);
  if(page===1)return stepHome(dx,dy,at);
  if(!dy)return;
  if(page===5)zone=inside(at,'.listWindow')||!result.length?'lists':'grid';
  else if(page!==actorPage&&zone!=='grid'){
   if(dy<0||!result.length)return;
   zone='grid';x=0
  }
  x=zone==='lists'?selectedChart:Math.min(x,Math.max(0,(result.length||1)-1));
  move(key);
  // The remote opens the menu above the first row. Scrolling to the top must not.
  if(zone==='nav')closeMenu()
 }
 function pace(at){
  if(inside(at,'.seasonScroll,#playerRow'))return [widePitch,8];
  if(modal==='player')return [6,4];
  if(['seasons','episodes','detail','similar'].includes(modal))return [10,8];
  if(modal)return [6,4.5];
  if(page===1){
   const rail=inside(at,'.rail');
   return [rail?rowShape([...document.querySelectorAll('.rail')].indexOf(rail)).pitch:13,11]
  }
  return inside(at,'.listWindow')?[13,4.4]:[13,12]
 }
 // Title pages have levels: buttons, collection, seasons, episodes, version. Move one level per swipe.
 const oneLevel=axis=>axis==='y'&&titleScreens.includes(modal);

 // Safari reports every click as a mouse click. Remember what the press was.
 let drag=null,suppress=false,byMouse=false;
 document.addEventListener('pointerdown',e=>{
  used=true;suppress=false;byMouse=e.pointerType==='mouse';
  root.classList.toggle('fingers',e.pointerType!=='mouse');
  // A row redraws its cards during a swipe. Hold on to the row, not the card.
  if(e.isPrimary)drag={id:e.pointerId,at:inside(e.target,'.rail,.listWindow,.seasonWindow,.seasonScroll,.titleRow,.timeline,#playerRow')||e.target,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,axis:'',mouse:e.pointerType==='mouse',time:e.timeStamp,steps:0};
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
  if(drag.steps&&oneLevel(drag.axis))return;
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
  }else if(d.axis==='x'&&modal==='player'&&!menuOpen&&!inside(d.at,'#playerRow'))skip(d.x0<e.clientX?10:-10);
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
   if(modal==='player'){if(bar==='buttons')setBar('');playerKey(27)}else back();
   return refresh()
  }
  const control=inside(e.target,'[data-touch]')?.dataset.touch;
  if(control){
   e.stopImmediatePropagation();
   if(control==='back10')skip(-10);
   if(control==='next10')skip(10);
   if(control==='toggle')playerKey(10252);
   if(control==='episodes')setBar('episodes');
   return refresh()
  }
  if(modal!=='player'||!movie)return;
  const option=inside(e.target,'.control'),card=inside(e.target,'.playerCard');
  if(option)pressOption([...option.parentElement.children].indexOf(option));
  else if(card)playFromRow(+card.dataset.at);
  else if(menuOpen){
   const row=inside(e.target,'.settingItem');
   if(row){menuRow=[...document.querySelectorAll('#viewMenu .settingItem')].indexOf(row);menuKey(13)}
   else if(!inside(e.target,'.settingsPanel,.viewerPanel'))menuKey(27)
  }else if(!inside(e.target,'button')){
   // OK on a highlighted button opens it. A tap on the video only plays or pauses.
   const row=bar==='episodes';
   if(bar)setBar('');
   if(row)return refresh();
   if(movie.paused)playerKey(13);
   else if(byMouse)playerKey(10252);
   else if(hudShown()){clearTimeout(hideTimer);document.querySelector('#hud').hidden=true}
   else hud()
  }
  refresh()
 },true);

 let wheel={x:0,y:0,last:0,moved:0,spent:false};
 document.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  used=true;
  const scale=e.deltaMode===1?16:1,now=e.timeStamp;
  if(now-wheel.last>180){wheel.x=wheel.y=0;wheel.spent=false}
  wheel.last=now;wheel.x+=e.deltaX*scale;wheel.y+=e.deltaY*scale;
  const axis=Math.abs(wheel.x)>Math.abs(wheel.y)?'x':'y',need=Math.min(90,pace(e.target)[axis==='x'?0:1]*unit()*.6);
  if(Math.abs(wheel[axis])<need||now-wheel.moved<(axis==='x'?70:110))return;
  if(oneLevel(axis)){if(wheel.spent)return;wheel.spent=true}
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
