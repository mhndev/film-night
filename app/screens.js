'use strict';
// Home and the title pages share one backdrop and one information area. The side menu opens over them.
const walls=document.getElementById('walls');
const rowHeight=19.8,posterPitch=10,widePitch=21.35;
const titleScreens=['detail','seasons','episodes'];

// The site rarely lists a title's IMDb ID in its catalog. A title page has it, so remember it for that
// profile. It selects wide artwork only, never playback.
let learned={},learnedFor=null,releaseIds;
function learnedIds(){
 if(learnedFor!==viewer){learned=read('imdb',{})||{};learnedFor=viewer}
 return learned
}
function learnId(id,imdb){
 const known=learnedIds();
 if(!/^tt\d{5,12}$/.test(imdb||'')||known[id]===imdb)return;
 const entries=Object.entries(known).filter(([key])=>key!==id).slice(-399);
 learned=Object.fromEntries([...entries,[id,imdb]]);save('imdb',learned)
}
function imdbFor(id){
 const f=films[id];
 if(!f)return '';
 if(!releaseIds){
  releaseIds=new Map();
  for(const h of searchHints.values())if(h.imdb)for(const name of [h.name,...(h.aliases||[])]){
   const key=[h.kind,h.year,norm(name)].join('/');
   releaseIds.set(key,releaseIds.has(key)&&releaseIds.get(key)!==h.imdb?'':h.imdb)
  }
 }
 return posterIds.get(id)||f.imdb||learnedIds()[id]||releaseIds.get([f.kind,f.year,norm(f.name)].join('/'))||''
}
function wideArt(id){
 if(shelves.Spotlight.includes(id))return 'art/wide'+id+'.webp';
 const imdb=imdbFor(id);
 return imdb?'https://images.metahub.space/background/large/'+imdb+'/img':''
}

const failedArt=new Map(),wallImages=new Map();
let wallKey='',wallTimer,aheadTimer;
const usableArt=url=>!!url&&!(Date.now()-failedArt.get(url)<300000);
const wallSource=(id,still)=>[still,wideArt(id)].find(usableArt)||'';
function wallImage(url){
 let job=wallImages.get(url);
 if(!job){
  const image=new Image();
  image.alt='';image.src=tvPlatform.picture(url,1280);
  const decoded=image.decode?image.decode():new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject});
  job=decoded.then(()=>image,()=>{failedArt.set(url,Date.now());wallImages.delete(url)});
  wallImages.set(url,job);
  if(wallImages.size>8)wallImages.delete(wallImages.keys().next().value)
 }
 return job
}
// Wait until the row stops sliding. Holding a key then skips the pictures on the way.
function showWall(id,still=''){
 if(!films[id])return;
 const source=wallSource(id,still),key=id+'|'+source;
 if(key===wallKey)return;
 wallKey=key;clearTimeout(wallTimer);
 wallTimer=setTimeout(async()=>{
  const image=source&&await wallImage(source);
  if(wallKey!==key)return;
  if(source&&!image){wallKey='';return showWall(id,still)}
  hangWall(id,image)
 },walls.childElementCount?340:0)
}
function hangWall(id,image){
 const wall=document.createElement('div');
 if(image)wall.append(image);
 else wall.innerHTML='<img class="whole" alt="" '+posterAttribute(id)+'src="'+safe(artFor(id))+'">';
 walls.append(wall);
 void wall.offsetWidth;
 wall.classList.add('in');
 document.body.classList.toggle('plainWall',!image);
 setTimeout(()=>{while(wall.isConnected&&walls.firstChild!==wall)walls.firstChild.remove()},420)
}
function lookAhead(items){
 clearTimeout(aheadTimer);
 aheadTimer=setTimeout(()=>{
  if(movie||document.hidden)return;
  for(const [id,still] of items){
   const source=films[id]&&wallSource(id,still);
   if(source)wallImage(source)
  }
 },450)
}
// A TV's graphics chip prepares each effect the first time it is drawn, which pauses that frame.
// Draw one of each, almost invisible, while Home loads.
function warmUp(){
 if(!tvPlatform.shrinks)return;
 const el=document.createElement('div');
 el.className='warm';el.setAttribute('aria-hidden','true');
 el.innerHTML='<div class="warmFade"></div><div class="warmCard"></div><div class="warmPill"></div><div class="warmPanel"></div>';
 document.body.append(el);setTimeout(()=>el.remove(),1600)
}

function showInfo(el,html){
 if(!el||el.shown===html)return;
 el.shown=html;el.innerHTML='<div>'+html+'</div>'
}
function brief(id,label='',{note='',text=films[id].desc||'',genre,hide=false}={}){
 const f=films[id],facts=meta(genre?{...f,genre}:f,hide);
 // The line under the title may already say the same thing.
 const cap=label&&!facts.includes('<span>'+safe(label)+'</span>')?'<div class="cap">'+safe(label)+'</div>':'';
 return cap+title(f)+facts+
  (note?'<p class="note" dir="auto">'+safe(note)+'</p>':'')+(text?'<p class="synopsis" dir="auto">'+safe(text)+'</p>':'')
}

// Side menu
let menuFrom=null;
const menuIcons=['search','home','shows','movies','saved','lists','people'];
function openMenu(i=page){
 if(zone!=='nav')menuFrom={zone,x,y};
 zone='nav';x=i;position()
}
function closeMenu(){
 if(menuFrom)({zone,x,y}=menuFrom);
 menuFrom=null;position()
}

// Home
const isWideRow=name=>name===continueRow||name==='Spotlight';
function wideCard(id,slot){
 const f=films[id],p=page===1&&rows[String(slot).split('-')[0]]?.name===continueRow?progress[id]:null;
 const pct=p?.duration?Math.min(100,p.at/p.duration*100):0;
 return button('card:'+slot+':'+id,widePicture(id,p?.still)+(pct?'<span class="progress"><i style="width:'+pct+'%"></i></span>':'')+
  '<strong dir="auto" class="caption">'+safe(f.name)+'</strong>'+badges(id),'poster wideCard',f.name)
}
function widePicture(id,still=''){
 const source=wallSource(id,still);
 return source?'<img alt="" data-wide="'+safe(id)+'" data-source="'+safe(source)+'" src="'+safe(tvPlatform.picture(source,400))+'" draggable="false">':
  '<img class="whole" alt="" '+posterAttribute(id)+'src="'+safe(artFor(id))+'" draggable="false">'
}
document.addEventListener('error',e=>{
 const el=e.target,id=el.dataset?.wide;
 if(!id||!films[id])return;
 // Continue with the next source. The last one is the title's own poster.
 e.stopImmediatePropagation();
 failedArt.set(el.dataset.source,Date.now());
 el.insertAdjacentHTML('afterend',widePicture(id));el.remove()
},true);
function rowShape(j){
 return isWideRow(rows[j].name)?{pitch:widePitch,visible:4}:{pitch:posterPitch,visible:9}
}
function drawRow(j,index){
 const el=$$('.rail')[j];
 if(!el)return;
 const {pitch,visible}=rowShape(j),ids=rows[j].ids;
 let start=Math.min(offsets[j]||0,Math.max(0,ids.length-visible));
 if(index!==undefined){
  if(index<start)start=index;
  if(index>=start+visible)start=index-visible+1;
  offsets[j]=start
 }
 const track=el.querySelector('.track'),before=track.firstElementChild;
 const base=posterWindow(track,ids,start,10,35,j+'-');
 track.style.transform='translateX('+(-pitch*(start-base))+'vw)';
 return before!==track.firstElementChild
}
// Move to the card nearest the one above or below, even when the rows have different card sizes.
function changeRow(dy){
 const next=Math.min(rows.length-1,y+dy);
 if(next===y)return;
 const from=rowShape(y),to=rowShape(next);
 const column=Math.round((x-(offsets[y]||0))*from.pitch/to.pitch);
 const start=Math.min(offsets[next]||0,Math.max(0,rows[next].ids.length-to.visible));
 x=Math.min(rows[next].ids.length-1,start+Math.min(to.visible-1,column));y=next
}
function positionHome(){
 const spot=zone==='nav'?menuFrom||{x:0,y:0}:{x,y};
 const row=Math.max(0,Math.min(rows.length-1,spot.y||0)),col=Math.max(0,Math.min(spot.x||0,rows[row].ids.length-1));
 if(zone!=='nav'){y=row;x=col}
 $('#deck').style.transform='translateY('+(-rowHeight*row)+'vw)';
 let fresh=false;
 for(let j=Math.max(0,row-1);j<Math.min(rows.length,row+3);j++)if(drawRow(j,j===row?col:undefined))fresh=true;
 if(fresh)showArt.watch(stage);
 const name=rows[row].name,id=rows[row].ids[col],p=progress[id],resuming=name===continueRow;
 const tip=practiceRows[name]?practiceTips[id]:null;
 showInfo($('#info'),brief(id,resuming?'Resume  ·  '+resumeLabel(p):'',tip?{genre:tip.topic,text:tip.hint}:{})+
  (resuming?'<p class="keyHint">↑ &nbsp; More options</p>':''));
 showWall(id,resuming?p?.still:'');
 const near=[rows[row].ids[col+1]];
 for(const j of [row+1,row-1])if(rows[j])near.push(rows[j].ids[offsets[j]||0]);
 lookAhead(near.map(v=>[v,'']))
}

// Title pages
function titleActions(id){
 const f=films[id],p=progress[id],series=f.kind==='series',resume=resumable(p);
 return '<div class="actions group">'+
  (series&&resume?button('continueShow:'+id,ico('play')+'Resume'+(p.number!=null?' S'+p.season+' E'+p.number:''),'btn'):'')+
  button('play:'+id,series?'Episodes':ico('play')+(resume?'Resume':'Play'),'btn')+
  listButton(id)+favoriteButton(id)+roomButton(id)+button('similar',similarLabel(f))+button('back','Back')+'</div>'
}
const coverPicture=id=>'<img class="cover" alt="" data-title="'+safe(id)+'" '+posterAttribute(id)+'src="'+safe(artFor(id))+'">';
function titleMarkup(id,content){
 const series=films[id].kind==='series';
 return '<section class="titleView'+(series?' series':'')+'"><div class="panel titleInfo"></div>'+
  coverPicture(id)+(series?'<div class="seasonAside"></div>':'')+
  titleActions(id)+'<div class="rows"><div class="shift">'+content+'</div></div>'+
  '<div class="credits"><span class="sourceCredit" hidden>Titles and stills via TVmaze</span><span class="artSources"></span></div></section>'
}
function relatedStrip(id){
 const {ids}=relatedTitles(id,[]);
 if(!ids.length)return '';
 return '<section class="titleRow"><h2>More like this</h2><div class="track group">'+ids.map(v=>
  button('related:'+v,'<img alt="" loading="lazy" '+posterAttribute(v)+'src="'+safe(artFor(v))+'">','related',films[v].name)).join('')+'</div></section>'
}
const titleGroups=()=>$$('#overlay .group').map(group=>[...group.querySelectorAll('button')]);
function slideTrack(track,index,visible,pitch){
 let start=track.start||0;
 if(index<start)start=index;
 if(index>=start+visible)start=index-visible+1;
 track.start=start;
 track.style.transform='translateX('+(-pitch*start)+'vw)'
}
function positionTitle(){
 const view=overlay.firstElementChild,groups=titleGroups();
 const row=Math.max(0,groups.findIndex(group=>group.includes(document.activeElement)));
 view.classList.toggle('inrow',row>0);
 view.classList.remove('seasonChoice');
 view.querySelector('.shift').style.transform='translateY('+(-rowHeight*Math.max(0,row-1))+'vw)';
 groups.forEach((group,j)=>{
  if(!j||!group.length)return;
  const index=j===row?group.indexOf(document.activeElement):group.findIndex(b=>b.classList.contains('current'));
  if(index>=0)slideTrack(group[0].parentElement,index,9,posterPitch)
 });
 const card=row?document.activeElement.dataset.act.split(':')[1]:'';
 showInfo($('.titleInfo'),card&&card!==detailId?brief(card,types(films[card])):view.describe());
 const cover=view.querySelector('.cover'),shown=card||detailId;
 if(cover.dataset.title!==shown)cover.outerHTML=coverPicture(shown);
 showWall(shown)
}
function moveTitle(dx,dy){
 const groups=titleGroups(),all=groups.flat();
 let row=Math.max(0,groups.findIndex(group=>group.includes(all[mx]))),col=groups[row].indexOf(all[mx]);
 if(dx)col=Math.max(0,Math.min(groups[row].length-1,col+dx));
 else{
  if(dy>0&&films[detailId].kind==='series'&&groups.length<2)return action('play:'+detailId);
  const next=groups[row+dy];
  if(!next?.length)return;
  // Skip the open title and start on the next one in its collection.
  const current=next.findIndex(b=>b.classList.contains('current'));
  row+=dy;col=current<0?0:current<next.length-1?current+1:Math.max(0,current-1)
 }
 mx=all.indexOf(groups[row][col]);position()
}
function focusAction(name){
 const at=$$('#overlay button:not(:disabled)').findIndex(b=>b.dataset.act===name);
 if(at>=0){mx=at;position()}
}

// Read the title's page once the viewer stays on it. It holds the seasons and the artwork ID, and Play
// then uses the same copy. The site limits requests, so leave most of each minute's allowance to Play.
let titlePage={id:'',html:'',at:0},titleTimer;
const titleReads=[];
const recentPage=id=>titlePage.id===id&&Date.now()-titlePage.at<300000?titlePage.html:'';
function forgetPage(){titlePage={id:'',html:'',at:0}}
function prepareTitle(id){
 clearTimeout(titleTimer);
 if(recentPage(id))return applyPage(id);
 if(!tvPlatform.connected())return;
 const open=()=>modal==='detail'&&detailId===id&&!movie&&!document.hidden;
 titleTimer=setTimeout(async()=>{
  const now=Date.now();
  while(titleReads.length&&now-titleReads[0]>60000)titleReads.shift();
  if(titleReads.length>=4||now<coolUntil||!open())return;
  titleReads.push(now);
  try{
   const html=await memberPage(films[id].path,true);
   if(needsLogin(html))return;
   titlePage={id,html,at:Date.now()};
   if(open())applyPage(id)
  }catch(_){/* The buttons stay usable. Play asks again. */}
 },900)
}
const pageImdb=html=>clean(html).match(/https?:\/\/(?:www\.)?imdb\.com\/title\/(tt\d{5,12})\b/i)?.[1];
function applyPage(id){
 const html=recentPage(id);
 learnId(id,pageImdb(html));
 if(films[id].kind==='series'&&seriesView?.id!==id){
  const view=seriesModel(html,id,findViewers(html,id));
  if(view.seasons.length){
   seriesView=view;
   attachSeries(view);
   loadTitles(view,view.seasons[view.index])
  }
 }
 position()
}
