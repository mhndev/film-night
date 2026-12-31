'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const stage=$('#stage'),topbar=$('#top'),overlay=$('#overlay');
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l6 6"/>',
 play:'<path d="M6 3.8 21 12 6 20.2Z" fill="currentColor"/>',
 plus:'<path d="M12 3v18M3 12h18"/>',
 check:'<path d="M3 12l6 6L21 5"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7v.5"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="5"/>',
 home:'<path d="M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4Z"/>',
 shows:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
 movies:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M16 5v14M3 12h18"/>',
 saved:'<path d="M6 4h12v16l-6-4.5L6 20Z"/>',
 lists:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
 together:'<rect x="2.5" y="4" width="12" height="9" rx="1.8"/><path d="M18 10.5h1.7a1.8 1.8 0 0 1 1.8 1.8v5.9a1.8 1.8 0 0 1-1.8 1.8h-8.4a1.8 1.8 0 0 1-1.8-1.8v-1.7"/>',
 captions:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 11h4M14 11h3M7 15h7"/>',
 sound:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.3 6.3a8.3 8.3 0 0 1 0 11.4"/>',
 quality:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
 next:'<path d="M5 4.5 15.5 12 5 19.5Z" fill="currentColor"/><path d="M19 5v14"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
 erase:'<path d="M8 5h14v14H8L2 12ZM12 9l6 6M18 9l-6 6"/>'
};
function ico(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let timer;
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,2800)}
const pages=['Search','Home','Shows','Movies','My List','Lists','Actors'],all=[...new Set(Object.values(shelves).flat())];
if(typeof popularTitles!=='undefined')indexSearchTitles();
reloadTitles();attachChart();restoreFeeds();restoreOrder();
let saved=read('saved',[]).filter(id=>films[id]),progress={},last=[];
restoreWatching();
restoreLists();
let page=1,zone='rail',x=0,y=0,offsets={},filter=0,q='',fa=false,modal='',mx=0,detailId='';
let rows=[],result=[],filters=[],currentKeys=[];
const focus=el=>{if(el)el.focus({preventScroll:true})};
const button=(act,txt,cls='btn',label='')=>'<button type="button" class="'+cls+'" data-act="'+safe(act)+'" '+(label?'aria-label="'+safe(label)+'"':'')+'>'+txt+'</button>';
const types=f=>f.kind==='film'?'Movie':'Series';
function meta(f,hideCategory=false){return '<div class="meta">'+[f.year,f.rating?'★ '+f.rating+' IMDb':'',types(f),f.genre||(!hideCategory&&f.category!=='Recent picks'?f.category:''),f.mins&&f.mins+' min'].filter((s,i,all)=>s&&all.indexOf(s)===i).map(s=>'<span>'+safe(s)+'</span>').join('')+'</div>'}
function title(f){let n=f.name;return '<h1 dir="auto" class="'+(f.id==='5738478'?'epic':n.length>32?'long':n.length>19?'medium':'')+'">'+safe(n)+'</h1>'}
function listButton(id){let yes=saved.includes(id);return button('save:'+id,ico(yes?'check':'plus')+(yes?'In My List':'My List'))}
function poster(id,slot){
 if(page===0&&!films[id]&&searchHints.has(id))return indexedPoster(id,slot);
 const f=films[id],p=progress[id],pct=p&&p.duration?Math.min(100,p.at/p.duration*100):0;
 const rowName=page===1?rows[String(slot).split('-')[0]]?.name:filters[filter];
 if(page===1&&isWideRow(rowName))return wideCard(id,slot);
 if((page===2||page===3)&&rowName==='Collections'){
  const group=lookupCollections.find(g=>g.key===id);
  if(group){
   const cover=matchedReleases(group).find(f=>f?.image);
   const art=cover?'<img alt="" data-film="'+cover.id+'" data-art="'+safe(cover.image)+'">':'<span class="collectionInitial">'+safe(group.name[0])+'</span>';
   return button('lookupCard:'+slot+':'+id,art+'<span class="score">'+group.parts.length+' films</span><strong class="caption">'+safe(group.name)+'</strong>','poster collectionCard',group.name)
  }
  const family=liveCards.get(id)||combinedByKey.get(id)||(extendable.has(id)?collectionFor(id):familyById.get(id)),cover=family.cover||family.ids.find(v=>!films[v].remote||films[v].image)||family.ids[0];
  if(page===2&&family.mixed){
   const series=family.ids.filter(v=>films[v].kind==='series').length,movies=family.ids.length-series;
   const years=films[family.ids[0]].year+' – '+films[family.ids.at(-1)].year;
   const info=series+' shows  ·  '+movies+(movies===1?' movie':' movies');
   const art='<img alt="" data-film="'+cover+'" data-art="'+safe(artFor(cover))+'">';
   return button('card:'+slot+':'+family.ids[0],art+'<span><small>'+years+'</small><strong>'+safe(family.name)+'</strong>'+info+'</span>','poster mixedCard',family.name+' '+info)
  }
  return button('card:'+slot+':'+family.ids[0],'<img alt="" data-film="'+cover+'" data-art="'+safe(artFor(cover))+'"><span class="score">'+family.ids.length+(family.mixed?' titles':' films')+'</span><strong class="caption">'+safe(family.name)+'</strong>','poster collectionCard',family.name)
 }
 const byYear=(page===2||page===3&&isMovieFeed(rowName)||page===1&&liveFeeds[rowName])&&['newest','oldest'].includes(orderFor(rowName)[0]);
 const tip=page===1&&practiceRows[rowName]?practiceTips[id]:null;
 const family=page===0&&familyById.get(id);
 const sameTitle=family&&f.year&&(family.mixed||family.labels?.has(id)||family.ids.some(v=>v!==id&&norm(films[v].name)===norm(f.name)));
 const badge=tip?'<span class="score practice">'+safe(tip.topic)+'</span>':byYear&&f.year?'<span class="score year">'+safe(f.year)+'</span>':f.rating?'<span class="score">★ '+f.rating+(sameTitle?' · '+safe(f.year):'')+'</span>':'';
 return button('card:'+slot+':'+id,'<img alt="" '+(page===1&&f.remote?'loading="lazy" ':'')+posterAttribute(id)+(page===1?'src':'data-art')+'="'+safe(artFor(id))+'" draggable="false">'+badge+(page===5&&selectedChart===0?'<span class="rank">'+(Number(slot)+1)+'</span>':'')+(f.remote||tip?'<strong dir="auto" class="caption">'+safe(f.name)+'</strong>':'')+badges(id)+(pct?'<span class="progress"><i style="width:'+pct+'%"></i></span>':''),'poster',f.name);
}
function header(){
 topbar.innerHTML='<div class="now">'+ico(menuIcons[page])+'<span>'+safe(pages[page])+'</span></div><div class="scrim"></div><nav><b>Film Night</b>'+pages.map((t,i)=>button('page:'+i,ico(menuIcons[i])+'<span>'+safe(t)+'</span>',i===page?'chosen':'',t)).join('')+button('account',ico('profile')+'<span>Profile and settings</span>','user','Profiles and settings · '+viewerName())+(roomsOn()?button('room:join',ico('together')+'<span>Join a friend</span>','','Join a friend'):'')+'</nav>';
}
const continueRow='Continue watching';
function onContinueRow(){
 return page===1&&zone==='rail'&&rows[y]?.name===continueRow
}
function home(){
 rows=[];
 function push(name,ids){if(ids.length)rows.push({name,ids})}
 push(continueRow,last.filter(id=>resumable(progress[id])));
 push('Spotlight',shelves.Spotlight);push('My List',saved);push('Favorites',favorites);
 for(const name of ['New releases','Popular series','New series','Iranian series',iranianMovies,...Object.keys(practiceRows),'Recent picks','Movie classics','Featured movies','Acclaimed series','Animation','Drama','Limited series'])push(name,liveFeeds[name]?orderedTitles(shelves[name],name):shelves[name]);
 if(topIDs.length)rows.splice(rows.findIndex(r=>r.name==='New releases')+1,0,{name:'IMDb Top 250   ·   See all in Lists',ids:topIDs.slice(0,12)});
 stage.innerHTML='<section id="info"></section><div class="deckClip"><div id="deck">'+rows.map((r,j)=>'<section class="rail"><h2>'+safe(r.name)+(liveFeeds[r.name]?'<small class="feedCount" data-feed="'+safe(r.name)+'"></small>':'')+'</h2><div class="track"></div></section>').join('')+'</div></div>';
}
function selectResults(){
 if(page===5)return chartRows.slice();
 if(page===4)return (listTab?favorites:saved).slice();
 if(page===0)return rankedIDs();
 if(page===2&&filters[filter]==='Collections')return mixedFamilies.map(f=>f.ids[0]);
 if(page===2)return orderedTitles(filter?shelves[filters[filter]]:allShows(),filters[filter]);
 if(!filter)return allMovies();
 const name=filters[filter];
 if(name==='Collections')return collectionGrid();
 return isMovieFeed(name)?orderedTitles(shelves[name],name):shelves[name].filter(id=>films[id].kind==='film');
}
// Keep only a few screens of posters mounted for large film collections.
// Move the window without touching cards that stay in it. A rebuilt card reloads its
// picture and flashes. Slots keep their order, so one pass over the old cards is enough.
function keepPosters(el,markup){
 const fresh=document.createElement('template'),text=b=>b.innerHTML.replace(/<img[^>]*>/g,'');
 const art=b=>{const i=b.querySelector('img');return i?.dataset.art||i?.getAttribute('src')};
 fresh.innerHTML=markup;
 const old=new Map([...el.children].map(b=>[b.dataset.act,b]));
 let at=el.firstElementChild;
 const drop=until=>{while(at&&at!==until){const next=at.nextElementSibling;at.remove();at=next}};
 for(const card of [...fresh.content.children]){
  const same=old.get(card.dataset.act);
  card.art=art(card);
  if(same&&same.art===card.art&&text(same)===text(card)){drop(same);at=same.nextElementSibling}
  else el.insertBefore(card,at)
 }
 drop(null)
}
// Button actions retain absolute indexes so focus and Back survive page changes.
function posterWindow(el,ids,index,step,size,prefix=''){
 const previous=Number(el.dataset.start)||0;
 const start=Math.max(0,Math.floor(index/step)*step-step);
 const end=Math.min(ids.length,start+size);
 const shown=[...el.children];
 if(!shown.length||previous!==start||shown.length!==end-start||shown.some((b,i)=>!b.dataset.act?.endsWith(':'+ids[start+i]))){
  el.dataset.start=start;
  keepPosters(el,ids.slice(start,end).map((id,i)=>poster(id,prefix+(i+start))).join(''))
 }
 el.style.transition=previous===start?'':'none';
 return start
}
function drawMovieGrid(){
 const el=$('.grid'),cols=page===0?4:7;
 return posterWindow(el,result,zone==='grid'?x:0,cols*4,cols*12)
}
function grid(){
 result=selectResults();
 let empty=page===0&&hasCredits()?(searchBusy||searchStatus==='Checking credits…'?'Checking credits…':nextSearch?'Select Results to check more credits':'No matches for these credits and filters.'):page===4?(listTab?'Select the heart on a title to save it to Favorites.':'Choose + My List on a title to save it to Watchlist.'):page===5?(chartError||'Loading titles…'):searchStatus==='Searching…'?'Looking for more matches…':'No matches. Try fewer letters or reset the filters.';
 const gridEl=$('.grid');
 gridEl.replaceChildren();delete gridEl.dataset.start;
 if(result.length&&(page===3||page===2||page===0))drawMovieGrid();
 else gridEl.innerHTML=result.map((id,i)=>poster(id,i)).join('')||'<div class="empty">'+safe(empty)+'</div>';
 if(page===0){
  const blocked=!result.length&&q.trim()&&(activeFilters()||hasCredits())&&!searchBusy&&!nextSearch;
  if(blocked)empty='No matches with these filters. Select Reset filters to keep your title.';
  const done=$('[data-act="key:done"]');
  done.textContent=blocked?(fa?'حذف فیلترها':'Reset filters'):nextSearch&&!result.length?(fa?'بیشتر':'More'):(fa?'نتایج':'Results');
  done.dataset.reset=blocked?'yes':'no';
  if(blocked&&$('.empty'))$('.empty').textContent=empty
 }
 if(page===0)$('.query span').textContent=q||(fa?'جستجو':'Search by title or year');
 if(page===0||page===5)$('.gridTitle').textContent=browseTitle();
 loadPosters();showArt.watch(stage)
}
function keyboard(){
 let chars=Array.from(fa?'اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئؤة':'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
 currentKeys=chars.concat(['space','delete','swap','clear','done','hide']);
 $('.keyboard').innerHTML=chars.map(c=>button('key:'+c,safe(c),'key')).join('')+button('key:space',fa?'فاصله':'Space','key wide')+button('key:delete',ico('erase'),'key wide','Delete')+button('key:swap',fa?'ABC':'فارسی','key wide')+button('key:clear',fa?'پاک کردن همه':'Clear all','key wide')+button('key:done',fa?'نتایج':'Results','key wide')+button('key:hide',fa?'بازگشت':'Back','key wide');
}
function pageGrid(){
 if(page===actorPage)return renderActors();
 if(page===4){stage.innerHTML=collectionPage();grid();return}
 if(page===5){stage.innerHTML='<div class="page">'+chartMenu()+'</div>';grid();return}
 filters=page===2?['All','Popular series','New series','Acclaimed series','Limited series','Iranian series','Collections']:['All','New releases','Movie classics','Animation',iranianMovies,'Drama','Collections'];
 const mixed=page===2&&filters[filter]==='Collections';
 const results='<div class="gridbox"><div class="grid'+(mixed?' mixedGrid':'')+'"></div></div>';
 stage.innerHTML='<div class="page">'+(page===0?optionsBar()+'<div class="find"><div><div class="query">'+ico('search')+'<span dir="auto"></span></div><div class="keyboard"></div></div><div><h2 class="gridTitle"></h2>'+results+'</div></div>':'<h1>'+pages[page]+(page===2||page===3&&isMovieFeed(filters[filter])?'<small id="showCount"></small>':'')+'</h1>'+(page===4?'':'<div class="filters">'+filters.map((s,i)=>button('filter:'+i,safe(s),'chip'+(i===filter?' chosen':''))).join('')+(page===2&&filters[filter]!=='Collections'?button('sortShows','Sort · '+orderLabel(filters[filter])+'  ▾','chip sortShows'):'')+'</div>')+results)+'</div>';
 if(page===0){keyboard();if(q.trim()!==matchTerm)rescan()}
 grid();
}
function render(){
 header();
 if(page===1)home();else pageGrid();
 position();
}
function position(){
 if(modal==='person')return;
 // A dialog opened from a title page keeps that page's backdrop.
 const titled=titleScreens.includes(modal)||!!modal&&document.body.classList.contains('titled');
 document.body.classList.toggle('titled',titled);
 document.body.classList.toggle('backdrop',titled||page===1);
 if(modal==='seasons'||modal==='episodes')return focusSeries();
 if(modal){focus($$('#overlay button:not(:disabled)')[mx]);if(modal==='detail')positionTitle();if(modal==='similar')positionSimilar();return}
 feedLabels();
 topbar.classList.toggle('open',zone==='nav');
 if(page===1)positionHome();
 if(page===actorPage&&zone!=='grid'&&zone!=='nav')return positionActors();
 if(page===5){
  chartOffset=Math.min(Math.max(0,selectedChart-5),Math.max(0,charts.length-9));
  $('#listTrack').style.transform='translateY('+(-4.42*chartOffset)+'vw)';
  if(zone==='lists')focus($$('.source')[selectedChart]);
 }
 if(zone==='criteria')focus($$('.filterBar button')[x]);
 if(zone==='nav'){focus($$('#top button')[x]);if(page===actorPage)return}
 if(zone==='rail'){
  const track=$$('.rail')[y].querySelector('.track');
  focus(track.children[x-(Number(track.dataset.start)||0)])
 }
 if(zone==='filter')focus($$('.chip')[x]);
 if(zone!=='grid'&&page!==1){
  if((page===3||page===2||page===0)&&Number($('.grid').dataset.start)){drawMovieGrid();loadPosters();showArt.watch(stage)}
  $('.grid').style.transform='none'
 }
 if(zone==='keys')focus($$('.key')[x]);
 if(zone==='grid'){
  if(!result.length){if(page===4)return go('filter',listTab);zone=page===0?'keys':page===5?'lists':'filter';x=page===2||page===3?filter:0;position();return}
  x=Math.min(result.length-1,x);
  const cols=page===0?4:page===5?5:7;
  const el=$('.grid'),prev=Number(el.dataset.start)||0;
  const start=(page===3||page===2||page===0||page===actorPage)?drawMovieGrid():0;
  if(start!==prev)showArt.watch(stage);
  el.style.transform='translateY('+(-Math.floor((x-start)/cols)*(page===0?18.4:page===5?20.5:19.3))+'vw)';
  loadPosters();focus(el.children[x-start]);
  
 }
}
function popup(kind,markup,i=0){
 if(kind!=='seasons'&&kind!=='episodes')stopSeasonArt();
 document.body.classList.remove('opening');
 overlay.className=titleScreens.includes(kind)?'titlePage':'';
 modal=kind;mx=i;if(markup!==null)overlay.innerHTML=markup;overlay.hidden=false;position();showArt.watch(overlay);
}
function box(kind,heading,body,buttons){
 popup(kind,'<div class="minipanel"><h2>'+safe(heading)+'</h2><p>'+safe(body)+'</p><div class="actions">'+buttons+'</div></div>');
}
function closePanel(){
 if(room?.opened)leaveRoom();
 clearNext();fromStart=false;browseSaved=false;startOffset=0;pinEntry=null;hosting='';undoRemoval=null;
 similarTrail.length=0;
 // A page may arrive behind a dialog. Keep the selected title in view on Back.
 if(page===actorPage&&zone==='grid'&&actorState.profile){
  const target=actorState.profile.ids.indexOf(result[x]);
  if(target>=0)x=target
 }else if((page===0||page===2||page===3)&&zone==='grid'){
  const target=selectResults().indexOf(result[x]);
  if(target>=0)x=target
 }else if(page===1&&zone==='rail'&&liveFeeds[rows[y]?.name]){
  const target=orderedTitles(shelves[rows[y].name],rows[y].name).indexOf(rows[y].ids[x]);
  if(target>=0)x=target
 }
 stopSeasonArt();seriesView=null;
 cancelPlayback();
 if(resumeId){
  // Saving progress moves the watched card to the front of the row.
  x=Math.max(0,last.filter(id=>resumable(progress[id])).indexOf(resumeId));
  resumeId=''
 }
 modal='';overlay.hidden=true;overlay.innerHTML='';render();
 resumeFeeds();
}
function details(id,i=0,checked=false){
 detailId=id;seriesView=null;const f=films[id];
 const practice=page===1&&zone==='rail'&&practiceRows[rows[y]?.name]?practiceTips[id]:null;
 const family=detailFamily(id)||playlistStrip(id);
 const edition=family?.labels?.get(id);
 const label=family?.playlist?family.name:family?family.name+(edition?' · '+edition:' collection')+'   /   '+(family.ids.indexOf(id)+1)+' of '+family.ids.length:practice?rows[y].name:f.category;
 const tags=f.kind==='film'?genres.filter(g=>similarGenres(f).includes(g[1])).slice(0,2).map(g=>g[0]).join(' · '):'';
 const alias=page===0&&isAlias(q,f)?[...(titleAliases[id]||[]),...(f.aliases||[])].find(a=>norm(a)===norm(q)):null;
 const describe=()=>brief(id,!family&&tags?tags:label||'',{genre:practice?.topic,hide:!!family||f.kind==='film',
  note:alias?'Also known as '+alias:f.fa,text:practice?.hint||f.desc||seriesView?.summary||''});
 const content=f.kind==='series'?seriesContent(family,id):(family?familyStrip(family,id):'')+relatedStrip(id);
 // A finished lookup can add cards. Keep the viewer on the same button.
 const kept=checked&&overlay.firstElementChild?.titleId===id&&document.activeElement?.dataset.act;
 modal='detail';overlay.innerHTML=titleMarkup(id,content);Object.assign(overlay.firstElementChild,{describe,titleId:id});
 popup('detail',null,i);
 if(kept)focusAction(kept);
 prepareTitle(id);
 if(!checked&&!family?.playlist)findSequels(id,overlay.firstElementChild,family);
}
function changePage(i,collection=0){
 clearTimeout(chartTimer);clearTimeout(lookupTimer);searchSeq++;searchBusy=false;
 if(actorState){clearTimeout(actorState.timer);actorState=null}
 if(i===actorPage)resetActors();
 page=i;if(i===4)listTab=0;if(i===5)openChart(collection);if(i===0)rescan();filter=0;y=0;x=collection;offsets={};zone=['keys','rail','filter','filter','filter','lists','actorTiles'][page];render();if(i===4&&tvPlatform.connected())syncLists();if([1,2,3].includes(i))refreshFeeds();
}
function go(z,i=0,j=0){if(z==='nav')return openMenu(i);zone=z;x=i;y=j;position()}
function back(){
 if(modal){
  if(['pin','profiles','editView','manage','style','erase'].includes(modal))return viewerBack();
  if(modal==='upNext')return watchAction('stopNext');
  if(modal==='episodeMenu')return watchAction('episodeList');
  if(modal==='similar'){details(detailId);return focusAction('similar')}
  if(modal==='detail'&&similarTrail.length){
   const last=similarTrail.pop();
   if(!last.from)return drawSimilar(last);
   details(last.from);return focusAction(last.act)
  }
  if(modal==='person')return cancelPerson();
  if(modal==='episodes')return showSeasons();
  if(modal==='seasons')return leaveSeasons();
  if(modal==='player'||modal==='busy'||modal==='problem'||modal==='login'){
   leaveRoom();
   if(resumeId)return closePanel();
   if(seriesView&&seriesView.id===detailId){cancelPlayback();return showEpisodes(seriesView.index)}
   cancelPlayback();if(detailId){details(detailId);return}
  }
  closePanel();return;
 }
 if(page===actorPage)return actorBack();
 if(page===1&&zone!=='nav')return openMenu();
 if(page===4&&zone==='grid')return go('filter',listTab);
 if(page===5&&zone==='grid'){go('lists',selectedChart);return}
 if(zone==='grid'&&!page){go('keys');return}
 if(!page&&q){q='';rescan();grid();go('keys');return}
 if(page!==1){changePage(1);return}
 box('exit','Leave Film Night?','Lists sync with the website. Viewing progress stays on this TV.',button('close','Stay')+button('exit','Exit'));
}
function action(a){
 if(!a)return;
 const [cmd,v,id]=a.split(':');
 if(locked&&!['pickView','addView','createView','switchView','digit'].includes(cmd))return;
 if(viewerCommands.has(cmd))return viewerAction(cmd,v);
 if(['browseEpisodes','removeCard','undoRemove','watched','restart','markEpisode','nextPlay','episodeList','stopNext'].includes(cmd))return watchAction(cmd,v);
 if(cmd==='captionSetting')return adjustCaption(+v,1,modal==='player');
 if(cmd==='actorSearch')return actorTyping();
 if(cmd==='actorKey')return actorKey(+v);
 if(cmd==='actor')return openActor(+v);
 if(cmd==='actorBack')return actorBack();
 if(cmd==='actorMore')return actorCredits();
 if(cmd==='personKey')return personKeyAction(+v);
 if(cmd==='pickPerson')return choosePerson(+v);
 if(cmd==='choose')return picker(+v);
 if(cmd==='apply'){searchFilters[fieldKeys[choiceFor]]=choiceItems[+v][0];return updateFilters(choiceFor)}
 if(cmd==='chart'){
  if(+v!==selectedChart){openChart(+v);render()}
  if(chartRows.length)return go('grid');
  pullChart();return
 }
 if(cmd==='page')return changePage(+v);
 if(cmd==='room')return roomAction(v);
 if(cmd==='lookupCard'||cmd==='retryCollection'){
  if(cmd==='lookupCard'){zone='grid';x=+v}
  return openLookupCollection(lookupCollections.find(g=>g.key===(id||v)),false,cmd==='retryCollection')
 }
 if(cmd==='findTitle'){zone='grid';x=+v;return openSearchTitle(id)}
 if(cmd==='retryTitle')return openSearchTitle(v,false,true);
 if(cmd==='card'){
  if(page===1){const [r,c]=v.split('-');zone='rail';x=+c;y=+r}else{zone='grid';x=+v}
  if(onContinueRow())return action('resume:'+id);
  return details(id);
 }
 if(cmd==='sortShows')return sortMenu();
 if(cmd==='sortBy')return applyShowOrder(+v);
 if(cmd==='filter'){
  if((page===2&&filters[filter]!=='Collections'||page===3&&isMovieFeed(filters[filter]))&&filter===+v&&zone==='filter')return sortMenu();
  filter=x=+v;zone='filter';render();if(filters[filter]==='Collections')go('grid');return}
 if(cmd==='key'){
  x=currentKeys.indexOf(v);zone='keys';
  if(v==='hide')return changePage(1);
  if(v==='swap'){fa=!fa;keyboard()}
  else if(v==='clear'){q='';clearSearchFilters();rescan();render();return}
  else if(v==='done'){
   if(result.length)go('grid');
   else if(nextSearch)moreResults();
   else if($('[data-act="key:done"]').dataset.reset==='yes'){clearSearchFilters();rescan();render()}
   else notify(searchBusy?'Searching…':'No matches');
   return
  }
  else if(v==='delete')q=q.slice(0,-1);
  else if(q.length<50)q+=v==='space'?' ':v;
  rescan();grid();position();return
 }
 if(cmd==='similar')return openSimilar(detailId);
 if(cmd==='related'){
  if(similarTrail.length>=12)similarTrail.shift();
  similarTrail.push({from:detailId,act:a});return details(v)
 }
 if(cmd==='recommend')return chooseSimilar(v);
 if(cmd==='info'||cmd==='chapter')return details(v);
 if(cmd==='save'||cmd==='favorite')return changeMembership(v,cmd==='save'?'watch':'favorite');
 if(cmd==='refreshLists')return syncLists(true);
 if(cmd==='listTab'){listTab=+v;x=listTab;zone='filter';render();if(result.length)go('grid');return}
 if(cmd==='play'||cmd==='resume'||cmd==='continueShow'){
  if(modal==='problem')forgetPage();
  if(cmd==='play'&&modal==='detail'&&seriesView?.id===v){pauseFeeds();return showSeasons()}
  resumeShow=cmd==='continueShow'?v:'';
  resumeId=cmd==='resume'?v:'';
  detailId=v;return connectFilm(v)
 }
 if(cmd==='skipIntro')return playPastIntro();
 if(cmd==='introTime')return setIntroTime(1);
 if(cmd==='siteAccount'&&viewer!=='guest')return account();
 if(cmd==='close')return closePanel();
 if(cmd==='back')return back();
 if(cmd==='exit'){closePanel();tvPlatform.exit();return}
 playbackAction(cmd,v);
}
function move(k){
 let dx=k===39?1:k===37?-1:0,dy=k===40?1:k===38?-1:0;
 if(modal){
  if(modal==='upNext')stopCountdown();
  if(modal==='pin'){
   const col=mx%3;mx=Math.min(11,Math.max(0,mx+dy*3+(col+dx>=0&&col+dx<3?dx:0)));return position()
  }
  if(modal==='episodeMenu'&&dx&&document.activeElement?.dataset.act==='introTime')return setIntroTime(dx);
  if(modal==='style'&&dx)return adjustCaption(mx,dx,false);
  if(modal==='similar')return moveSimilar(dx,dy);
  if(modal==='detail')return moveTitle(dx,dy);
  if(modal==='person')return movePerson(dx,dy);
  if(modal==='login')return moveLogin(k);
  if(modal==='seasons'||modal==='episodes')return moveSeries(dx,dy);
  let bs=$$('#overlay button:not(:disabled)');mx=Math.min(bs.length-1,Math.max(0,mx+dx*(modal==='select'&&choiceFor===3?10:1)+dy));position();if(modal==='select')bs[mx].scrollIntoView({block:'nearest'});return
 }
 if(zone==='nav'){
  if(dx>0)return closeMenu();
  x=Math.max(0,Math.min(pages.length+(roomsOn()?1:0),x+dy))
 }else if(page===actorPage&&zone!=='grid')return moveActors(dx,dy);
 else if(zone==='criteria'){
  if(dy<0)return go('nav',0);
  if(dy>0)return go('keys',0);
  if(dx<0&&x===0)return go('nav',0);
  x=(x+dx+filterNames.length)%filterNames.length;
 }else if(zone==='lists'){
  if(dx<0||dy<0&&!selectedChart)return go('nav',5);
  if(dx>0&&chartRows.length)return go('grid');
  if(dy){x=Math.max(0,Math.min(charts.length-1,selectedChart+dy));openChart(x);render();return}
 }else if(zone==='rail'){
  if(dx<0&&x===0)return go('nav',1);
  if(dy<0&&onContinueRow())return moreCard(rows[y].ids[x]);
  if(dy<0&&y===0)return go('nav',1);
  if(dy)changeRow(dy);else x+=dx;
  if(liveFeeds[rows[y].name])extendFeed(rows[y].name,x,rows[y].ids.length)
 }else if(zone==='filter'){
  if(dy<0||dx<0&&x===0)return go('nav',page);
  if(page===4){
   if(dy>0){if(result.length)go('grid');return}
   x=Math.max(0,Math.min(2,x+dx));if(x<2)listTab=x;render();return
  }
  if(dy>0)return go('grid');
  if(page===2){
   const count=$$('.filters button').length;
   x=(x+dx+count)%count;
   if(x===filters.length)return position()
  }else x=Math.max(0,Math.min(filters.length-1,x+dx));
  filter=x;render();return
 }else if(zone==='grid'){
  let cols=page===0?4:page===5?5:7;
  if(page===actorPage){
   if(dy<0&&x<cols)return go('actorBar');
   if(dy>0&&x+cols*2>=result.length&&actorState.profile.next&&!actorState.profile.error)actorCredits()
  }
  if(page===5&&dx<0&&x%cols===0)return go('lists',selectedChart);
  if(page===0&&dy<0&&x<cols)return go('criteria',0);
  if(page===3&&(dy>0||dx>0)){
   if(filter&&isMovieFeed(filters[filter]))extendFeed(filters[filter],x,result.length);
   else if(!filter)for(const name of movieNames)extendFeed(name,x,result.length)
  }
  if(page===2&&(dy>0||dx>0)){
   if(filter)extendFeed(filters[filter],x,result.length);
   else for(const name of feedNames)extendFeed(name,x,result.length)
  }
  if(dy>0&&x+cols*3>=result.length&&(page===0||page===5))moreResults();
  if(dy<0&&x<cols&&page===4)return go('filter',listTab);
  if(dy<0&&x<cols)return page===2||page===3?go('filter',filter):go('nav',page);
  if(dx<0&&x%cols===0)return page===0?go('keys',5):go('nav',page);
  if(dx&&x%cols+dx>=0&&x%cols+dx<cols)x=Math.min(result.length-1,x+dx);
  if(dy&&Math.floor(x/cols)+dy<Math.ceil(result.length/cols))x=Math.min(result.length-1,x+dy*cols)
 }else if(zone==='keys'){
  let r=x<36?Math.floor(x/6):6+Math.floor((x-36)/3),c=x<36?x%6:2*((x-36)%3);
  if(r===0&&dy<0)return go('criteria',0);
  if(dx<0&&c===0)return go('nav',0);
  if(dx>0&&c>=(r<6?5:4)&&result.length)return go('grid');
  c=Math.min(5,Math.max(0,c+dx*(r<6?1:2)));r=Math.min(7,r+dy);
  x=r<6?r*6+c:36+3*(r-6)+Math.floor(c/2)
 }
 position();
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.disabled&&(!modal||overlay.contains(b)))action(b.dataset.act)});
document.addEventListener('keydown',e=>{
 const k=tvPlatform.key(e);
 if(roomCard){e.preventDefault();return roomKey(k,e)}
 if(modal==='editView'&&e.target.tagName==='INPUT'){
  if([13,65376,40,38,10009,65385,27].includes(k)){
   e.preventDefault();e.target.blur();mx=0;position()
  }
  return
 }
 if(modal==='pin'&&k>=48&&k<=57){e.preventDefault();if(!e.repeat)enterDigit(String(k-48));return}
 if(modal==='episodes'&&k===10252&&viewer!=='guest'){
  e.preventDefault();if(!e.repeat)episodeMenu();return
 }
 if(modal==='person'&&(k===415||k===10252)){
  e.preventDefault();if(!e.repeat)jumpToNames();return
 }
 if(modal==='person'&&e.key&&e.key.length===1&&k!==13&&/^[a-zA-Z0-9 .'-]|[\u0600-\u06ff]/.test(e.key)){
  e.preventDefault();personPicker.key=0;editName(personPicker.text+e.key);return
 }
 if(modal==='login'&&e.target.tagName==='INPUT'){
  if([13,65376,40,38,10009,65385,27].includes(k)){
   e.preventDefault();e.target.blur();mx=[10009,65385,27].includes(k)?mx:Math.min($$('.login input').length,Math.max(0,mx+(k===38?-1:1)));position()
  }
  return
 }
 if(modal==='player'){e.preventDefault();if(!e.repeat||(!menuOpen&&seekCodes.includes(k)))playerKey(k);return}
 if(!modal&&page===actorPage&&!actorState.profile&&zone!=='nav'){
  if(k===415||k===10252){e.preventDefault();return actorResults()}
  if(k===8&&actorState.text){e.preventDefault();return actorInput(actorState.text.slice(0,-1))}
  if(e.key?.length===1&&/^[\p{L}\p{N} .'-]$/u.test(e.key)&&!e.metaKey&&!e.ctrlKey){
   e.preventDefault();return actorInput(actorState.text+e.key)
  }
 }
 if(!modal&&page===0&&e.key&&e.key.length===1&&/[\p{L}\p{N} ]/u.test(e.key)){e.preventDefault();q=(q+e.key).slice(0,50);rescan();grid();return go('keys',0)}
 if([10009,27,8].includes(k)){e.preventDefault();if(!e.repeat)back();return}
 if(k>=37&&k<=40){e.preventDefault();move(k);return}
 if(k===13||k===32){e.preventDefault();if(!e.repeat)action(document.activeElement.dataset.act);return}
 if((k===415||k===10252)&&!e.repeat){
  e.preventDefault();let b=document.activeElement.dataset.act||'';
  if(!modal&&b.startsWith('findTitle:'))return openSearchTitle(b.split(':')[2],true);
  if(!modal&&b.startsWith('lookupCard:'))return openLookupCollection(lookupCollections.find(g=>g.key===b.split(':')[2]),true);
  if(modal==='similar'&&b.startsWith('recommend:'))chooseSimilar(b.split(':')[1],true);else if(modal==='episodes'||modal==='seasons')action(b);else if(modal==='detail')action('play:'+(/^(?:chapter|related):/.test(b)?b.split(':')[1]:detailId));else if(!modal&&b.startsWith('card:'))action(onContinueRow()?b:'play:'+b.split(':')[2]);
 }
});
topbar.addEventListener('click',e=>{if(!modal&&e.target.closest('.now'))openMenu();else if(!modal&&e.target.closest('.scrim'))closeMenu()});
tvPlatform.register();applyCaptionStyle();
render();warmUp();
overlay.addEventListener('input',e=>{if(e.target.tagName==='INPUT')e.target.parentElement.classList.toggle('full',!!e.target.value)});
overlay.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT')mx=$$('.login input').indexOf(e.target)});
overlay.addEventListener('focusout',e=>{if(e.target.tagName==='INPUT'&&modal==='login')setTimeout(()=>{if(modal==='login'&&document.activeElement===document.body)position()},0)});

// Show the new collections on this update's first launch only.
if(!read('introducedLists',false)&&topIDs.length===250){
 save('introducedLists',true);changePage(5)
}

if(tvPlatform.introduceSync()&&!read('introducedSync271',false)){
 save('introducedSync271',true);changePage(4)
}
if(findViewer(viewer)?.pin||profiles.length>1)chooseViewer(true);
startLists();startFeeds();refreshDirectory();
tvPlatform.onLink(joinCode);
