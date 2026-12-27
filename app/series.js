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
 return {id,imdb,seasons,index:Math.max(0,seasons.findIndex(s=>s.current>=0))}
}

function seriesFrame(content,hints){
 const view=seriesView;
 return '<div class="seriesView">'+seasonImage(-1,'seasonBg')+
  '<div class="seriesContent"><div class="cap"><i></i>Film Night &nbsp; / &nbsp; Series</div>'+
  '<h1 dir="auto">'+safe(films[view.id].name)+'</h1>'+content+'</div>'+
  '<div class="seriesFooter">' +hints+'<span class="credits"><span class="sourceCredit" hidden>Titles via TVmaze</span><span class="artSources"></span></span></div></div>'
}
function episodeCount(s){return s.episodes.length+(s.episodes.length===1?' episode':' episodes')}
function showSeasons(){
 const view=seriesView,p=progress[view.id];
 const cards=view.seasons.map((s,i)=>{
  const resume=resumable(p)&&s.episodes.find(e=>e.versions.some(v=>v.key===p?.episode));
  const tag=resume?'<span class="resumeFlag">Resume E'+resume.number+'</span>':'';
  return button('season:'+i,seasonImage(i,'seasonPoster')+tag+'<span class="seasonText"><strong>'+safe(seasonLabel(s))+'</strong>'+episodeCount(s)+'</span>','seasonCard')
 }).join('');
 const content='<div class="seasonHeading"><h2>Choose a season</h2><span id="seasonIndex"></span></div><div class="seasonWindow"><div class="seasonTrack">'+cards+'</div></div><div id="seasonFocus" dir="auto"></div>';
 popup('seasons',seriesFrame(content,'← &nbsp; → &nbsp; Browse seasons &nbsp; &nbsp; <b>OK</b> &nbsp; View episodes &nbsp; &nbsp; <b>Back</b> &nbsp; Show details'),view.index);
 positionSeason();refreshSeriesTitles(view);loadTitles(view)
}
function positionSeason(){
 const view=seriesView,n=view.seasons.length;
 view.offset=Math.min(Math.max(0,view.index-2),Math.max(0,n-5));
 $('.seasonTrack').style.transform='translateX('+(-18.45*view.offset)+'vw)';
 showLongSeasonName(view);
 $('#seasonIndex').textContent=(view.index+1)+' / '+n;
 seasonArt();
 mx=view.index;position()
}
function episodeText(e,s){
 const v=e.versions[e.selected],p=bookmark(seriesView.id,v.key),resume=resumable(p);
 const label=(s.number===null?'Stream ':'Episode ')+String(e.number).padStart(2,'0');
 const text=e.title?'<span class="episodeLabel"><small>'+label+'</small><strong dir="auto">'+safe(episodeName(s,e))+'</strong></span>':'<strong>'+label+'</strong>';
 return ico(seen(seriesView.id,v.key)?'check':'play')+text+(resume?'<span class="continue">Resume '+stamp(p.at)+'</span>':'')+
  '<span class="cut">'+(e.versions.length>1?'‹ &nbsp; '+safe(v.label)+' &nbsp; ›':safe(v.label))+'</span>'
}
function showEpisodes(i){
 startOffset=0;fromStart=false;
 const view=seriesView;view.index=i;
 const s=view.seasons[i],hasCuts=s.episodes.some(e=>e.versions.length>1);
 const rows=s.episodes.map((e,j)=>button('episode:'+j,episodeText(e,s),'episodeRow')).join('');
 const content='<div class="seasonSplit"><div class="seasonAside">'+seasonImage(i,'seasonCover')+'</div><div class="seasonPane"><div class="seasonHeading"><h2>'+safe(seasonLabel(s))+'</h2><span id="episodeIndex"></span></div><div class="seasonScroll">'+rows+'</div><div id="episodeFocus" dir="auto"></div></div></div>';
 popup('episodes',seriesFrame(content,'↑ &nbsp; ↓ &nbsp; Episodes &nbsp; &nbsp; '+(hasCuts?'← &nbsp; → &nbsp; Version &nbsp; &nbsp; ':'')+'<b>OK</b> &nbsp; Play &nbsp; &nbsp; '+(viewer==='guest'?'':'<b>▶Ⅱ</b> &nbsp; More &nbsp; &nbsp; ')+'<b>Back</b> &nbsp; Seasons'),s.index);
 positionEpisode();seasonArt();refreshSeriesTitles(view);loadTitles(view,s)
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
