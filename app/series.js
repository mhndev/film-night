'use strict';
// The site repeats each episode for several resolutions and sometimes several cuts.
// Match its JSON by stream ID. Never evaluate script from a title page.
let seriesView=null;
function seriesModel(html,id,links){
 const byKey=new Map(links.map(link=>[link.key,link])),used=new Set(),groups=new Map();
 const resume=resumable(progress[id])?progress[id].episode:null;
 let data;
 try{data=JSON.parse(html.match(/\b(?:var|const|let)\s+STREAM\s*=\s*(\{[\s\S]*?\})\s*;/)?.[1])}catch(_){}
 const categories=Object.keys(data||{}).sort((a,b)=>Number(b==='main')-Number(a==='main'));
 function add(n,part,link,label,item={},parts={},cut=''){
  if(!groups.has(n))groups.set(n,new Map());
  const group=groups.get(n);
  if(!group.has(part))group.set(part,{number:part,versions:[],selected:0});
  const ep=group.get(part);
  ep.title=ep.title||usefulName(item.episodeTitle,item.episode_title,item.episodeName,item.episode_name,item.title,item.name);
  group.title=group.title||usefulName(parts.seasonTitle,parts.season_title,parts.seasonName,parts.season_name,parts.title,parts.name,item.seasonTitle,item.season_title,item.seasonName,item.season_name);
  if(link.key===resume)ep.selected=ep.versions.length;
  ep.versions.push({...link,label,cut});used.add(link.key)
 }
 for(const cat of categories){
  if(!data[cat]||typeof data[cat]!=='object')continue;
  const label=cat==='main'?'Original':cat==='dub'?'Dubbed':cat==='uncut'?'Uncut':cat.slice(0,22);
  for(const [season,parts] of Object.entries(data[cat])){
   if(!/^\d{1,4}$/.test(digits(season))||!parts)continue;
   for(const [part,item] of Object.entries(parts)){
    const key=String(item?.id),link=byKey.get(key);
    if(!link||used.has(key)||!/^\d{1,5}$/.test(digits(part)))continue;
    add(+digits(season),+digits(part),link,label,item,parts,cat)
   }
  }
 }
 const unknown=groups.size?'Other streams':'Available episodes';
 let count=0;
 for(const link of links)if(!used.has(link.key))add(null,++count,link,'');
 const seasons=[...groups].sort(([a],[b])=>(a??Infinity)-(b??Infinity)).map(([n,parts])=>{
  const number=n===0&&groups.size===1?1:n;
  const episodes=[...parts.values()].sort((a,b)=>a.number-b.number);
  const current=episodes.findIndex(e=>e.versions[e.selected].key===resume);
  return {number,siteNumber:n,title:parts.title,name:n===null?unknown:number===0?'Specials':'Season '+number,episodes,index:Math.max(0,current),current}
 });
 siteNames(html,seasons);
 const imdb=clean(html).match(/https?:\/\/(?:www\.)?imdb\.com\/title\/(tt\d{5,12})\b/i)?.[1];
 const index=seasons.findIndex(s=>s.current>=0);
 return {id,imdb,seasons,index:index<0?placeAfterWatched(id,seasons):index}
}

function episodeCount(s){return s.episodes.length+(s.episodes.length===1?' episode':' episodes')}
const episodeLabel=(s,e)=>(s.number===null?'Stream ':'Episode ')+String(e.number).padStart(2,'0');
function seriesRows(view){
 const p=progress[view.id];
 return '<div class="seasonWindow"><div class="seasonTrack">'+view.seasons.map((s,i)=>{
  const resume=resumable(p)&&s.episodes.find(e=>e.versions.some(v=>v.key===p.episode));
  return button('season:'+i,'<span class="seasonText"><strong dir="auto">'+safe(seasonLabel(s))+'</strong></span>'+
   (resume?'<span class="resumeFlag">E'+resume.number+'</span>':''),'seasonCard')
 }).join('')+'</div></div><div class="seasonScroll"></div>'
}
// The seasons share the title page. Moving between its buttons, seasons and episodes only moves the focus.
function attachSeries(view){
 const page=overlay.firstElementChild;
 page.querySelector('.episodesRow').innerHTML=seriesRows(view);
 page.view=view;
 drawStrip();markSeason()
}
function mountSeries(kind){
 const view=seriesView,page=overlay.firstElementChild;
 if(overlay.hidden||page?.view!==view){
  const family=detailFamily(view.id);
  modal=kind;mx=0;overlay.innerHTML=titleMarkup(view.id,seriesContent(family,view.id));
  overlay.firstElementChild.describe=()=>brief(view.id,films[view.id].category,{note:films[view.id].fa,text:films[view.id].desc||view.summary||''});
  attachSeries(view);popup(kind,null)
 }else modal=kind
}
function seriesContent(family,id){
 return (family?familyStrip(family,id):'')+'<section class="titleRow episodesRow"><p class="waiting">Seasons and episodes</p></section>'
}
function focusSeries(){
 const page=overlay.firstElementChild,view=seriesView;
 page.classList.add('inrow');
 page.classList.toggle('seasonChoice',modal==='seasons');
 page.querySelector('.shift').style.transform='translateY('+(page.querySelector('.titleRow:not(.episodesRow)')?-rowHeight:0)+'vw)';
 focus(modal==='seasons'?$$('.seasonCard')[view.index]:$('[data-act="episode:'+view.seasons[view.index].index+'"]'))
}
function markSeason(){
 const view=seriesView,tabs=$$('.seasonCard'),track=$('.seasonTrack');
 tabs.forEach((tab,i)=>tab.classList.toggle('chosen',i===view.index));
 const tab=tabs[view.index],room=track.parentElement.clientWidth;
 let left=track.left||0;
 if(tab.offsetLeft<left)left=tab.offsetLeft;
 if(tab.offsetLeft+tab.offsetWidth>left+room)left=tab.offsetLeft+tab.offsetWidth-room;
 track.left=left;track.style.transform='translateX('+(-left)+'px)'
}
let seasonTimer;
function showSeasons(){
 mountSeries('seasons');
 positionSeason();refreshSeriesTitles(seriesView);loadTitles(seriesView)
}
function leaveSeasons(){
 clearTimeout(seasonTimer);stopSeasonArt();
 modal='detail';mx=0;focusAction('play:'+seriesView.id)
}
function describeSeason(){
 const view=seriesView,s=view.seasons[view.index],f=films[view.id];
 showInfo($('.titleInfo'),brief(view.id,seasonLabel(s)+'  ·  '+episodeCount(s),{text:f.desc||view.summary||''}))
}
function positionSeason(){
 const view=seriesView,aside=$('.seasonAside');
 markSeason();drawStrip();describeSeason();showWall(view.id);
 if(aside.season!==view.index){aside.season=view.index;aside.innerHTML=seasonImage(view.index,'seasonCover')}
 position();
 // Holding a direction passes many seasons. Load only the one where the viewer stops.
 clearTimeout(seasonTimer);
 seasonTimer=setTimeout(()=>{
  if(modal!=='seasons'||seriesView!==view)return;
  seasonArt();loadTitles(view,view.seasons[view.index])
 },350)
}
function episodeText(e,s){
 const v=e.versions[e.selected],p=bookmark(seriesView.id,v.key),resume=resumable(p),label=episodeLabel(s,e);
 return (e.title?'<small>'+label+'</small><strong dir="auto">'+safe(episodeName(s,e))+'</strong>':'<strong>'+label+'</strong>')+
  (resume&&p.at?'<span class="continue">Resume '+stamp(p.at)+'</span>':'')+(v.label?'<span class="cut">'+safe(v.label)+'</span>':'')
}
function episodeMarks(e){
 const key=e.versions[e.selected].key,p=bookmark(seriesView.id,key);
 return (seen(seriesView.id,key)?'<span class="tag">'+ico('check')+'</span>':'')+
  (resumable(p)&&p.duration?'<span class="progress"><i style="width:'+Math.min(100,p.at/p.duration*100)+'%"></i></span>':'')
}
const episodeStill=e=>tvPlatform.shrinks?e.still:e.smallStill||e.still;
function episodeCard(e,j,s){
 return button('episode:'+j,'<span class="still">'+widePicture(seriesView.id,episodeStill(e))+'</span><span class="episodeText">'+episodeText(e,s)+
  '</span><span class="marks">'+episodeMarks(e)+'</span>','episodeRow',episodeLabel(s,e)+(e.title?' '+e.title:''))
}
// A long-running show can have a thousand episodes. Keep about three screens of cards.
function drawStrip(){
 const s=seriesView.seasons[seriesView.index],el=$('.seasonScroll');
 if(!el)return;
 if(el.season!==s){el.season=s;el.start=0;el.base=-1}
 let start=Math.min(el.start,Math.max(0,s.episodes.length-4));
 if(s.index<start)start=s.index;
 if(s.index>start+3)start=s.index-3;
 el.start=start;
 const base=Math.max(0,Math.floor(start/4)*4-4),moved=base!==el.base;
 if(moved){
  el.base=base;
  el.innerHTML=s.episodes.slice(base,base+16).map((e,i)=>episodeCard(e,base+i,s)).join('')
 }
 el.style.transition=moved?'none':'';
 el.style.transform='translateX('+(-widePitch*(start-base))+'vw)'
}
function refreshStrip(){
 const s=seriesView.seasons[seriesView.index];
 for(const el of $$('.episodeRow')){
  const e=s.episodes[+el.dataset.act.split(':')[1]],text=episodeText(e,s),marks=episodeMarks(e);
  if(el.text!==text){el.text=text;el.querySelector('.episodeText').innerHTML=text}
  if(el.marks!==marks){el.marks=marks;el.querySelector('.marks').innerHTML=marks}
  const slot=el.querySelector('.still'),source=wallSource(seriesView.id,episodeStill(e));
  if(source&&slot.firstElementChild?.dataset.source!==source)slot.innerHTML=widePicture(seriesView.id,episodeStill(e))
 }
}
function showEpisodes(i){
 startOffset=0;fromStart=false;
 clearTimeout(seasonTimer);
 const view=seriesView;view.index=i;
 mountSeries('episodes');stopSeasonArt();markSeason();
 positionEpisode();refreshSeriesTitles(view);loadTitles(view,view.seasons[i])
}
function describeEpisode(){
 const view=seriesView,s=view.seasons[view.index],e=s.episodes[s.index],name=episodeName(s,e),label=episodeLabel(s,e);
 const v=e.versions[e.selected],long=name.length>32?'long':name.length>19?'medium':'episodeTitle';
 const facts=[name&&label,e.minutes&&e.minutes+' min',e.date,e.versions.length<2&&v.label].filter(Boolean);
 const hints=[e.versions.length>1&&'↓ &nbsp; Version: '+safe(v.label),viewer!=='guest'&&'▶Ⅱ &nbsp; More'].filter(Boolean);
 showInfo($('.titleInfo'),'<div class="cap">'+safe(films[view.id].name)+'  ·  '+safe(seasonLabel(s))+'  ·  '+(s.index+1)+' / '+s.episodes.length+'</div>'+
  '<h1 id="episodeFocus" dir="auto" class="'+long+'">'+safe(name||label)+'</h1><div class="meta">'+facts.map(t=>'<span>'+safe(t)+'</span>').join('')+'</div>'+
  (e.summary?'<p class="synopsis">'+safe(e.summary)+'</p>':'')+(hints.length?'<p class="keyHint">'+hints.map(t=>'<span>'+t+'</span>').join('')+'</p>':''))
}
function positionEpisode(){
 const view=seriesView,s=view.seasons[view.index],next=s.episodes[s.index+1];
 mx=s.index;drawStrip();position();describeEpisode();
 showWall(view.id,s.episodes[s.index].still);
 if(next)lookAhead([[view.id,next.still]])
}
function moveSeries(dx,dy){
 const view=seriesView;
 if(modal==='seasons'){
  if(dy<0)return leaveSeasons();
  if(dy>0)return showEpisodes(view.index);
  view.index=Math.max(0,Math.min(view.seasons.length-1,view.index+dx));return positionSeason()
 }
 if(dy<0)return showSeasons();
 const s=view.seasons[view.index];
 s.index=Math.max(0,Math.min(s.episodes.length-1,s.index+dx));
 const e=s.episodes[s.index];
 if(dy>0&&e.versions.length>1){
  e.selected=(e.selected+1)%e.versions.length;
  refreshStrip()
 }
 positionEpisode()
}
// A viewer can choose this shortcut for one episode. Never apply it on autoplay.
const introTimes=[15,30,45,60,75,90,105,120,150,180];
function introTime(){return read('skipIntro/'+seriesView.id,60)}
function setIntroTime(dir){
 const index=introTimes.indexOf(introTime());
 save('skipIntro/'+seriesView.id,introTimes[(index+introTimes.length+dir)%introTimes.length]);
 episodeMenu(3)
}
function playPastIntro(){
 startOffset=introTime();
 return playEpisode(seriesView.seasons[seriesView.index].index)
}
function episodeMenu(index=0){
 const s=seriesView.seasons[seriesView.index],e=s.episodes[s.index],key=e.versions[e.selected].key;
 viewerPanel('episodeMenu',episodeSuffix(s,e),films[seriesView.id].name,[
  ['episode:'+s.index,'Play'],['markEpisode',seen(seriesView.id,key)?'Mark unwatched':'Mark watched'],...(s.number>0&&s.siteNumber!==0&&e.number>0?[
   ['skipIntro','Play past intro',stamp(introTime())],
   ['introTime','Intro length','‹  '+introTime()+' s  ›']
  ]:[]),['episodeList','Back']
 ],index)
}
function playEpisode(i){
 const s=seriesView.seasons[seriesView.index],e=s.episodes[i];
 s.index=i;
 const suffix=episodeSuffix(s,e);
 return openViewer(e.versions[e.selected],suffix)
}
