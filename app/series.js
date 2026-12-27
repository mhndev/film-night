'use strict';
// The site repeats each episode for several resolutions and sometimes several cuts.
// Match its JSON by stream ID. Never evaluate script from a title page.
let seriesView=null;
function seriesModel(html,id,links){
 const byKey=new Map(links.map(link=>[link.key,link])),used=new Set(),groups=new Map();
 const resume=progress[id]?.episode;
 let data;
 try{data=JSON.parse(html.match(/\b(?:var|const|let)\s+STREAM\s*=\s*(\{[\s\S]*?\})\s*;/)?.[1])}catch(_){}
 const categories=Object.keys(data||{}).sort((a,b)=>Number(b==='main')-Number(a==='main'));
 function add(n,part,link,label,item={},parts={}){
  if(!groups.has(n))groups.set(n,new Map());
  const group=groups.get(n);
  if(!group.has(part))group.set(part,{number:part,versions:[],selected:0});
  const ep=group.get(part);
  ep.title=ep.title||usefulName(item.episodeTitle,item.episode_title,item.episodeName,item.episode_name,item.title,item.name);
  group.title=group.title||usefulName(parts.seasonTitle,parts.season_title,parts.seasonName,parts.season_name,parts.title,parts.name,item.seasonTitle,item.season_title,item.seasonName,item.season_name);
  if(link.key===resume)ep.selected=ep.versions.length;
  ep.versions.push({...link,label});used.add(link.key)
 }
 for(const cat of categories){
  if(!data[cat]||typeof data[cat]!=='object')continue;
  const label=cat==='main'?'Original':cat==='dub'?'Dubbed':cat==='uncut'?'Uncut':cat.slice(0,22);
  for(const [season,parts] of Object.entries(data[cat])){
   if(!/^\d{1,4}$/.test(digits(season))||!parts)continue;
   for(const [part,item] of Object.entries(parts)){
    const key=String(item?.id),link=byKey.get(key);
    if(!link||used.has(key)||!/^\d{1,5}$/.test(digits(part)))continue;
    add(+digits(season),+digits(part),link,label,item,parts)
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
  const sample=episodes[Math.floor(Math.random()*episodes.length)].versions[0];
  return {number,siteNumber:n,title:parts.title,sample,name:n===null?unknown:number===0?'Specials':'Season '+number,episodes,index:Math.max(0,current),current}
 });
 siteNames(html,seasons);
 const imdb=clean(html).match(/https?:\/\/(?:www\.)?imdb\.com\/title\/(tt\d{5,12})\b/i)?.[1];
 return {id,imdb,seasons,index:Math.max(0,seasons.findIndex(s=>s.current>=0))}
}

// Load only nearby seasons, one decoder at a time. Never play or export the frame.
let previewJob=null;
function stopSeasonArt(){
 const job=previewJob;
 if(!job)return;
 previewJob=null;
 clearTimeout(job.timeout);
 job.controller.abort();
 job.dispose?.()
}
function grabFrame(src,job){
 return new Promise((resolve,reject)=>{
  const video=document.createElement('video');
  video.muted=true;video.playsInline=true;video.preload='auto';
  let hls=null,target=null;
  job.dispose=()=>{
   video.onloadedmetadata=video.onseeked=video.onloadeddata=video.onerror=null;
   hls?.destroy();
   video.removeAttribute('src');video.load();
   reject()
  };
  video.onerror=()=>reject();
  video.onloadedmetadata=()=>{
   if(!Number.isFinite(video.duration)||video.duration<1)return reject();
   // Sample beyond opening credits where possible. Avoid the ending of short episodes.
   target=Math.min(video.duration*(.12+Math.random()*.18),120+Math.random()*90);
   video.currentTime=target
  };
  video.onseeked=video.onloadeddata=()=>{
   if(target===null||video.seeking||video.readyState<2||Math.abs(video.currentTime-target)>1)return;
   try{
    if(!video.videoWidth||!video.videoHeight)return reject();
    const frame=document.createElement('canvas');
    frame.width=560;frame.height=Math.round(560*video.videoHeight/video.videoWidth);
    frame.getContext('2d').drawImage(video,0,0,frame.width,frame.height);
    resolve(frame)
   }catch(_){reject()}
  };
  if(/\.m3u8(?:[?#]|$)/i.test(src)&&window.Hls&&Hls.isSupported()){
   hls=new Hls({enableWorker:false,maxBufferLength:2,maxMaxBufferLength:4,backBufferLength:0,
    startLevel:0,capLevelToPlayerSize:true,xhrSetup(xhr,url){if(new URL(url,site).origin===site)xhr.withCredentials=true}});
   hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)reject()});
   hls.loadSource(src);hls.attachMedia(video)
  }else video.src=src
 })
}
function previewQueue(){
 const view=seriesView;
 if(!view||document.hidden||movie||!['seasons','episodes'].includes(modal))return [];
 const visible=modal==='seasons'?view.seasons.slice(view.offset,view.offset+3):[];
 return [...new Set([view.seasons[view.index],...visible])]
}
function seasonArt(){
 const queue=previewQueue();
 if(previewJob&&queue.includes(previewJob.season))return;
 stopSeasonArt();
 const season=queue.find(s=>!s.tried&&!s.frame&&s.number!==null);
 if(!season)return;
 const job=previewJob={season,controller:new AbortController()};
 job.timeout=setTimeout(()=>{
  if(previewJob===job){season.tried=true;stopSeasonArt();seasonArt()}
 },10000);
 loadSeasonFrame(job)
}
async function loadSeasonFrame(job){
 const s=job.season;
 try{
  const path=s.sample.previewPath||s.sample.path;
  const html=await request(path,null,true,job.controller.signal);
  if(job!==previewJob||needsLogin(html))return;
  const src=mediaSource(html,site+path);
  if(!src)return;
  const frame=await grabFrame(src,job);
  if(job!==previewJob)return;
  s.frame=frame;
  paintSeasonArt()
 }catch(_){/* Keep the show poster if the episode cannot supply a still. */}
 finally{
  if(job===previewJob){s.tried=true;stopSeasonArt();seasonArt()}
 }
}
document.addEventListener('visibilitychange',seasonArt);
window.addEventListener('pagehide',stopSeasonArt);
function seasonImage(i,cls){
 return '<span class="'+cls+'" data-season="'+i+'"><img alt="" src="'+safe(artFor(seriesView.id))+'"></span>'
}
function paintSeasonArt(){
 for(const slot of $$('#overlay [data-season]')){
  const s=seriesView.seasons[+slot.dataset.season],frame=s.frame;
  if(slot.shown===frame)continue;
  slot.querySelector('canvas')?.remove();
  slot.shown=frame;
  if(!frame)continue;
  const canvas=document.createElement('canvas');
  canvas.width=frame.width;canvas.height=frame.height;
  canvas.getContext('2d').drawImage(frame,0,0);
  slot.appendChild(canvas)
 }
}
function seriesFrame(content,hints){
 const view=seriesView;
 return '<div class="seriesView">'+seasonImage(view.index,'seasonBg')+
  '<div class="seriesContent"><div class="cap"><i></i>Film Night &nbsp; / &nbsp; Series</div>'+
  '<h1 dir="auto">'+safe(films[view.id].name)+'</h1>'+content+'</div>'+
  '<div class="seriesFooter">' +hints+'<span class="sourceCredit" hidden>Titles via TVmaze</span></div></div>'
}
function episodeCount(s){return s.episodes.length+(s.episodes.length===1?' episode':' episodes')}
function showSeasons(){
 const view=seriesView,p=progress[view.id];
 const cards=view.seasons.map((s,i)=>{
  const resume=s.episodes.find(e=>e.versions.some(v=>v.key===p?.episode));
  const tag=resume?'<span class="resumeFlag">Resume E'+resume.number+'</span>':'';
  return button('season:'+i,seasonImage(i,'seasonPoster')+tag+'<span class="seasonText"><strong>'+safe(seasonLabel(s))+'</strong>'+episodeCount(s)+'</span>','seasonCard')
 }).join('');
 const content='<div class="seasonHeading"><h2>Choose a season</h2><span id="seasonIndex"></span></div><div class="seasonTrack">'+cards+'</div><div id="seasonFocus" dir="auto"></div>';
 popup('seasons',seriesFrame(content,'← &nbsp; → &nbsp; Browse seasons &nbsp; &nbsp; <b>OK</b> &nbsp; View episodes &nbsp; &nbsp; <b>Back</b> &nbsp; Show details'),view.index);
 positionSeason();refreshSeriesTitles(view);loadTitles(view)
}
function positionSeason(){
 const view=seriesView,n=view.seasons.length;
 view.offset=Math.min(Math.max(0,view.index-1),Math.max(0,n-3));
 $('.seasonTrack').style.transform='translateX('+(-30.75*view.offset)+'vw)';
 showLongSeasonName(view);
 $('#seasonIndex').textContent=(view.index+1)+' / '+n;
 $('.seasonBg').dataset.season=view.index;paintSeasonArt();seasonArt();
 mx=view.index;position()
}
function episodeText(e,s){
 const v=e.versions[e.selected],p=progress[seriesView.id],resume=v.key===p?.episode&&p.at>=10;
 const label=(s.number===null?'Stream ':'Episode ')+String(e.number).padStart(2,'0');
 const text=e.title?'<span class="episodeLabel"><small>'+label+'</small><strong dir="auto">'+safe(episodeName(s,e))+'</strong></span>':'<strong>'+label+'</strong>';
 return ico('play')+text+(resume?'<span class="continue">Resume '+stamp(p.at)+'</span>':'')+
  '<span class="cut">'+(e.versions.length>1?'‹ &nbsp; '+safe(v.label)+' &nbsp; ›':safe(v.label))+'</span>'
}
function showEpisodes(i){
 const view=seriesView;view.index=i;
 const s=view.seasons[i],hasCuts=s.episodes.some(e=>e.versions.length>1);
 const rows=s.episodes.map((e,j)=>button('episode:'+j,episodeText(e,s),'episodeRow')).join('');
 const content='<div class="seasonSplit"><div class="seasonAside">'+seasonImage(i,'seasonCover')+'<h2>'+safe(seasonLabel(s))+'</h2><p>'+episodeCount(s)+'</p><div id="episodeFocus" dir="auto"></div></div><div class="seasonPane"><div class="seasonHeading"><h2>Episodes</h2><span id="episodeIndex"></span></div><div class="seasonScroll">'+rows+'</div></div></div>';
 popup('episodes',seriesFrame(content,'↑ &nbsp; ↓ &nbsp; Episodes &nbsp; &nbsp; '+(hasCuts?'← &nbsp; → &nbsp; Version &nbsp; &nbsp; ':'')+'<b>OK</b> &nbsp; Play &nbsp; &nbsp; <b>Back</b> &nbsp; Seasons'),s.index);
 paintSeasonArt();positionEpisode();seasonArt();refreshSeriesTitles(view);loadTitles(view,s)
}
function positionEpisode(){
 const s=seriesView.seasons[seriesView.index];
 mx=s.index;position();
 $('#episodeFocus').textContent=episodeName(s,s.episodes[mx]);
 $('#episodeIndex').textContent=(mx+1)+' / '+s.episodes.length;
 const list=$('.seasonScroll');
 list.scrollTop=list.children[Math.max(0,mx-2)].offsetTop-list.children[0].offsetTop
}
function moveSeries(dx,dy){
 const view=seriesView;
 if(modal==='seasons'){
  view.index=Math.max(0,Math.min(view.seasons.length-1,view.index+dx+dy));return positionSeason()
 }
 const s=view.seasons[view.index];
 s.index=Math.max(0,Math.min(s.episodes.length-1,s.index+dy));
 const e=s.episodes[s.index];
 if(dx&&e.versions.length>1){
  e.selected=(e.selected+dx+e.versions.length)%e.versions.length;
  $('.seasonScroll').children[s.index].innerHTML=episodeText(e,s)
 }
 positionEpisode()
}
function playEpisode(i){
 const s=seriesView.seasons[seriesView.index],e=s.episodes[i];
 s.index=i;
 const suffix=episodeSuffix(s,e);
 return openViewer(e.versions[e.selected],suffix)
}
