'use strict';
const iranian='Iranian series';
const iranianMovies='Iranian movies';
const popular='Popular series';
// These are site IDs. Keep alternative spellings out of the display titles.
const titleAliases={
 '5663109':['Extra','Extra English','Learn English','آموزش زبان انگلیسی','اکسترا'],
 '5662670':['Turkisch fur Anfanger','Turkish for Beginners'],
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
// Country 1 is Iran. The language filter also includes foreign films with
// a few lines in Persian. The site's vote order gives useful early pages.
const liveFeeds={...seriesFeeds,[iranianMovies]:{
 kind:'film',sources:[n=>archiveQuery({country:1}).replace('/?',n===1?'/?':'/'+n+'/?')],
 lifetime:7*24*60*60*1000
}};
const liveNames=Object.keys(liveFeeds);
const feedLifetime=6*60*60*1000;
const feedNames=Object.keys(seriesFeeds);
function feedPath(feed,n){return feed.base+(n>1?n+'/':'')}
function feedKey(name){return name===iranianMovies?'iranMovies1':'seriesFeed1/'+name}
function restoreFeeds(){
 for(const name of liveNames){
  const feed=liveFeeds[name],kind=feed.kind||'series',cached=read(feedKey(name),null);
  feed.at=0;feed.pages=0;feed.more=true;feed.retry=0;feed.error=false;
  if(!cached||!Array.isArray(cached.entries)||!cached.entries.length||!Number.isInteger(cached.pages)||cached.pages<1||cached.pages>(name===iranianMovies?512:feed.sources?128:20))continue;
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
 return [...new Set([...all.filter(id=>films[id].kind==='film'),...shelves[iranianMovies]])]
}
function feedStatus(name){
 const f=liveFeeds[name];
 if(!f)return '';
 const size=shelves[name].length;
 return size+(f.more&&!f.error?'+':'')+(name===iranianMovies?' movies':' shows')+(f.busy?'  ·  Loading…':f.error?'  ·  Saved selection':'')
}
function feedLabels(){
 if(modal)return;
 if(page===1)for(const el of $$('.feedCount'))el.textContent='← Sort · '+orderLabel(el.dataset.feed)+'    /    '+feedStatus(el.dataset.feed);
 if(page===3&&filters[filter]===iranianMovies){
  const count=$('#showCount');
  if(count)count.textContent=feedStatus(iranianMovies)+'    /    OK to sort · '+orderLabel(iranianMovies)
 }
 if(page===2){
  const label=$('#showCount');
  if(label)label.textContent=feedStatus(filters[filter])||result.length+' shows'
 }
}
function publishFeed(name){
 if(modal)return;
 if(page===1){
  const row=rows.findIndex(r=>r.name===name);
  if(row<0)return;
  const before=rows[row].ids,next=orderedTitles(shelves[name],name);
  const track=$$('.rail')[row].querySelector('.track');
  const current=zone==='rail'&&y===row?before[x]:null;
  rows[row].ids=next;
  if(current&&next.includes(current))x=next.indexOf(current);
  if(name===iranianMovies){
   // Appending more pages should not reload visible posters.
   const start=Number(track.dataset.start)||0;
   if(![...track.children].every((b,i)=>b.dataset.act.endsWith(':'+next[start+i])))track.replaceChildren();
   position();return
  }
  const append=before.length<=next.length&&before.every((id,i)=>next[i]===id);
  if(!append){track.innerHTML='';offsets[row]=0}
  const start=append?before.length:0;
  track.insertAdjacentHTML('beforeend',next.slice(start).map((id,i)=>poster(id,row+'-'+(start+i))).join(''));
  showArt.watch(stage);position()
 }else if(page===(name===iranianMovies?3:2)&&(!filter||filters[filter]===name)){
  const current=zone==='grid'?result[x]:null,next=selectResults();
  if(page===3){
   if(current&&next.includes(current))x=next.indexOf(current);
   result=next;
   const el=$('.grid'),start=Number(el.dataset.start)||0;
   if(![...el.children].every((b,i)=>b.dataset.act?.endsWith(':'+next[start+i])))el.replaceChildren();
   drawMovieGrid();loadPosters();position();return
  }
  if(result.length&&result.every((id,i)=>next[i]===id)){
   const start=result.length;
   result=next;
   $('.grid').insertAdjacentHTML('beforeend',next.slice(start).map((id,i)=>poster(id,start+i)).join(''));
   loadPosters();showArt.watch(stage)
  }else{
   if(current&&next.includes(current))x=next.indexOf(current);
   grid()
  }
  position()
 }
}
// Series combine two site listings. Movies follow the Iran vote chart alone.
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
  const html=await memberPage(url,true);
  if(needsLogin(html))throw Error('Sign in');
  const {items,next}=parseCatalog(html,url);
  const titles=items.filter(f=>f.kind===kind);
  if(!titles.some(f=>!state.seen.has(f.id))||next&&(next!==path(state.page+1)||state.page>=(movies?512:64)))throw Error('Unexpected archive page');
  for(const f of titles){
   state.seen.add(f.id);
   if(!state.items.has(f.id))state.items.set(f.id,f)
  }
  state.pages++;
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
async function loadFeed(name,more=false){
 const feed=liveFeeds[name];
 if(!feed||feed.busy||!window.tizen||document.hidden||movie||Date.now()<feed.retry)return;
 const fresh=feed.at&&Date.now()>=feed.at&&Date.now()-feed.at<(feed.lifetime||feedLifetime);
 const prefilling=feed.auto>feed.pages||feed.sources&&feed.more;
 if(fresh&&(!feed.more||!more&&!prefilling))return;
 feed.busy=true;feed.error=false;feedLabels();
 let pages=fresh?feed.pages:0;
 const ids=new Set(fresh?shelves[name]:[]);
 let hasNext=true;
 try{
  if(feed.sources)return await loadIranian(name,feed);
  // Stop following pagination if a page repeats or links out of its archive.
  const batch=feed.auto>pages?feed.auto-pages:fresh?2:5;
  for(let n=0;n<batch&&hasNext;n++){
   if(document.hidden||movie)throw Error('Paused');
   const url=feedPath(feed,pages+1);
   const html=await memberPage(url,true);
   if(needsLogin(html))throw Error('Sign in');
   const data=parseCatalog(html,url);
   const entries=data.items.filter(f=>f.kind==='series');
   if(!entries.length||!entries.some(f=>!ids.has(f.id)))throw Error('No new series');
   if(data.next&&data.next!==feedPath(feed,pages+2))throw Error('Unexpected page');
   for(const id of adopt(entries))ids.add(id);
   pages++;hasNext=!!data.next;
   if(hasNext&&n+1<batch)await new Promise(resolve=>setTimeout(resolve,240))
  }
  feed.pages=pages;feed.more=hasNext;feed.retry=0;
  if(!fresh)feed.at=Date.now();
  shelves[name]=[...ids];
  // Retain a bounded prefix. A saved cursor always follows its last full page.
  if(pages<=20){
   const entries=shelves[name].map(id=>safePoster(films[id]));
   save(feedKey(name),{entries,pages,more:hasNext,at:feed.at})
  }
  publishFeed(name)
 }catch(_){
  feed.error=true;feed.retry=Date.now()+30000
 }finally{feed.busy=false;feedLabels()}
}
function afterFeedLogin(){
 for(const name of liveNames)liveFeeds[name].retry=0;
 refreshFeeds()
}
function refreshFeeds(){
 if(!window.tizen||document.hidden||movie)return;
 for(const name of liveNames)loadFeed(name)
}
function extendFeed(name,index,length){
 if(index+16>=length)loadFeed(name,true)
}
function startFeeds(){
 if(!window.tizen)return;
 refreshFeeds();
 document.addEventListener('visibilitychange',refreshFeeds);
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
const iranianOrders=[['votes','Popularity','Popularity · most votes'],...showOrders.slice(0,4)];
let showOrder=0,iranianOrder=0,movieOrder=0;
function activeRow(){return page===1?rows[y]?.name:filters[filter]}
function orderFor(name){return name===iranianMovies?iranianOrders[movieOrder]:name===iranian?iranianOrders[iranianOrder]:showOrders[showOrder]}
function orderLabel(name){return orderFor(name)[1]}
function restoreOrder(){
 movieOrder=Math.max(0,iranianOrders.findIndex(([key])=>key===read('iranianMovieOrder','votes')));
 iranianOrder=Math.max(0,iranianOrders.findIndex(([key])=>key===read('iranianOrder','votes')));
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
 const name=activeRow(),local=name===iranian||name===iranianMovies;
 const options=local?iranianOrders:showOrders,index=options.indexOf(orderFor(name));
 const hint=local?name+' only. Popularity uses IMDb vote counts.':'Applies to Shows except Iranian series.';
 popup('sort','<div class="minipanel picker"><h2>Sort '+(name===iranianMovies?'movies':'shows')+'</h2><p>'+hint+'</p><div class="episodeList">'+options.map((entry,i)=>button('sortBy:'+i,(i===index?'✓  ':'')+entry[2])).join('')+'</div></div>',index)
}
function applyShowOrder(i){
 if(activeRow()===iranianMovies){
  if(!iranianOrders[i])return;
  movieOrder=i;save('iranianMovieOrder',iranianOrders[i][0])
 }else if(activeRow()===iranian){
  if(!iranianOrders[i])return;
  iranianOrder=i;save('iranianOrder',iranianOrders[i][0])
 }else{
  if(!showOrders[i])return;
  showOrder=i;save('showOrder',showOrders[i][0])
 }
 modal='';overlay.hidden=true;overlay.innerHTML='';offsets={};
 if(page===1)x=0;
 else {zone='filter';x=filter}
 render()
}
