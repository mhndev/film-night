'use strict';
// The site uses a toggle, not a set operation. Check current membership before
// writing and read the actual collection afterwards, including after a timeout.
let favorites=[],listTab=0,listStatus='Checking the website…',listWork=null,writing=false,listGeneration=0,lastSync=0;
const listNames=['Watchlist','Favorites'];
const heartIcon=active=>'<svg viewBox="0 0 24 24" fill="'+(active?'#ff3656':'none')+'" stroke="'+(active?'#ff3656':'currentColor')+'" stroke-width="2" stroke-linejoin="round"><path d="M12 21 3.2 12.2a5.9 5.9 0 0 1 8.8-8 5.9 5.9 0 0 1 8.8 8Z"/></svg>';
function favoriteButton(id,short=false){
 let on=favorites.includes(id);
 return button('favorite:'+id,heartIcon(on)+(short?'':on?'Favorited':'Favorite'),'btn favoriteBtn',on?'Remove from Favorites':'Add to Favorites')
}
function collectionPage(){
 const groups=[saved,favorites];
 return '<div class="page personal"><div class="personalHead"><h1>My List</h1><span id="listStatus" role="status">'+safe(listStatus)+'</span></div><div class="filters">'+listNames.map((name,i)=>button('listTab:'+i,(i?heartIcon(true):ico('check'))+name+'  ·  '+groups[i].length,'chip'+(i===listTab?' chosen':''))).join('')+button('refreshLists','Refresh','chip refreshLists')+'</div><div class="gridbox"><div class="grid"></div></div></div>'
}
function listMessage(text){
 listStatus=text;
 let e=$('#listStatus');if(e)e.textContent=text
}
function parseLists(html){
 const t=document.createElement('template');t.innerHTML=html;const root=t.content;
 if(needsLogin(html))throw Error('Sign in from your profile');
 if(root.querySelector('a[rel="next"]'))throw Error('Incomplete collection');
 if(!root.querySelector('#filmList')||!root.querySelector('#seriesList')||!root.querySelector('#favoriteListBtn'))throw Error('Lists unavailable');
 const watch=[],favorite=[],items=new Map();
 for(const node of root.querySelectorAll('#filmList .ty-compact-list,#seriesList .ty-compact-list')){
  const buckets=[];
  if(node.classList.contains('watchList'))buckets.push(watch);
  if(node.classList.contains('favoriteList'))buckets.push(favorite);
  if(!buckets.length){if(!node.classList.contains('watchedList'))throw Error('Unknown list');continue}
  const a=node.querySelector('a[href*="/post/"]');if(!a)throw Error('Missing title');
  const url=new URL(a.getAttribute('href'),site),m=url.pathname.match(/^\/post\/(film|series)\/(\d+)\/([^/]+)\/?$/);
  if(!m||url.origin!==site)throw Error('Unexpected title link');
  const [,kind,id,slug]=m;
  for(const bucket of buckets)if(!bucket.includes(id))bucket.push(id);
  let img=a.querySelector('img')||node.querySelector('img');
  const label=compact(a.title||img?.title||img?.alt||a.textContent||node.getAttribute('data-original-title')||'');
  let name=label.split(/\s*\([\d۰-۹]{4}/)[0].trim();
  if(!name||name.length>130)name=decodeURIComponent(slug).replace(/-/g,' ').replace(/\b[a-z]/g,c=>c.toUpperCase()).slice(0,120);
  let item={id,kind,name,path:url.pathname,year:digits(label).match(/\((\d{4})/)?.[1]||'',category:'My List',remote:true};
  const ref=img?.getAttribute('data-src')||img?.getAttribute('src');
  if(ref){let u=new URL(ref,site);if(u.origin===site)item.image=u.href}
  items.set(id,item);
 }
 return {watch,favorite,items:[...items.values()]}
}
async function readLists(){
 let html=await memberPage('/user/watchlist/',true);
 return parseLists(html)
}
function updateLibraryView(){
 if(modal==='detail'){
  if(zone==='rail'){
   const name=rows[y]?.name;
   offsets={};home();let j=rows.findIndex(r=>r.name===name);if(j>=0)y=j
  }
  details(detailId,mx);return
 }
 if(modal)return;
 if(page===1){
  const before=zone==='rail'?rows[y]?.name:'';
  const id=before?rows[y].ids[x]:null;
  offsets={};home();
  if(before){let row=rows.findIndex(r=>r.name===before);if(row>=0)y=row;
   if(row>=0&&rows[row].ids.includes(id))x=rows[row].ids.indexOf(id);
  }
  position()
 }else if(page===4){
  const id=zone==='grid'?result[x]:null,ids=listTab?favorites:saved;
  if(id&&ids.includes(id))x=ids.indexOf(id);
  render()
 }else{
  // Avoid rebuilding search or interrupting text input on background refresh.
  for(const card of $$('.poster')){
   const id=card.dataset.act.split(':').pop();
   card.querySelector('.tag')?.remove();
   card.insertAdjacentHTML('beforeend',badges(id))
  }
 }
}
function badges(id){
 const marks=(saved.includes(id)?ico('check'):'')+(favorites.includes(id)?heartIcon(true):'');
 return marks?'<span class="tag">'+marks+'</span>':''
}
function applyLists(remote,pending=[]){
 for(const f of remote.items){
  if(!films[f.id])films[f.id]=f;
  else if(f.image&&films[f.id].remote&&!films[f.id].image)films[f.id].image=f.image;
 }
 saved=[...new Set([...pending,...remote.watch])].filter(id=>films[id]);
 favorites=remote.favorite.filter(id=>films[id]);
 rememberTitles();
 save('listCache',{watch:saved,favorite:favorites});
 save('saved',saved);lastSync=Date.now();
 listMessage(pending.length?'Some TV titles still need to sync':'Synced with the website');
 updateLibraryView()
}
function restoreLists(){
 const cached=read('listCache',null);
 if(cached){
  saved=cached.watch.filter(id=>films[id]);favorites=cached.favorite.filter(id=>films[id])
 }
 if(!localStorage.getItem('FN2legacyWatch'))save('legacyWatch',saved.slice())
}
function clearListCache(){
 listGeneration++;favorites=[];saved=[];lastSync=0;
 save('legacyWatch',[]);save('unverifiedWatch',[]);save('saved',[]);save('listCache',{watch:[],favorite:[]});rememberTitles();listMessage('Signed out');
}
function listState(html,id,kind){
 const t=document.createElement('template');t.innerHTML=html;
 const button=[...t.content.querySelectorAll('button.watchlist')].find(e=>e.getAttribute('value')===id&&e.getAttribute('value2')===kind);
 if(!button||(!button.classList.contains('btn-warning')&&!button.classList.contains('btn-gray')))throw Error('No list control');
 return button.classList.contains('btn-warning')
}
async function setMembership(id,kind,want,generation){
 if(!/^\d+$/.test(id)||!['watch','favorite'].includes(kind)||!films[id])throw Error('Invalid item');
 const html=await memberPage(films[id].path,true);
 if(needsLogin(html))throw Error('Sign in from your profile');
 if(generation!==listGeneration)throw Error('Session changed');
 if(listState(html,id,kind)!==want){
  // Never retry a toggle automatically, even if its response was lost.
  try{await request('/json/userWatchlist/'+id+'/'+kind+'/',null,true)}catch(_){}
 }
 const remote=await readLists();
 if(generation!==listGeneration)throw Error('Session changed');
 return {remote,verified:remote[kind].includes(id)===want}
}
async function syncLists(explicit=false){
 if(writing||listWork)return listWork;
 if(document.hidden)return;
 const generation=listGeneration;
 listMessage('Checking the website…');
 listWork=(async()=>{
  try{
   let remote=await readLists();
   if(generation!==listGeneration)return;
   const pending=read('legacyWatch',[]).filter(id=>!remote.watch.includes(id));
   // One-time merge only. A later removal on the website must stay removed.
   if(pending.length)save('unverifiedWatch',[...new Set([...pending,...read('unverifiedWatch',[])])]);
   save('legacyWatch',[]);
   for(const id of pending){
    if(generation!==listGeneration)return;
    try{
     const change=await setMembership(id,'watch',true,generation);remote=change.remote;
    }catch(_){}
   }
   if(generation!==listGeneration)return;
   let left=read('unverifiedWatch',[]).filter(id=>!remote.watch.includes(id));
   save('unverifiedWatch',left);applyLists(remote,left);
   if(explicit)notify(left.length?'Check unsynced titles in My List':'Lists refreshed')
  }catch(e){
   if(generation!==listGeneration)return;
   listMessage(e.message.startsWith('Sign in')?'Sign in from your profile to sync':'Could not sync · showing saved lists');
   if(explicit)notify(listStatus)
  }
 })().finally(()=>{listWork=null});
 return listWork
}
async function changeMembership(id,kind){
 if(viewer==='guest')return notify('Switch profiles to edit website lists');
 if(writing)return;
 const generation=listGeneration,watch=kind==='watch',name=watch?'Watchlist':'Favorites';
 const want=!(watch?saved:favorites).includes(id);
 writing=true;
 try{
  if(listWork)await listWork;
  if(generation!==listGeneration)return;
  notify('Updating '+name+'…');listMessage('Saving…');
  const change=await setMembership(id,kind,want,generation);
  if(generation!==listGeneration)return;
  const left=read('unverifiedWatch',[]).filter(v=>!change.remote.watch.includes(v)&&!(watch&&v===id&&change.verified));
  save('unverifiedWatch',left);applyLists(change.remote,left);
  if(!change.verified)throw Error('Unconfirmed');
  notify((want?'Added to ':'Removed from ')+name)
 }catch(e){
  if(generation!==listGeneration)return;
  if(e.message.startsWith('Sign in')){listMessage('Sign in to sync');notify('Sign in from your profile to update lists');return}
  listMessage('Change unconfirmed · select Refresh');
  notify('Could not confirm '+name+'. Refresh My List.')
 }finally{writing=false}
}
function startLists(){
 if(!tvPlatform.connected())return;
 syncLists();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLists()});
 setInterval(()=>{if(!document.hidden&&!modal&&page===4&&Date.now()-lastSync>45000)syncLists()},60000)
}
