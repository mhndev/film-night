'use strict';
// The small resume pointer changes only when the selected stream changes.
// Time updates write one record per stream. Hidden records still resume from details.
let undoRemoval=null,nextTimer=0,nextChoice=null,fromStart=false,browseSaved=false,startOffset=0;
const pointKey=(id,key)=>'point/'+id+'/'+key;
const resumable=p=>!!p&&(p.at>=10||p.intentional===true);
function bookmark(id,key){
 return progress[id]?.episode===key?progress[id]:read(pointKey(id,key),null)
}
function restoreWatching(){
 last=read('last',[]);progress={};
 if(viewer==='guest'){last=[];return}
 // Import v2.31 once. Keep the old data if a write fails.
 const old=read('progress',null);
 if(old){
  let done=true;
  for(const [id,p] of Object.entries(old)){
   if(!p?.episode||!/^\d+$/.test(id))continue;
   if(read('resume/'+id,null))continue;
   if(films[id]?.remote&&!save('title/'+id,safePoster(films[id]))){done=false;continue}
   if(!save(pointKey(id,p.episode),p)||!save('resume/'+id,p.episode))done=false
  }
  if(done)save('progress',undefined)
 }
 const prefix='FN2'+profilePrefix()+'resume/';
 for(const k of storageKeys()){
  if(!k.startsWith(prefix))continue;
  const id=k.slice(prefix.length),key=read('resume/'+id,null);
  if(!/^\d+$/.test(id)||!key)continue;
  const data=read('title/'+id,null);
  if(!films[id]&&data?.id===id&&data.path?.startsWith('/post/'+data.kind+'/'+id+'/'))films[id]=data;
  const p=read(pointKey(id,key),null);
  if(films[id]&&p?.episode===key)progress[id]=p
 }
 last=last.filter(id=>progress[id]&&films[id])
}
function storageKeys(){
 try{return Object.keys(localStorage)}catch(_){return []}
}
function clearWatching(){
 const prefix='FN2'+profilePrefix();
 for(const k of storageKeys())if(k.startsWith(prefix)&&/^(last$|progress$|resume\/|seen\/|point\/|title\/|imdb$)/.test(k.slice(prefix.length)))localStorage.removeItem(k);
 last=[];progress={};undoRemoval=null;learnedFor=null;forgetPage();rememberTitles()
}
const seenKey=(id,key)=>'seen/'+id+'/'+key;
function seen(id,key){return !!read(seenKey(id,key),false)}
function dropCard(id){
 if(last.includes(id)){last=last.filter(v=>v!==id);save('last',last)}
}
function markSeen(id,key,value=true){
 if(!key||viewer==='guest')return;
 save(seenKey(id,key),value||undefined);
 if(!value)return;
 save(pointKey(id,key),undefined);
 if(progress[id]?.episode!==key||continueAfter(id,key))return;
 delete progress[id];save('resume/'+id,undefined);dropCard(id)
}
// A finished episode passes its place to the one Up next would offer. Without
// that, the series leaves Home and opens at its first episode again.
function continueAfter(id,key){
 const seasons=seriesView?.id===id?seriesView.seasons:[];
 const at=s=>s.episodes.findIndex(e=>e.versions[e.selected]?.key===key),si=seasons.findIndex(s=>at(s)>=0);
 const next=si<0?null:nextRegular(seasons,si,at(seasons[si]));
 if(!next)return false;
 const season=seasons[next.si],e=season.episodes[next.ei],episode=e.versions[next.version].key,kept=read(pointKey(id,episode),null);
 const record=resumable(kept)?kept:{at:0,duration:0,episode,intentional:true,season:season.number,number:e.number};
 if(e.still&&!record.still)record.still=e.still;
 if(!save(pointKey(id,episode),record)||!save('resume/'+id,episode))return false;
 progress[id]=record;return true
}
// With no saved place, open after the last watched episode and keep its version.
function placeAfterWatched(id,seasons){
 const prefix='FN2'+profilePrefix()+seenKey(id,''),keys=new Set(storageKeys().filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)));
 if(!keys.size)return 0;
 const order=seasons.flatMap((s,si)=>s.episodes.map((e,ei)=>({si,ei,e,done:e.versions.find(v=>keys.has(v.key))})));
 const at=order.map(o=>!!o.done).lastIndexOf(true);
 if(at<0)return 0;
 const {si,ei,e}=order[at+1]||order[at],source=order[at].done;
 e.selected=Math.max(0,e.versions.findIndex(v=>(v.cut??v.label)===(source.cut??source.label)));
 seasons[si].index=ei;return si
}
function remember(ended=false){
 if(!currentFilm||!movie||movie.resumeBlocked||viewer==='guest')return;
 const id=currentFilm,key=currentEpisode,at=movie.currentTime,duration=movie.duration;
 const state=progressState(at,duration,ended,movie.userSeek);
 if(state==='ignore')return;
 if(state==='watched'){
  if(!movie.completed){markSeen(id,key);movie.completed=true}
  return
 }
 movie.completed=false;
 if(seen(id,key))markSeen(id,key,false);
 const view=seriesView?.id===id?seriesView:null,s=view?.seasons[view.index],e=s?.episodes[s.index];
 const record={at,duration,episode:key};
 if(at<10)record.intentional=true;
 if(s?.number!=null&&e?.versions[e.selected]?.key===key){record.season=s.number;record.number=e.number}
 const still=currentStill();
 if(still)record.still=still;
 const changed=progress[id]?.episode!==key;
 if(!save(pointKey(id,key),record))return;
 if(changed){
  if(films[id]?.remote&&!save('title/'+id,safePoster(films[id])))return;
  if(!save('resume/'+id,key))return
 }
 progress[id]=record;
 if(last[0]!==id){last=[id,...last.filter(v=>v!==id)];save('last',last)}
}
function currentStill(){
 const s=seriesView?.id===currentFilm?seriesView.seasons[seriesView.index]:null,e=s?.episodes[s.index];
 return e?.versions[e.selected]?.key===currentEpisode?e.still||'':''
}
function resumeLabel(p){
 const place=p?.number!=null?'S'+p.season+' E'+p.number:'';
 return place&&!p.at?place:(place&&place+'  ·  ')+stamp(p?.at)
}
function moreCard(id){
 detailId=id;
 viewerPanel('moreCard',films[id].name,resumeLabel(progress[id]),[
  ['resume:'+id,'Resume'],['restart:'+id,'Start over'],
  ...(films[id].kind==='series'?[['browseEpisodes:'+id,'Episodes']]:[]),
  ['info:'+id,'Details'],['watched:'+id,'Mark watched'],['removeCard:'+id,'Remove from row'],['back','Back']
 ])
}
function watchAction(cmd,id){
 if(cmd==='removeCard'){
  undoRemoval=id;dropCard(id);
  return box('removed','Removed from Continue Watching','Your saved position is still available from the title.',button('undoRemove','Undo')+button('back','Done'))
 }
 if(cmd==='undoRemove'){
  if(undoRemoval){last.splice(Math.min(x,last.length),0,undoRemoval);save('last',last)}
  undoRemoval=null;return closePanel()
 }
 if(cmd==='watched'){markSeen(id,progress[id]?.episode);return closePanel()}
 if(cmd==='browseEpisodes'){browseSaved=true;return action('play:'+id)}
 if(cmd==='restart'){fromStart=true;return action('resume:'+id)}
 if(cmd==='markEpisode'){
  const s=seriesView.seasons[seriesView.index],e=s.episodes[s.index],key=e.versions[e.selected].key;
  markSeen(seriesView.id,key,!seen(seriesView.id,key));
  return showEpisodes(seriesView.index)
 }
 if(cmd==='nextPlay'){
  const target=nextChoice;clearNext();
  if(!target||!seriesView)return back();
  seriesView.index=target.si;
  const s=seriesView.seasons[target.si];
  s.episodes[target.ei].selected=target.version;
  loadTitles(seriesView,s);return playEpisode(target.ei)
 }
 if(cmd==='episodeList'){clearNext();resumeId='';return showEpisodes(seriesView.index)}
 if(cmd==='stopNext'){clearNext();return closePanel()}
}
function clearNext(){clearInterval(nextTimer);nextTimer=0;nextChoice=null}
function offerNext(){
 const view=seriesView,target=upcoming();
 if(!target)return false;
 const season=view.seasons[target.si],next=season.episodes[target.ei];
 cancelPlayback();clearNext();nextChoice=target;
 viewerPanel('upNext','Up next',films[view.id].name+'  ·  '+episodeSuffix(season,next),[
  ['nextPlay','Play next',next.versions[target.version].label],['episodeList','Episodes'],['stopNext','Stop']
 ]);
 if(read('autoplay',false)&&!document.hidden){
  let seconds=10;
  const tick=()=>{
   if(modal!=='upNext'||document.hidden||mx!==0){stopCountdown();return}
   if(seconds===0)return watchAction('nextPlay');
   $('.viewerItem small').textContent='Starting in '+seconds--+'s'
  };
  tick();nextTimer=setInterval(tick,1000)
 }
 return true
}
function stopCountdown(){
 clearInterval(nextTimer);nextTimer=0;
 if(modal==='upNext')$('.viewerItem small').textContent=''
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCountdown()});
