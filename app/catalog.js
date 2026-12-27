'use strict';
const charts=[
 ['IMDb Top 250','imdb-top-250'],['Top TV shows','imdb-top-250-tv-series'],['Popular shows','most-popular-tv-shows'],
 ['Classic films','top-100-classic-movies'],['Drama','top-100-drama-movies'],['Action','top-100-action-movies'],['Comedy','top-100-comedy-movies'],['Horror','top-100-horror-movies'],['Animation','top-100-animation-movies'],['Sci-Fi','top-100-sci-fi-movies'],['Psychological','top-200-psychological-movies'],['Romance','top-50-romantic-movies'],['Documentaries','top-500-documentary-movies'],['International','top-foreign-movies'],['Criterion','criterion-collection-films'],['Sight and Sound','sight-and-sound'],['James Bond','the-james-bond-films'],['Marvel','marvel-cinematic-universe'],['DC','all-dc-movies'],['Star Wars','star-wars-movies'],
 ['Persian dubs','/archive/category/dubbed-films/'],['Iranian movies','/archive/film/country/iran/'],['New releases','/archive/category/new-films/'],['Kids','/archive/category/safe-for-children/'],['Anime','/archive/category/anime/?type=film']
];
const chartPath=i=>charts[i][1].startsWith('/')?charts[i][1]:'/archive/playlist/show/'+charts[i][1]+'/';
const digits=s=>String(s??'').replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15)).replace(/٫/g,'.');
const compact=s=>String(s||'').replace(/\s+/g,' ').trim();
const genres=[['All genres','all',''],['Action',1,'اکشن'],['Adventure',2,'ماجراجویی'],['Animation',3,'انیمیشن'],['Comedy',5,'کمدی'],['Crime',6,'جنایی'],['Documentary',7,'مستند'],['Drama',8,'درام'],['Family',9,'خانوادگی'],['Fantasy',10,'فانتزی'],['History',11,'تاریخی'],['Horror',12,'ترسناک'],['Mystery',15,'معمایی'],['Romance',16,'عاشقانه'],['Sci-Fi',17,'علمی تخیلی'],['Thriller',19,'هیجان انگیز'],['War',20,'جنگی'],['Western',21,'وسترن']];
function words(s){return digits(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[^a-z0-9\u0621-\u06ff]+/g,' ').trim()}
function norm(s){return words(s).replace(/ /g,'')}
// Website labels use Persian digits and rounded units, e.g. ۱ میلیون و ۲۱۲ هزار رای.
function siteVotes(text){
 const count=digits(text).match(/از\s*10\s*با\s*([\d٬, .]+(?:(?:هزار|میلیون|و)[\d٬, .]*)*)\s*ر[اأ]ی/);
 if(!count)return 0;
 let total=0;
 for(const [,value,unit] of count[1].replace(/[٬,]/g,'').matchAll(/(\d+(?:\.\d+)?)\s*(میلیون|هزار)?/g))
  total+=Number(value)*(unit==='میلیون'?1000000:unit==='هزار'?1000:1);
 return Math.round(total)
}
function parseCatalog(markup,source='',role=null){
 const t=document.createElement('template');t.innerHTML=markup;
 const dom=t.content,items=new Map(),posts=Array.from(dom.querySelectorAll('.postMeta'));
 let boxes=posts.length?posts:Array.from(dom.querySelectorAll('.col-lg-8 .rtl.row.col-md-6'));
 if(!boxes.length&&!dom.querySelector('.content,.col-lg-8'))boxes=[...dom.querySelectorAll('a[href*="/post/"]')];
 for(const row of boxes){
  try{
   if(role!==null&&!matchesRole(row,role))continue;
   const a=row.matches('a')?row:row.querySelector('h3 a[href*="/post/"],a[href*="/post/"]');
   if(!a)continue;
   const addr=new URL(a.getAttribute('href'),site);
   if(addr.origin!==site)continue;
   const m=addr.pathname.match(/^\/post\/(film|series)\/(\d+)\/([^/]+)\/?$/);
   if(!m)continue;
   const [,kind,id,slug]=m;
   const img=row.querySelector('img'),labels=[...row.querySelectorAll('a[href*="/post/"]')].map(e=>compact(e.textContent)).filter(Boolean);
   const label=compact(labels[0]||img?.alt||a.getAttribute('title')||a.textContent);
   const yr=digits(label).match(/\(((?:19|20|18)\d\d)/);
   let title=label.split(/\s*\([\d۰-۹]{4}/)[0].trim();
   if(!title||title.includes('…')||title.includes('...')||title.length>140)title=decodeURIComponent(slug).replace(/-/g,' ').replace(/\b[a-z]/g,c=>c.toUpperCase()).slice(0,120);
   const item=items.get(id)||{id,kind,name:title,path:addr.pathname,year:yr?.[1]||'',category:'Site results',remote:true};
   if(img){
    const ref=img.getAttribute('data-src')||img.getAttribute('data-original')||img.getAttribute('src');
    if(ref){const u=new URL(ref,site);if(u.protocol==='https:'&&!u.username&&!u.password&&!/placeholder|loading|blank\./.test(u.pathname))item.image=u.href}
   }
   const text=compact(digits(row.textContent));
   const score=text.match(/(?:^|[^\d])([0-9](?:\.\d)?|10)\s*از\s*10/);
   if(score)item.rating=+score[1];
   const votes=siteVotes(text);if(votes)item.votes=votes;
   const gi=norm(text.split('ژانر').pop().split('کشور')[0]);
   item.genres=genres.slice(1).filter(g=>gi.includes(norm(g[2]))).map(g=>g[1]);
   if(posts.length){
    const fa=compact(row.querySelector('h3')?.nextElementSibling?.textContent).replace(/^دوبله\s*/,'');
    if(fa&&fa.length<120&&/[آ-ی]/.test(fa))item.fa=fa;
   }
   items.set(id,item);
  }catch(_){}
 }
 let next='';
 for(const a of dom.querySelectorAll('a[href]')){
  if(!['»','›','بعدی','Next'].includes(compact(a.textContent))&&a.rel!=='next')continue;
  try{const u=new URL(a.getAttribute('href'),site+source);if(u.origin===site&&/^\/(archive|search)\//.test(u.pathname))next=u.pathname+u.search}catch(_){}
 }
 return {items:[...items.values()],next}
}
const catalogEntries=html=>parseCatalog(html).items;
function adopt(items){
 for(let f of items){
  let old=films[f.id];
  if(!old||old.remote)films[f.id]={...old,...f};
  else{if(f.votes)old.votes=f.votes;if(f.rating)old.rating=f.rating;if(f.genres?.length)old.genres=f.genres;if(f.fa&&!old.fa)old.fa=f.fa}
 }
 return items.map(f=>f.id)
}
function archiveQuery({kind='film',rating=0,genre=0,order='votes',year=0,language='all',country='all'}={}){
 const to=new Date().getFullYear();
 return '/archive/advancedSearch/?'+new URLSearchParams({genre:genres[genre][1],genre2:'all',country,language,type:kind,imdb:rating?Math.round(rating*10):'all',subtitle:'both',dubbed:'both',quality:'all',order,from:year||1894,to:year||to})
}
function safePoster(f){
 const copy={...f};
 if(copy.image){const u=new URL(copy.image);if(u.origin!==site||u.search)delete copy.image}
 return copy
}
function distance(a,b){
 let prev=Array.from({length:b.length+1},(_,i)=>i),older;
 for(let i=1;i<=a.length;i++){
  const row=[i];
  for(let j=1;j<=b.length;j++){
   row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-2]===b[j-1]&&a[i-1]===b[j-2])row[j]=Math.min(row[j],older[j-2]+1)
  }
  older=prev;prev=row
 }
 return prev[b.length]
}
function titleScore(raw,name){
 if(!name)return 0;
 const t=words(name),v=t.replace(/^(the|an|a) /,''),n=norm(v),key=norm(raw),k=norm(raw.replace(/^(the|an|a) /,''));
 if(t===raw||norm(t)===key)return 1200;
 if(k&&k===n)return 1160;
 if(!k)return 0;
 if(n.startsWith(k))return 1000-Math.min(90,n.length-k.length);
 let w=v.split(' '),wanted=raw.split(' ').filter(z=>z&&!['the','an','a','of','and'].includes(z));
 if(wanted.length&&wanted.every(part=>w.some(z=>z.startsWith(part))))return 875-Math.min(95,n.length);
 if(n.includes(k))return 760-Math.min(80,n.length);
 if(k.length<4||k.length>60)return 0;
 const budget=k.length>=8?2:1;
 if(Math.abs(n.length-k.length)<=budget&&distance(n,k)<=budget)return 930-Math.abs(n.length-k.length);
 if(wanted.length&&wanted.every(part=>w.some(z=>{
  if(z.startsWith(part))return true;
  if(part.length<4)return false;
  const max=part.length>=8?2:1;
  return distance(part,z.slice(0,part.length))<=max||Math.abs(part.length-z.length)<=max&&distance(part,z)<=max
 })))return 690-Math.min(80,n.length);
 return 0
}
function matchScore(term,f){
 const raw=words(term),year=raw.match(/(?:^| )((?:19|20)\d{2})$/);
 const qTitle=year&&raw.length>4?raw.slice(0,-5):raw;
 if(year&&year[1]===f.year&&raw.length===4)return 1100;
 let score=Math.max(titleScore(qTitle,f.name),titleScore(qTitle,f.fa));
 for(const name of titleAliases[f.id]||[])score=Math.max(score,titleScore(qTitle,name));
 if(score&&year&&year[1]===f.year)score+=160;
 return score
}
let selectedChart=0,chartOffset=0,chartTimer,chartBusy='',chartError='',chartRows=[],chartMore='',chartPage=0;
let topCache=null,topIDs=[],searchSeq=0,lookupTimer,matchIDs=[],matchTerm='',searchStatus='',nextSearch='',searchBusy=false;
const searchFilters={rating:0,kind:'both',genre:0,year:0};
const filterNames=['IMDb score','Type','Genre','Year','Director','Producer','Reset'];
const activeFilters=()=>searchFilters.rating||searchFilters.kind!=='both'||searchFilters.genre||searchFilters.year;
const searchCache=new Map();
function attachChart(){
 if(!topCache)topCache=read('topChart',{pages:0,entries:[]});
 topIDs=[...new Set(adopt(topCache.entries))];
 topIDs.forEach((id,i)=>films[id].rank=i+1)
}
function satisfies(f){
 const {rating,kind,genre,year}=searchFilters;
 return (!rating||f.rating>=rating)&&(kind==='both'||f.kind===kind)&&(!genre||f.genres?.includes(genres[genre][1]))&&(!year||Number(f.year)===year)
}
function rankedIDs(){
 if(hasCredits())return creditIDs();
 const term=q.trim();
 if(!term&&!activeFilters())return [...new Set([...all,...topIDs,...liveNames.flatMap(name=>shelves[name])])];
 const ids=matchTerm===term?matchIDs:[];
 const pool=[...new Set([...ids,...topIDs,...all,...Object.keys(films)])].filter(id=>satisfies(films[id]));
 if(!term)return pool;
 const remote=new Set(ids);
 // Match first, then order all loaded pages by the IMDb score on the poster.
 // The Top 250 position breaks rating ties when available.
 const scores=pool.map(id=>{
  const f=films[id];
  return {id,match:matchScore(term,f),rating:Number(f.rating)||0,rank:f.rank||Number.MAX_SAFE_INTEGER}
 });
 const matches=scores.filter(item=>item.match>0);
 const visible=matches.length?matches:scores.filter(item=>remote.has(item.id));
 visible.sort((a,b)=>b.rating-a.rating||a.rank-b.rank||b.match-a.match||Number(remote.has(b.id))-Number(remote.has(a.id)));
 return (matches.length?visible:visible.slice(0,8)).map(item=>item.id)
}
async function fetchCatalog(url){
 if(searchCache.has(url))return searchCache.get(url);
 const html=await memberPage(url);
 if(needsLogin(html))throw Error('Sign in from your profile to search the site');
 const data=parseCatalog(html,url);
 if(searchCache.size>=45)searchCache.delete(searchCache.keys().next().value);
 searchCache.set(url,data);return data
}
function refreshResults(){
 if(modal||![0,5].includes(page))return;
 let previous=zone==='grid'?result[x]:null;
 grid();
 if(previous&&result.includes(previous))x=result.indexOf(previous);
 position()
}
function rescan(){
 clearTimeout(lookupTimer);const seq=++searchSeq;
 const term=q.trim();matchTerm=term;matchIDs=[];nextSearch='';searchStatus='';searchBusy=false;
 if(page===0&&hasCredits()){
  if(credits.some(p=>p?.next&&p.pages<5)){
   searchStatus='Checking credits…';lookupTimer=setTimeout(()=>loadCredits(seq),120)
  }else if(credits.some(p=>p?.next)){nextSearch='credits';searchStatus='More credits below'}
  return
 }
 if(page!==0||(!term&&!activeFilters())||(term&&term.length<2))return;
 searchStatus='Searching…';
 lookupTimer=setTimeout(()=>runLookup(seq,term),term?500:100)
}
async function runLookup(seq,term,more=''){
 const current=()=>seq===searchSeq&&page===0;
 if(!current()||searchBusy)return;
 searchBusy=true;
 try{
  const args={...searchFilters};
  const query=t=>'/search/?s='+encodeURIComponent(t.toLowerCase());
  const primary=term.replace(/\s+(?:19|20)\d{2}$/,'').trim();
  const yearOnly=/^(?:19|20)\d{2}$/.test(digits(term));
  if(yearOnly)args.year=Number(digits(term));
  const url=more||(term&&!yearOnly?query(primary):archiveQuery(args));
  const data=await fetchCatalog(url);if(!current())return;
  matchIDs=[...new Set(matchIDs.concat(adopt(data.items)))];nextSearch=data.next!==url?data.next:'';
  if(term&&!yearOnly&&!more&&primary.length>=4&&!data.items.some(f=>matchScore(term,f)>750)){
   // Try one distinctive word for incomplete multiword titles.
   let parts=words(primary).split(' ').filter(z=>z.length>=3&&!['the','and'].includes(z)).sort((a,b)=>b.length-a.length);
   const other=parts.find(z=>z!==primary.toLowerCase()&&z.length>=4);
   if(other&&current()&&!modal){
    const extra=await fetchCatalog(query(other));if(!current())return;
    matchIDs=[...new Set(matchIDs.concat(adopt(extra.items)).filter(id=>matchScore(term,films[id])>0||matchIDs.includes(id)))];
   }
  }
  searchStatus=nextSearch?'More below':'';
 }catch(e){if(current()){nextSearch='';searchStatus=e.message.startsWith('Sign in')?'Sign in for more':'Saved titles only'}}
 finally{if(current()){searchBusy=false;refreshResults()}}
}
function openChart(i){
 clearTimeout(chartTimer);selectedChart=i;chartError='';chartBusy='';chartPage=0;chartRows=[];chartMore=chartPath(i);
 if(i===0&&topIDs.length){
  chartRows=topIDs.slice();chartPage=topCache.pages;chartMore=chartPage<32?chartPath(0)+(chartPage+1)+'/':'';
 }
 chartTimer=setTimeout(()=>pullChart(i),180)
}
async function pullChart(i=selectedChart){
 if(i!==selectedChart||page!==5||!chartMore||chartBusy||modal)return;
 const url=chartMore;chartBusy=url;chartError='';
 try{
  let data=await fetchCatalog(url);
  if(i!==selectedChart||page!==5||url!==chartBusy)return;
  if(!data.items.length)throw Error('No titles');
  chartPage++;
  chartRows=[...new Set(chartRows.concat(adopt(data.items)))];
  chartMore=data.next&&data.next!==url?data.next:'';
  if(i===0){
   if(chartPage<32&&!chartMore)chartMore=chartPath(0)+(chartPage+1)+'/';
   if(chartPage>=32)chartMore='';
   topCache={pages:chartPage,entries:chartRows.map(id=>safePoster(films[id])),at:Date.now()};
   save('topChart',topCache);attachChart()
  }
 }catch(e){if(i===selectedChart&&chartBusy===url)chartError=e.message.startsWith('Sign in')?e.message:'Press OK to retry'}
 finally{
  if(i===selectedChart&&chartBusy===url&&page===5){
   chartBusy='';refreshResults();
   if(!modal&&!chartError&&chartMore&&chartRows.length<15)chartTimer=setTimeout(()=>pullChart(i),350)
  }
 }
}
function moreResults(){
 if(page===5&&chartMore&&!chartBusy)pullChart();
 if(page===0&&hasCredits()&&nextSearch&&!searchBusy)return loadCredits(searchSeq,true);
 if(page===0&&nextSearch&&!searchBusy)runLookup(searchSeq,q.trim(),nextSearch)
}
let choiceFor=0,choiceItems=[];
const fieldKeys=['rating','kind','genre','year'];
function filterOptions(i){
 if(i===0)return [[0,'Any IMDb score'],...[9,8.5,8,7.5,7,6.5,6,5.5,5,4.5,4].map(v=>[v,'IMDb '+v+'+'])];
 if(i===1)return [['both','Movies & shows'],['film','Movies'],['series','Shows']];
 if(i===2)return genres.map((g,i)=>[i,g[0]]);
 return [[0,'Any year'],...Array.from({length:new Date().getFullYear()-1893},(_,n)=>[new Date().getFullYear()-n,String(new Date().getFullYear()-n)])]
}
function optionsBar(){
 return '<div class="filterBar">'+filterNames.map((name,i)=>{
  const v=searchFilters[fieldKeys[i]];
  if(i===4||i===5){
   const selected=credits[i-4];
   return button('choose:'+i,'<span>'+safe(selected?name+' · '+selected.name:name)+'</span> ▾','chip personChip'+(selected?' chosen':''))
  }
  const label=i===6?'Reset filters':i===0&&!v?'★  IMDb':filterOptions(i).find(a=>a[0]===v)?.[1];
  return button('choose:'+i,safe(label)+(i===6?'':'  ▾'),'chip'+(i<4&&v&&v!=='both'?' chosen':''))
 }).join('')+'</div>'
}
function picker(i){
 choiceFor=i;
 if(i===4||i===5)return openPerson(i-4);
 if(i===6){credits.fill(null);Object.assign(searchFilters,{rating:0,kind:'both',genre:0,year:0});return updateFilters(0)}
 choiceItems=filterOptions(i);
 const active=choiceItems.findIndex(it=>it[0]===searchFilters[fieldKeys[i]]);
 popup('select','<div class="minipanel picker"><h2>'+filterNames[i]+'</h2><p>↑ ↓  Choose     ·     OK  Apply     ·     '+(i===3?'← →  Skip 10 years':'Back  Cancel')+'</p><div class="episodeList">'+choiceItems.map((it,j)=>button('apply:'+j,(j===active?'✓  ':'')+safe(it[1]))).join('')+'</div></div>',active);
 $('#overlay button:focus')?.scrollIntoView({block:'nearest'})
}
function updateFilters(i){
 modal='';overlay.hidden=true;overlay.innerHTML='';zone='criteria';x=i;
 rescan();render()
}
function chartMenu(){
 return '<div class="lists"><aside><h1>Lists</h1><div class="listWindow"><div id="listTrack">'+charts.map((c,i)=>button('chart:'+i,safe(c[0]),'source'+(selectedChart===i?' picked':''))).join('')+'</div></div></aside><div><h2 class="gridTitle"></h2><div class="gridbox"><div class="grid"></div></div></div></div>'
}
function browseTitle(){
 const n=result.length;
 if(page===5)return charts[selectedChart][0]+(n?'   ·   '+n+(chartMore?'+':''):'')+(chartError?'   ·   '+chartError:'');
 if(hasCredits())return n+' '+(n===1?'match':'matches')+(n?'   ·   Highest IMDb first':'')+(searchStatus?'   ·   '+searchStatus:'');
 return !q&&!activeFilters()?'Browse titles':(n?n+(n===1?' match':' matches'):'Search')+(q.trim()&&n?'   ·   Highest IMDb first':'')+(searchStatus?'   ·   '+searchStatus:'')
}
function loadPosters(){
 const cols=page===0?4:page===5?5:7;
 const start=zone==='grid'?Math.floor(x/cols)*cols-(Number($('.grid').dataset.start)||0):0;
 const imgs=$$('.grid img');
 for(let i=Math.max(0,start-cols);i<Math.min(imgs.length,start+cols*3);i++){
  if(imgs[i].dataset.art){imgs[i].src=imgs[i].dataset.art;delete imgs[i].dataset.art}
 }
}
function artFor(id){
 const f=films[id];
 if(!f.remote)return 'art/'+id+'.webp';
 return f.image||(f.kind==='series'?fallbackTitle(id):'icon.png')
}
function rememberTitles(){
 const extra={};
 for(let id of [...saved,...favorites,...last]){
  if(!films[id]?.remote)continue;
  const {image,...data}=films[id];extra[id]=data;
  if(image){let u=new URL(image);if(!u.search&&u.origin===site)extra[id].image=image}
 }
 save('extra',extra)
}
function reloadTitles(){
 let extra=read('extra',{});
 for(const [id,f] of Object.entries(extra))if(/^\d+$/.test(id)&&!films[id]&&f.id===id&&f.remote)films[id]=f
}
document.addEventListener('error',e=>{
 let el=e.target;
 if(el.tagName!=='IMG'||el.dataset.retry||el.classList.contains('sharpArt'))return;
 el.dataset.retry=1;
 if(el.dataset.show){el.src=fallbackTitle(el.dataset.show);return}
 el.src='icon.png';el.classList.add('missing')
},true);
