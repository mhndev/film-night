'use strict';
// Each category is a separate website archive. Keep the eight packaged titles
// immediately available until a complete first batch or a saved copy is ready.
const seriesFeeds={
 'Popular series':{base:chartPath(2)},
 'New series':{base:'/archive/category/new-tv-show/'}
};
const feedLifetime=6*60*60*1000;
const feedNames=Object.keys(seriesFeeds);
function feedPath(feed,n){return feed.base+(n>1?n+'/':'')}
function feedKey(name){return 'seriesFeed1/'+name}
function restoreFeeds(){
 for(const name of feedNames){
  const feed=seriesFeeds[name],cached=read(feedKey(name),null);
  feed.at=0;feed.pages=0;feed.more=true;feed.retry=0;feed.error=false;
  if(!cached||!Array.isArray(cached.entries)||!cached.entries.length||!Number.isInteger(cached.pages)||cached.pages<1||cached.pages>20)continue;
  const rows=cached.entries.filter(f=>f?.kind==='series'&&/^\d+$/.test(f.id)&&f.path?.startsWith('/post/series/'+f.id+'/'));
  if(rows.length!==cached.entries.length)continue;
  shelves[name]=[...new Set(adopt(rows))];
  feed.at=Number(cached.at)||0;feed.pages=cached.pages;feed.more=!!cached.more
 }
}
function allShows(){
 return [...new Set([...all.filter(id=>films[id].kind==='series'),...feedNames.flatMap(name=>shelves[name])])]
}
function feedStatus(name){
 const f=seriesFeeds[name];
 if(!f)return '';
 const size=shelves[name].length;
 return size+(f.more&&!f.error?'+':'')+' shows'+(f.busy?'  ·  Loading…':f.error?'  ·  Saved selection':'')
}
function feedLabels(){
 if(modal)return;
 if(page===1)for(const el of $$('.feedCount'))el.textContent='← Sort · '+showOrders[showOrder][1]+'    /    '+feedStatus(el.dataset.feed);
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
  const before=rows[row].ids,next=orderedShows(shelves[name]);
  const track=$$('.rail')[row].querySelector('.track');
  const current=zone==='rail'&&y===row?before[x]:null;
  rows[row].ids=next;
  if(current&&next.includes(current))x=next.indexOf(current);
  const append=before.length<=next.length&&before.every((id,i)=>next[i]===id);
  if(!append){track.innerHTML='';offsets[row]=0}
  const start=append?before.length:0;
  track.insertAdjacentHTML('beforeend',next.slice(start).map((id,i)=>poster(id,row+'-'+(start+i))).join(''));
  showArt.watch(stage);position()
 }else if(page===2&&(!filter||filters[filter]===name)){
  const current=zone==='grid'?result[x]:null,next=selectResults();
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
async function loadFeed(name,more=false){
 const feed=seriesFeeds[name];
 if(!feed||feed.busy||!window.tizen||document.hidden||movie||Date.now()<feed.retry)return;
 const fresh=feed.at&&Date.now()>=feed.at&&Date.now()-feed.at<feedLifetime;
 if(fresh&&(!more||!feed.more))return;
 feed.busy=true;feed.error=false;feedLabels();
 let pages=fresh?feed.pages:0;
 const ids=new Set(fresh?shelves[name]:[]);
 let hasNext=true;
 try{
  // Stop following pagination if a page repeats or links out of its archive.
  const batch=fresh?2:5;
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
 for(const name of feedNames)seriesFeeds[name].retry=0;
 refreshFeeds()
}
function refreshFeeds(){
 if(!window.tizen||document.hidden||movie)return;
 for(const name of feedNames)loadFeed(name)
}
function extendFeed(name,index,length){
 if(index+16>=length)loadFeed(name,true)
}
function startFeeds(){
 if(!window.tizen)return;
 refreshFeeds();
 document.addEventListener('visibilitychange',refreshFeeds);
 setInterval(()=>{if(!modal&&[1,2].includes(page))refreshFeeds()},15*60*1000)
}

// Keep website order in shelves and in the page cache. Sort copies for display.
const showOrders=[
 ['rating','IMDb rating','Highest IMDb rating'],
 ['newest','Newest','Year · newest first'],
 ['oldest','Oldest','Year · oldest first'],
 ['title','A–Z','Title · A–Z'],
 ['original','Site order','Original site order']
];
let showOrder=0;
function restoreOrder(){
 showOrder=Math.max(0,showOrders.findIndex(([key])=>key===read('showOrder','rating')))
}
function orderedShows(ids){
 const order=showOrders[showOrder][0];
 if(order==='original')return ids.slice();
 return ids.slice().sort((a,b)=>{
  const left=films[a],right=films[b];
  if(order==='title')return left.name.localeCompare(right.name,'en',{numeric:true,sensitivity:'base'});
  const field=order==='rating'?'rating':'year';
  const l=Number(left[field])||0,r=Number(right[field])||0;
  if(!l||!r)return Number(!l)-Number(!r);
  return order==='oldest'?l-r:r-l
 })
}
function sortMenu(){
 popup('sort','<div class="minipanel picker"><h2>Sort shows</h2><p>Applies to Shows and both series rows on Home.</p><div class="episodeList">'+showOrders.map((entry,i)=>button('sortBy:'+i,(i===showOrder?'✓  ':'')+entry[2])).join('')+'</div></div>',showOrder)
}
function applyShowOrder(i){
 if(!showOrders[i])return;
 showOrder=i;save('showOrder',showOrders[i][0]);
 modal='';overlay.hidden=true;overlay.innerHTML='';offsets={};
 if(page===1)x=0;
 else {zone='filter';x=filter}
 render()
}
