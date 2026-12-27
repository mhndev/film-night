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
 function add(n,part,link,label){
  if(!groups.has(n))groups.set(n,new Map());
  const group=groups.get(n);
  if(!group.has(part))group.set(part,{number:part,versions:[],selected:0});
  const ep=group.get(part);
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
    add(+digits(season),+digits(part),link,label)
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
  return {number,name:n===null?unknown:number===0?'Specials':'Season '+number,episodes,index:Math.max(0,current),current}
 });
 const imdb=clean(html).match(/https?:\/\/(?:www\.)?imdb\.com\/title\/(tt\d{5,12})\b/i)?.[1];
 return {id,imdb,seasons,index:Math.max(0,seasons.findIndex(s=>s.current>=0))}
}
async function seasonArt(view){
 if(!view.imdb||!window.fetch)return;
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),7000);
 async function lookup(path){
  const res=await fetch('https://api.tvmaze.com/'+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal});
  if(!res.ok)throw Error('Artwork unavailable');
  return res.json()
 }
 try{
  const show=await lookup('lookup/shows?imdb='+view.imdb);
  if(view!==seriesView||!Number.isInteger(show.id)||show.externals?.imdb!==view.imdb)return;
  const images=await lookup('shows/'+show.id+'/seasons');
  if(view!==seriesView||!Array.isArray(images))return;
  for(const season of view.seasons){
   const image=images.find(row=>row.number===season.number)?.image;
   const valid=url=>/^https:\/\/static\.tvmaze\.com\/uploads\/images\/[\w/.-]+$/.test(url);
   if(valid(image?.medium))season.image=image.medium;
   if(valid(image?.original))season.cover=image.original;
  }
  if(modal==='episodes'||modal==='seasons')paintSeasonArt();
 }catch(_){}finally{clearTimeout(timeout)}
}
function seasonImage(i,cls){
 return '<img class="'+cls+'" data-season="'+i+'" alt="" referrerpolicy="no-referrer" src="'+safe(artFor(seriesView.id))+'">'
}
function paintSeasonArt(){
 const view=seriesView;
 for(const img of $$('#overlay [data-season]')){
  const season=view.seasons[+img.dataset.season];
  const src=(img.classList.contains('seasonCover')&&season.cover)||season.image||artFor(view.id);
  if(img.getAttribute('src')===src)continue;
  if(src!==artFor(view.id))img.dataset.fallback=artFor(view.id);
  else delete img.dataset.fallback;
  img.src=src
 }
 $('.artCredit').hidden=!view.seasons.some(s=>s.image||s.cover)
}
function seriesFrame(content,hints){
 const view=seriesView;
 return '<div class="seriesView">'+seasonImage(view.index,'seasonBg')+
  '<div class="seriesContent"><div class="cap"><i></i>Film Night &nbsp; / &nbsp; Series</div>'+
  '<h1 dir="auto">'+safe(films[view.id].name)+'</h1>'+content+'</div>'+
  '<div class="seriesFooter">'+hints+'<span class="artCredit" hidden>Poster art via TVmaze</span></div></div>'
}
function episodeCount(s){return s.episodes.length+(s.episodes.length===1?' episode':' episodes')}
function showSeasons(){
 const view=seriesView,p=progress[view.id];
 const cards=view.seasons.map((s,i)=>{
  const resume=s.episodes.find(e=>e.versions.some(v=>v.key===p?.episode));
  const tag=resume?'<span class="resumeFlag">Resume E'+resume.number+'</span>':'';
  return button('season:'+i,seasonImage(i,'seasonPoster')+tag+'<span class="seasonText"><strong>'+s.name+'</strong>'+episodeCount(s)+'</span>','seasonCard')
 }).join('');
 const content='<div class="seasonHeading"><h2>Choose a season</h2><span id="seasonIndex"></span></div><div class="seasonTrack">'+cards+'</div>';
 popup('seasons',seriesFrame(content,'← &nbsp; → &nbsp; Browse seasons &nbsp; &nbsp; <b>OK</b> &nbsp; View episodes &nbsp; &nbsp; <b>Back</b> &nbsp; Show details'),view.index);
 positionSeason()
}
function positionSeason(){
 const view=seriesView,n=view.seasons.length;
 const offset=Math.min(Math.max(0,view.index-2),Math.max(0,n-5));
 $('.seasonTrack').style.transform='translateX('+(-18.45*offset)+'vw)';
 $('#seasonIndex').textContent=(view.index+1)+' / '+n;
 $('.seasonBg').dataset.season=view.index;paintSeasonArt();
 mx=view.index;position()
}
function episodeText(e,s){
 const v=e.versions[e.selected],p=progress[seriesView.id],resume=v.key===p?.episode&&p.at>=10;
 const label=(s.number===null?'Stream ':'Episode ')+String(e.number).padStart(2,'0');
 return ico('play')+'<strong>'+label+'</strong>'+(resume?'<span class="continue">Resume '+stamp(p.at)+'</span>':'')+
  '<span class="cut">'+(e.versions.length>1?'‹ &nbsp; '+safe(v.label)+' &nbsp; ›':safe(v.label))+'</span>'
}
function showEpisodes(i){
 const view=seriesView;view.index=i;
 const s=view.seasons[i],hasCuts=s.episodes.some(e=>e.versions.length>1);
 const rows=s.episodes.map((e,j)=>button('episode:'+j,episodeText(e,s),'episodeRow')).join('');
 const content='<div class="seasonSplit">'+seasonImage(i,'seasonCover')+'<div class="seasonPane"><div class="seasonHeading"><h2>'+s.name+'</h2><span>'+episodeCount(s)+'</span></div><div class="seasonScroll">'+rows+'</div></div></div>';
 popup('episodes',seriesFrame(content,'↑ &nbsp; ↓ &nbsp; Episodes &nbsp; &nbsp; '+(hasCuts?'← &nbsp; → &nbsp; Version &nbsp; &nbsp; ':'')+'<b>OK</b> &nbsp; Play &nbsp; &nbsp; <b>Back</b> &nbsp; Seasons'),s.index);
 paintSeasonArt();positionEpisode()
}
function positionEpisode(){
 const s=seriesView.seasons[seriesView.index];
 mx=s.index;position();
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
 const suffix=s.number===null?'Stream '+e.number:'S'+s.number+' · E'+e.number;
 return openViewer(e.versions[e.selected],suffix)
}
