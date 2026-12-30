'use strict';
// Portraits and the starting film IDs are bundled as metadata. Load only the
// selected person's movie-site profile. Keep the title search state separate.
const actorPage=6;
let actorState;
function resetActors(){
 if(actorState)clearTimeout(actorState.timer);
 actorState={text:'',keyboard:false,lastKey:0,index:0,rows:featuredActors,profile:null,seq:0,note:''}
}
function actorRank(person,term){
 const key=personKey(term);
 if(!key)return 1;
 let best=0;
 for(const label of [person.name,...person.aliases]){
  const name=words(label),full=personKey(name),parts=name.split(' '),last=parts.at(-1);
  const score=full===key||last===key?9:last.startsWith(key)?8:full.startsWith(key)?7:
   parts.some(p=>p.startsWith(key))?6:full.includes(key)?5:
   key.length>=2&&parts.map(p=>p[0]).join('')===key?4:
   key.length>=5&&parts.some(p=>distance(key,p.slice(0,key.length),1)<=1)?2:0;
  best=Math.max(score,best)
 }
 return best
}
function filterActors(text){
 const a=actorState,seq=++a.seq;
 clearTimeout(a.timer);
 a.text=text.slice(0,55);a.index=0;a.note='';
 const term=a.text.trim();
 a.rows=featuredActors.map(person=>({person,score:actorRank(person,term)})).filter(p=>p.score)
  .sort((a,b)=>b.score-a.score).map(p=>p.person);
 if(personKey(term).length>=3&&tvPlatform.connected()){
  a.note='Searching the site…';
  a.timer=setTimeout(async()=>{
   const current=()=>page===actorPage&&actorState===a&&a.seq===seq&&!a.profile;
   if(!current())return;
   try{
    const found=await findPeople(term);
    if(!current())return;
    const known=new Set(a.rows.flatMap(p=>[p.name,...p.aliases].map(personKey)));
    for(const [name,path] of rankPeople(found,term)){
     const key=personKey(name);
     if(known.has(key)||found.filter(p=>personKey(p[0])===key).length!==1)continue;
     a.rows.push({name,path,aliases:[],ids:[]});known.add(key)
    }
    a.note=''
   }catch(_){if(!current())return;a.note='Featured names only'}
   if(!modal){drawActorTiles();position()}
  },420)
 }
 drawActorTiles();position()
}
function actorPhoto(p){
 const letters=p.name.split(' ').map(part=>part[0]).slice(0,2).join('');
 return '<span class="actorInitial">'+safe(letters)+'</span>'+(p.photo?'<img referrerpolicy="no-referrer" alt="" data-portrait src="https://image.tmdb.org/t/p/w342/'+safe(p.photo)+'">':'')
}
function actorCols(){return actorState.keyboard?4:6}
function drawActorTiles(){
 const a=actorState,cols=actorCols(),el=$('.actorTiles');
 if(!el)return;
 let start=Number(el.dataset.start)||0;
 if(a.index<start)start=Math.floor(a.index/cols)*cols;
 if(a.index>=start+cols*2)start=(Math.floor(a.index/cols)-1)*cols;
 el.dataset.start=start;
 el.innerHTML=a.rows.slice(start,start+cols*2).map((p,i)=>{
  const title=p.path?'Site profile':p.known;
  return button('actor:'+(start+i),actorPhoto(p)+'<span class="actorCaption"><strong'+(p.name.length>17?' class="long"':'')+'>'+safe(p.name)+'</strong><small>'+safe(title)+'</small></span>','actorTile',p.name)
 }).join('')||'<div class="empty">'+(a.note||'No matches. Try a surname.')+'</div>';
 $('.actorCount').textContent=a.rows.length?(a.text.trim()?a.rows.length+(a.rows.length===1?' match':' matches'):a.rows.length+' featured'):'';
 const note=$('.actorNote');if(note)note.textContent=a.rows.length?a.note:'';
}
function actorKeys(){
 const a=actorState;
 a.keys=Array.from(fa?'اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئؤة':'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789').concat(['space','delete','swap','clear','done','back']);
 $('.actorKeys').innerHTML=a.keys.map((k,i)=>button('actorKey:'+i,i<36?k:['Space','Delete',fa?'ABC':'فارسی','Clear','Results','Back'][i-36],'key'+(i>=36?' wide':''))).join('')
}
function renderActors(){
 const a=actorState,p=a.profile;
 if(p){
  result=p.ids;
  stage.innerHTML='<div class="page actorMovies"><div class="actorsHead">'+button('actorBack','‹  Actors','chip')+'<h1>'+safe(p.name)+'</h1><span class="actorCount">'+result.length+(result.length===1?' movie':' movies')+'</span><span class="actorNote">'+safe(result.length?p.note:'')+'</span>'+(p.next&&!p.busy?button('actorMore',p.error?'Retry':'More','chip'):'')+'</div><div class="gridbox"><div class="grid"></div></div></div>';
  if(result.length){drawMovieGrid();loadPosters();showArt.watch(stage)}
  else $('.gridbox').innerHTML='<div class="empty">'+safe(p.note||'No movies found for this profile.')+'</div>';
  return
 }
 result=[];
 const search=button('actorSearch',ico('search')+'<span dir="auto">'+safe(a.text||'Search actors')+'</span>','actorSearch'+(a.keyboard?' active':''));
 stage.innerHTML='<div class="page actorPage"><div class="actorsHead"><h1>Actors</h1><span class="actorCount"></span><span class="actorNote"></span>'+search+'</div><div class="actorBody'+(a.keyboard?' typing':'')+'">'+(a.keyboard?'<div class="actorKeys keyboard"></div>':'')+'<div class="actorTiles"></div></div></div>';
 if(a.keyboard)actorKeys();
 drawActorTiles()
}
function positionActors(){
 const a=actorState;
 if(zone==='actorSearch')return focus($('.actorSearch'));
 if(zone==='actorKeys')return focus($$('.actorKeys button')[a.lastKey]);
 if(zone==='actorBar')return focus($$('.actorsHead button')[x]||$('.actorsHead button'));
 if(zone==='actorTiles'){
  const el=$('.actorTiles'),cols=actorCols();
  if(a.index<+el.dataset.start||a.index>=+el.dataset.start+cols*2)drawActorTiles();
  focus(el.children[a.index-Number(el.dataset.start)])
 }
}
function actorTyping(){
 const a=actorState;
 if(!a.keyboard){a.keyboard=true;renderActors()}
 go('actorKeys')
}
function actorInput(value){
 actorTyping();$('.actorSearch span').textContent=value.slice(0,55)||'Search actors';filterActors(value)
}
function actorResults(){
 if(!actorState.rows.length)return;
 actorState.index=0;go('actorTiles')
}
function actorKey(i){
 const a=actorState,k=a.keys[i];a.lastKey=i;
 if(k==='done')return actorResults();
 if(k==='back')return actorBack();
 if(k==='swap'){fa=!fa;actorKeys();return position()}
 actorInput(k==='delete'?a.text.slice(0,-1):k==='clear'?'':a.text+(k==='space'?' ':k))
}
function moveActors(dx,dy){
 const a=actorState;
 if(zone==='actorBar'){
  if(dy<0||dx<0&&(zone!=='actorBar'||x===0))return go('nav',actorPage);
  if(dy>0&&result.length)return go('grid');
  return go('actorBar',Math.max(0,Math.min($$('.actorsHead button').length-1,x+dx)))
 }
 if(zone==='actorSearch'){
  if(dy<0||dx<0&&(zone!=='actorBar'||x===0))return go('nav',actorPage);
  if(dy>0)return go(a.keyboard?'actorKeys':'actorTiles');
  return
 }
 if(zone==='actorKeys'){
  let r=a.lastKey<36?Math.floor(a.lastKey/6):6+Math.floor((a.lastKey-36)/3);
  let c=a.lastKey<36?a.lastKey%6:2*((a.lastKey-36)%3);
  if(dx<0&&c===0)return go('nav',actorPage);
  if(dy<0&&!r)return go('actorSearch');
  if(dx>0&&c>=(r<6?5:4))return actorResults();
  c=Math.max(0,Math.min(5,c+dx*(r<6?1:2)));r=Math.max(0,Math.min(7,r+dy));
  a.lastKey=r<6?r*6+c:36+3*(r-6)+Math.floor(c/2);return position()
 }
 if(zone==='actorTiles'){
  const cols=actorCols(),last=a.rows.length-1;
  if(dy<0&&a.index<cols)return go('actorSearch');
  if(dx<0&&a.index%cols===0)return go(a.keyboard?'actorKeys':'nav',a.keyboard?0:actorPage);
  a.index=Math.min(last,Math.max(0,a.index+dx+dy*cols));position()
 }
}
function actorBack(){
 const a=actorState;
 if(a.profile){a.profile=null;zone='actorTiles';x=0;render();return}
 if(a.keyboard||a.text){
  clearTimeout(a.timer);a.seq++;a.keyboard=false;a.text='';a.note='';
  a.index=Math.max(0,featuredActors.indexOf(a.rows[a.index]));a.rows=featuredActors;
  zone='actorTiles';render();return
 }
 changePage(1)
}
function openActor(index){
 const a=actorState,person=a.rows[index];
 if(!person)return;
 clearTimeout(a.timer);a.seq++;a.index=index;a.note='';
 for(const id of person.ids){
  if(!films[id]&&actorCatalog[id])adopt([actorCatalog[id]])
 }
 const p=a.profile={...person,ids:person.ids.slice(),pages:0,next:person.path||'',busy:false,note:''};
 zone=p.ids.length?'grid':'actorBar';x=0;render();
 if(tvPlatform.connected())return actorCredits()
}
async function actorCredits(){
 const a=actorState,p=a.profile;
 if(!p||p.busy)return;
 const current=()=>page===actorPage&&actorState===a&&a.profile===p;
 p.busy=true;p.error=false;p.note='Checking credits…';
 function refresh(){
  if(!current()||modal)return;
  const id=zone==='grid'?result[x]:null;
  if(id&&p.ids.includes(id))x=p.ids.indexOf(id);
  if(zone==='actorBar'&&!result.length&&p.ids.length){zone='grid';x=0}
  if(zone==='actorBar'&&(!p.next||p.busy))x=0;
  renderActors();position()
 }
 refresh();
 try{
  let firstPage;
  if(!p.path){
   const rows=await findPeople(p.name);
   if(!current())return;
   const names=[p.name,...p.aliases].map(personKey);
   const exact=rows.filter(([name])=>names.includes(personKey(name)));
   let path=exact.length===1?exact[0][1]:'';
   // Namesakes can have identical display names. Require two saved movie IDs
   // on just one profile before using that profile for additional acting credits.
   if(exact.length===2&&p.ids.length>=2){
    const candidates=[];
    for(const [,url] of exact){
     const html=await memberPage(url,true);if(!current())return;
     if(needsLogin(html))throw Error('Sign in');
     const overlap=parseCatalog(html,url).items.filter(f=>f.kind==='film'&&p.ids.includes(f.id));
     if(overlap.length>=2)candidates.push({url,html})
    }
    if(candidates.length===1){path=candidates[0].url;firstPage=candidates[0].html}
   }
   if(!path){p.note=p.ids.length?'Saved credits':'No unique profile found';return}
   p.path=p.next=path
  }
  const ids=new Set(p.ids);
  for(let n=0;n<3&&p.next;n++){
   const url=p.next;
   const html=firstPage||await memberPage(url,true);firstPage=null;
   if(!current())return;
   if(needsLogin(html))throw Error('Sign in');
   const data=parseCatalog(html,url,2);
   if(data.next&&data.next!==p.path+(p.pages+2)+'/')throw Error('Unexpected page');
   const movies=data.items.filter(f=>f.kind==='film'&&(!films[f.id]||films[f.id].kind==='film'));
   for(const id of adopt(movies))ids.add(id);
   p.ids=[...ids].sort((a,b)=>(films[b].rating||0)-(films[a].rating||0));
   p.next=data.next;p.pages++;
   if(!current()||modal)break
  }
  p.note=p.ids.length?'Highest IMDb first':'No acting credits found'
 }catch(e){
  p.error=true;
  p.note=String(e?.message).startsWith('Sign in')?'Sign in for more':p.ids.length?'Saved credits':'Could not load credits';
  if(!p.path)p.next='retry'
 }finally{p.busy=false;refresh()}
}
