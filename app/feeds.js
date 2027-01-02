'use strict';
const iranian='Iranian series';
const iranianMovies='Iranian movies';
const popular='Popular series';
// These are site IDs. Keep alternative spellings out of the display titles.
const titleAliases={
 '5291086':['Shin Captain Tsubasa'],
 '5290858':['Road to 2002','Captain Tsubasa Road to Dream'],
 '1314390':['Captain Tsubasa The Great Competition of Europe'],
 '1309975':['Digimon Adventure 1999'],
 '5662884':['Digimon Adventure 02 Revenge of Diaboromon','Revenge of Diaboromon'],
 '5664505':['Digimon Xros Wars','Digimon Cross Wars'],
 '5645500':['Digimon Adventure tri Part 4 Loss','Digimon Tri Loss'],
 '5645501':['Digimon Adventure tri Part 5 Coexistence','Digimon Tri Coexistence'],
 '5645502':['Digimon Adventure tri Part 6 Future','Digimon Tri Future'],
 '5663109':['Extra','Extra English','Learn English','آموزش زبان انگلیسی','اکسترا'],
 '33212':['جدایی نادر از سیمین','جدایی','Jodaei Nader az Simin'],
 '42185':['بچه های آسمان','Bachehaye Aseman'], '674993':['فروشنده','Forushande'],
 '6464':['درباره الی','Darbareye Elly'], '26262':['طعم گیلاس','Taame Gilas'],
 '24913':['گذشته'], '5734254':['یک تصادف ساده'],
 '5290596':['شهرزاد','Shahrzad','Shahrezad','Shahezad','Shahrzaad'],
 '55850':['پایتخت','Paytakht','Paytakhte'], '55859':['شب های برره','Shabhaye Barareh'],
 '5291055':['مختارنامه','Mokhtarnameh'], '5291033':['قهوه تلخ','Ghahve Talkh'],
 '5291153':['هزاردستان','Hezar Dastan'], '5290857':['روزی روزگاری'],
 '5291050':['در چشم باد','Dar Cheshm e Bad'], '1491397':['دایی جان ناپلئون'],
 '5290855':['پاورچین'], '5291789':['ساختمان پزشکان'], '5291223':['خانه سبز'],
 '5290856':['یوسف پیامبر'], '24358':['پدرسالار','Pedar Salar']
};
const seriesFeeds={
 [popular]:{base:chartPath(2),auto:20},
 'New series':{base:'/archive/category/new-tv-show/'},
 [iranian]:{sources:[n=>archiveQuery({kind:'series',language:1}).replace('/?',n===1?'/?':'/'+n+'/?'),
  n=>'/archive/series/country/iran/'+(n===1?'':n+'/')],lifetime:7*24*60*60*1000}
};
const classics='Movie classics',animation='Animation',drama='Drama',releases='New releases';
const movieChart=label=>chartPath(charts.findIndex(([title])=>title===label));
function genreCollection(name){
 const genre=genres.findIndex(([title])=>title===name);
 return {kind:'film',base:movieChart(name),starters:shelves[name].slice(),lifetime:86400000,
  archive:n=>archiveQuery({genre}).replace('/?',n===1?'/?':'/'+n+'/?')}
}
const releasePath=movieChart(releases);
const movieFeeds={
 // Only use the bundled releases until the first live page arrives.
 [releases]:{kind:'film',archive:n=>releasePath+(n===1?'':n+'/')},
 [classics]:{kind:'film',base:movieChart('Classic films'),starters:shelves[classics].slice(),lifetime:86400000},
 [animation]:genreCollection(animation),
 [drama]:genreCollection(drama),
 // Country 1 is Iran. The language filter includes foreign films too.
 [iranianMovies]:{kind:'film',sources:[n=>archiveQuery({country:1}).replace('/?',n===1?'/?':'/'+n+'/?')],
  lifetime:7*24*60*60*1000}
};
const liveFeeds={...seriesFeeds,...movieFeeds};
const liveNames=Object.keys(liveFeeds);
const movieNames=Object.keys(movieFeeds);
const isMovieFeed=name=>movieFeeds[name]?.kind==='film';
const moviePrefill=20,moviePageCache=80;
const feedLifetime=6*60*60*1000;
const feedNames=Object.keys(seriesFeeds);
function feedPath(feed,n){return feed.base+(n>1?n+'/':'')}
function feedKey(name){
 if(name===iranianMovies)return 'iranMovies1';
 return (isMovieFeed(name)?'movieFeed1/':'seriesFeed1/')+name
}
function restoreFeeds(){
 for(const name of liveNames){
  const feed=liveFeeds[name],kind=feed.kind||'series',cached=read(feedKey(name),null);
  feed.at=0;feed.pages=0;feed.archivePages=0;feed.more=true;feed.retry=0;feed.error=false;feed.draft=null;
  if(!cached||!Array.isArray(cached.entries)||!cached.entries.length||!Number.isInteger(cached.pages)||cached.pages<1||cached.pages>(name===iranianMovies?512:feed.sources?128:isMovieFeed(name)?moviePageCache:20))continue;
  if(feed.archive){
   if(!Number.isInteger(cached.archivePages)||cached.archivePages<0||(feed.base?cached.archivePages>=cached.pages:cached.archivePages!==cached.pages))continue;
   feed.archivePages=cached.archivePages
  }
  const rows=cached.entries.filter(f=>f?.kind===kind&&/^\d+$/.test(f.id)&&f.path?.startsWith('/post/'+kind+'/'+f.id+'/'));
  if(rows.length!==cached.entries.length)continue;
  shelves[name]=[...new Set(adopt(rows))];
  feed.at=Number(cached.at)||0;feed.pages=cached.pages;feed.more=!!cached.more
 }
}
function allShows(){
 return [...new Set([...all.filter(id=>films[id].kind==='series'),...feedNames.flatMap(name=>shelves[name])])]
}
function allMovies(){
 return [...new Set([...all.filter(id=>films[id].kind==='film'),...movieNames.flatMap(name=>shelves[name])])]
}
function feedStatus(name){
 const f=liveFeeds[name];
 if(!f)return '';
 const size=shelves[name].length;
 return size+(f.more&&!f.error?'+':'')+(isMovieFeed(name)?' movies':' shows')+(f.busy?'  ·  Loading…':f.error?'  ·  Saved selection':'')
}
function feedLabels(){
 if(modal)return;
 if(page===1)for(const el of $$('.feedCount'))el.textContent=orderLabel(el.dataset.feed)+'  ·  '+feedStatus(el.dataset.feed);
 if(page===3&&isMovieFeed(filters[filter])){
  const count=$('#showCount');
  if(count)count.textContent=feedStatus(filters[filter])+'    /    OK to sort · '+orderLabel(filters[filter])
 }
 if(page===2){
  const label=$('#showCount');
  if(label)label.textContent=filters[filter]==='Collections'?result.length+' collections':feedStatus(filters[filter])||result.length+' shows'
 }
}
function publishFeed(name){
 if(modal)return;
 if(page===1){
  const row=rows.findIndex(r=>r.name===name);
  if(row<0)return;
  const before=rows[row].ids,next=orderedTitles(shelves[name],name);
  const current=zone==='rail'&&y===row?before[x]:null;
  rows[row].ids=next;
  if(current&&next.includes(current))x=next.indexOf(current);
  position()
 }else if(page===(isMovieFeed(name)?3:2)&&(!filter||filters[filter]===name)){
  const current=zone==='grid'?result[x]:null,next=selectResults();
  if(current&&next.includes(current))x=next.indexOf(current);
  result=next;
  drawMovieGrid();loadPosters();showArt.watch(stage);position()
 }
}
// Series combine two site listings. Movies follow the Iran vote chart alone.
const feedQueue=[],feedTransfers=new Set();
let feedsPaused=false;
// Opening a movie takes three requests and the site may allow only a few per minute.
// Fill the shelves slowly, back off after a limit and stay quiet after a viewer request.
const feedPace=60000;
let feedGap=0,nextFeedAt=0,feedClock,lastFeed='';
function pauseFeeds(){
 feedsPaused=true;
 for(const controller of feedTransfers)controller.abort();
 for(const req of feedQueue.splice(0))req.reject(Error('Paused'))
}
function resumeFeeds(){
 if(!feedsPaused||movie||document.hidden)return;
 feedsPaused=false;
 refreshFeeds()
}
// How far past its refresh time a row is. 1 means just due, and a row without saved data comes first.
const overdue=feed=>(Date.now()-feed.at)/(feed.lifetime||feedLifetime);
// At one page a minute a full refresh of every row takes hours. Serve the visible row,
// then the newest page of each row that is due, then finish one row before the next.
function nextRequest(){
 const current=page===1?rows[y]?.name:filters[filter];
 const turn=({name})=>{
  const feed=liveFeeds[name];
  if(name===current)return Infinity;
  if(!feed)return 0;
  const late=overdue(feed);
  return late>=1&&!feed.draft?.pages&&!feed.pending?.pages?1e9+late:late
 };
 let best=0;
 feedQueue.forEach((req,i)=>{
  const gain=turn(req)-turn(feedQueue[best]);
  if(gain>.01||gain>-.01&&req.name===lastFeed)best=i
 });
 return feedQueue.splice(best,1)[0]
}
// Show and save new titles from the first page at once. The full refresh may need several evenings.
function showNewest(name,feed,ids){
 const known=new Set(shelves[name]),fresh=ids.filter(id=>!known.has(id));
 if(!fresh.length)return;
 shelves[name]=[...fresh,...shelves[name]];
 if(feed.at&&feed.pages<=(isMovieFeed(name)&&name!==iranianMovies?moviePageCache:feed.sources?512:20)){
  const entries=shelves[name].map(id=>safePoster(films[id]));
  save(feedKey(name),{entries,pages:feed.pages,archivePages:feed.archivePages,more:feed.more,at:feed.at})
 }
 publishFeed(name)
}
// Pages read so far in a refresh. A movie interrupts it, and it continues from here.
function feedDraft(feed){
 if(!feed.draft||Date.now()-feed.draft.at>=(feed.lifetime||feedLifetime))feed.draft={at:Date.now(),ids:new Set(),seen:new Set(),pages:0,archivePages:0,chart:false};
 return feed.draft
}
function drainPages(){
 if(feedsPaused||document.hidden||movie)return;
 while(feedQueue.length&&feedTransfers.size<2){
  const wait=Math.max(nextFeedAt,coolUntil,feedGap&&viewerAt+60000)-Date.now();
  if(wait>0){clearTimeout(feedClock);feedClock=setTimeout(drainPages,wait);return}
  nextFeedAt=Date.now()+feedGap;
  const req=nextRequest(),controller=new AbortController();
  lastFeed=req.name;
  feedTransfers.add(controller);
  Promise.resolve().then(()=>memberPage(req.url,true,controller.signal)).then(html=>{
   // A limit doubles the gap. Return to the normal pace step by step.
   if(feedGap>feedPace)feedGap=Math.max(feedPace,feedGap-feedPace/4);
   req.resolve(html)
  },e=>{
   if(e.limited&&!controller.signal.aborted&&!feedsPaused){feedGap=Math.min(feedGap*2,240000);feedQueue.unshift(req)}
   else req.reject(e)
  }).finally(()=>{
   feedTransfers.delete(controller);drainPages()
  })
 }
}
function feedPage(url,name){
 if(feedsPaused||movie||document.hidden)return Promise.reject(Error('Paused'));
 return new Promise((resolve,reject)=>{feedQueue.push({url,name,resolve,reject});drainPages()})
}
async function loadIranian(name,feed){
 const movies=name===iranianMovies,kind=feed.kind||'series';
 // Resume an interrupted first movie sync. A refresh keeps its complete
 // predecessor visible until the replacement finishes.
 if(movies&&!feed.pending&&feed.more&&feed.pages&&Date.now()-feed.at<feed.lifetime){
  feed.pending={items:new Map(shelves[name].map(id=>[id,films[id]])),pages:feed.pages,
   source:0,page:feed.pages+1,seen:new Set(shelves[name])}
 }
 const state=feed.pending ||= {items:new Map(),pages:0,source:0,page:1,seen:new Set()};
 const show=(checkpoint=false)=>{
  shelves[name]=adopt([...state.items.values()]);
  if(checkpoint){
   feed.pages=state.pages;
   if(!feed.at||!feed.more)feed.at=Date.now();
   const entries=shelves[name].map(id=>safePoster(films[id]));
   save(feedKey(name),{entries,pages:feed.pages,more:feed.more,at:feed.at})
  }
  publishFeed(name)
 };
 while(state.source<feed.sources.length){
  if(document.hidden||movie)return;
  const path=feed.sources[state.source];
  const url=path(state.page);
  const html=await feedPage(url,name);
  if(needsLogin(html))throw Error('Sign in');
  const {items,next}=parseCatalog(html,url);
  const titles=items.filter(f=>f.kind===kind);
  if(!titles.some(f=>!state.seen.has(f.id))||next&&(next!==path(state.page+1)||state.page>=(movies?512:64)))throw Error('Unexpected archive page');
  for(const f of titles){
   state.seen.add(f.id);
   if(!state.items.has(f.id))state.items.set(f.id,f)
  }
  state.pages++;
  if(feed.at&&state.pages===1)showNewest(name,feed,adopt(titles));
  if(movies){
   if(feed.more&&next&&(state.page===1||state.page===5||state.page%20===0))show(true)
  }else if(!feed.at&&state.source===0&&(state.page===1||state.page%5===0))show();
  if(next)state.page++;
  else{state.source++;state.page=1;state.seen.clear()}
  if(state.source<feed.sources.length)await new Promise(resolve=>setTimeout(resolve,350))
 }
 feed.more=false;feed.retry=0;show(true);
 feed.pending=null
}
// A collection can start with a finite chart, a paged archive, or both.
// The first archive pages can overlap the chart completely.
async function loadMovieCollection(name,feed,fresh){
 const replacing=!!feed.at&&!fresh;
 const draft=fresh?null:feedDraft(feed),ids=draft?.ids||new Set(shelves[name]),seen=draft?.seen||new Set();
 let pages=(draft||feed).pages,archivePages=(draft||feed).archivePages;
 // Nothing is published until a refresh has all its pages, so keep the count for the next try.
 const count=(found,more)=>{
  pages++;if(more)archivePages++;
  if(!fresh){if(pages===1)showNewest(name,feed,found);Object.assign(draft,{pages,archivePages})}
 };
 const readPage=async(url,expected)=>{
  const html=await feedPage(url,name);
  if(needsLogin(html))throw Error('Sign in');
  const {items,next}=parseCatalog(html,url);
  const filmsOnly=items.filter(f=>f.kind==='film');
  if(!filmsOnly.length||next&&next!==expected)throw Error('Unexpected movie page');
  return {filmsOnly,next}
 };
 const publish=more=>{
  shelves[name]=[...ids];
  if(!fresh)feed.at=Date.now();
  fresh=true;feed.draft=null;feed.pages=pages;feed.archivePages=archivePages;feed.more=more;feed.retry=0;
  if(pages<=moviePageCache){
   const entries=shelves[name].map(id=>safePoster(films[id]));
   save(feedKey(name),{entries,pages,archivePages,more,at:feed.at})
  }
  publishFeed(name)
 };
 const delay=()=>new Promise(resolve=>setTimeout(resolve,300));
 if(!fresh&&feed.base&&!draft.chart){
  for(;;){
   if(document.hidden||movie)return;
   const {filmsOnly,next}=await readPage(feedPath(feed,pages+1),feedPath(feed,pages+2));
   if(!filmsOnly.some(f=>!ids.has(f.id))||next&&pages>=31)throw Error('Repeated chart');
   const found=adopt(filmsOnly);
   for(const id of found)ids.add(id);
   count(found);
   if(!next)break;
   await delay()
  }
  for(const id of feed.starters)ids.add(id);
  draft.chart=true;
  if(!feed.archive||!replacing)publish(!!feed.archive)
 }
 if(!feed.archive)return;
 const end=archivePages<moviePrefill?moviePrefill:archivePages+5;
 while(archivePages<end){
  await delay();
  if(document.hidden||movie)return;
  const {filmsOnly,next}=await readPage(feed.archive(archivePages+1),feed.archive(archivePages+2));
  if(!filmsOnly.some(f=>!seen.has(f.id)))throw Error('Repeated archive page');
  const found=adopt(filmsOnly);
  for(const id of found){ids.add(id);seen.add(id)}
  count(found,true);
  if(!next||archivePages===end||!replacing&&(archivePages%5===0||!feed.base&&archivePages===1))publish(!!next);
  if(!next)return
 }
}
async function loadFeed(name,more=false){
 const feed=liveFeeds[name];
 if(feedsPaused||!feed||feed.busy||!tvPlatform.connected()||document.hidden||movie||Date.now()<feed.retry)return;
 const fresh=feed.at&&Date.now()>=feed.at&&Date.now()-feed.at<(feed.lifetime||feedLifetime);
 const prefilling=feed.auto>feed.pages||(feed.sources&&feed.more)||(feed.archive&&feed.archivePages<moviePrefill);
 if(fresh&&(!feed.more||!more&&!prefilling))return;
 feed.busy=true;feed.error=false;feedLabels();
 let hasNext=true;
 try{
  if(feed.sources)return await loadIranian(name,feed);
  if(isMovieFeed(name))return await loadMovieCollection(name,feed,fresh);
  // Stop following pagination if a page repeats or links out of its archive.
  const draft=fresh?null:feedDraft(feed),ids=draft?.ids||new Set(shelves[name]);
  let pages=(draft||feed).pages;
  const batch=feed.auto>pages?feed.auto-pages:fresh?2:5-pages;
  for(let n=0;n<batch&&hasNext;n++){
   if(document.hidden||movie)throw Error('Paused');
   const url=feedPath(feed,pages+1);
   const html=await feedPage(url,name);
   if(needsLogin(html))throw Error('Sign in');
   const data=parseCatalog(html,url);
   const entries=data.items.filter(f=>f.kind==='series');
   if(!entries.length||!entries.some(f=>!ids.has(f.id)))throw Error('No new series');
   if(data.next&&data.next!==feedPath(feed,pages+2))throw Error('Unexpected page');
   const found=adopt(entries);
   for(const id of found)ids.add(id);
   pages++;hasNext=!!data.next;
   if(draft){if(pages===1)showNewest(name,feed,found);draft.pages=pages}
   if(hasNext&&n+1<batch)await new Promise(resolve=>setTimeout(resolve,240))
  }
  feed.draft=null;feed.pages=pages;feed.more=hasNext;feed.retry=0;
  if(!fresh)feed.at=Date.now();
  shelves[name]=[...ids];
  // Retain a bounded prefix. A saved cursor always follows its last full page.
  if(pages<=20){
   const entries=shelves[name].map(id=>safePoster(films[id]));
   save(feedKey(name),{entries,pages,more:hasNext,at:feed.at})
  }
  publishFeed(name)
 }catch(_){
  if(!feedsPaused&&!movie&&!document.hidden){feed.draft=null;feed.error=true;feed.retry=Date.now()+30000}
 }finally{feed.busy=false;feedLabels()}
}
function afterFeedLogin(){
 for(const name of liveNames)liveFeeds[name].retry=0;
 refreshFeeds()
}
function refreshFeeds(){
 if(!tvPlatform.connected()||document.hidden||movie)return;
 for(const name of liveNames)loadFeed(name)
}
function extendFeed(name,index,length){
 if(index+16>=length)loadFeed(name,true)
}
function startFeeds(){
 if(!tvPlatform.connected())return;
 feedGap=feedPace;
 refreshFeeds();
 document.addEventListener('visibilitychange',()=>document.hidden?pauseFeeds():resumeFeeds());
 setInterval(()=>{if(!modal&&[1,2,3].includes(page))refreshFeeds()},15*60*1000)
}

// Keep website order in shelves and in the page cache. Sort copies for display.
const showOrders=[
 ['rating','IMDb rating','Highest IMDb rating'],
 ['newest','Newest','Year · newest first'],
 ['oldest','Oldest','Year · oldest first'],
 ['title','A–Z','Title · A–Z'],
 ['original','Site order','Original site order']
];
const rowOrders=[['votes','Popularity','Popularity · most votes'],...showOrders.slice(0,4)];
let showOrder=0,iranianOrder=0,movieOrder=0;
const defaultMovieOrders={[classics]:1,[animation]:1,[drama]:1,[releases]:2};
const collectionOrders={...defaultMovieOrders};
function activeRow(){return page===1?rows[y]?.name:filters[filter]}
function orderFor(name){
 if(collectionOrders[name]!==undefined)return rowOrders[collectionOrders[name]];
 if(name===iranianMovies)return rowOrders[movieOrder];
 if(name===iranian)return rowOrders[iranianOrder];
 return showOrders[showOrder]
}
function orderLabel(name){return orderFor(name)[1]}
function restoreOrder(){
 for(const name of Object.keys(collectionOrders)){
  const key=read('movieOrder/'+name,'');
  const i=rowOrders.findIndex(entry=>entry[0]===key);
  collectionOrders[name]=i<0?defaultMovieOrders[name]:i
 }
 movieOrder=Math.max(0,rowOrders.findIndex(([key])=>key===read('iranianMovieOrder','votes')));
 iranianOrder=Math.max(0,rowOrders.findIndex(([key])=>key===read('iranianOrder','votes')));
 showOrder=Math.max(0,showOrders.findIndex(([key])=>key===read('showOrder','rating')))
}
function orderedTitles(ids,name){
 const order=orderFor(name)[0];
 if(order==='original')return ids.slice();
 return ids.slice().sort((a,b)=>{
  const left=films[a],right=films[b];
  if(order==='title')return left.name.localeCompare(right.name,'en',{numeric:true,sensitivity:'base'});
  const field=order==='rating'||order==='votes'?order:'year';
  const l=Number(left[field])||0,r=Number(right[field])||0;
  if(!l||!r)return Number(!l)-Number(!r);
  return order==='oldest'?l-r:r-l
 })
}
function sortMenu(){
 const name=activeRow(),local=name===iranian||isMovieFeed(name);
 const options=local?rowOrders:showOrders,index=options.indexOf(orderFor(name));
 const hint=local?name+' only. Popularity uses IMDb vote counts.':'Applies to Shows except Iranian series.';
 popup('sort','<div class="minipanel picker"><h2>Sort '+(isMovieFeed(name)?'movies':'shows')+'</h2><p>'+hint+'</p><div class="episodeList">'+options.map((entry,i)=>button('sortBy:'+i,(i===index?'✓  ':'')+entry[2])).join('')+'</div></div>',index)
}
function applyShowOrder(i){
 const name=activeRow();
 if(collectionOrders[name]!==undefined){
  if(!rowOrders[i])return;
  collectionOrders[name]=i;save('movieOrder/'+name,rowOrders[i][0])
 }else if(name===iranianMovies){
  if(!rowOrders[i])return;
  movieOrder=i;save('iranianMovieOrder',rowOrders[i][0])
 }else if(name===iranian){
  if(!rowOrders[i])return;
  iranianOrder=i;save('iranianOrder',rowOrders[i][0])
 }else{
  if(!showOrders[i])return;
  showOrder=i;save('showOrder',showOrders[i][0])
 }
 modal='';overlay.hidden=true;overlay.innerHTML='';offsets={};
 if(page===1)x=0;
 else {zone='filter';x=filter}
 render()
}
