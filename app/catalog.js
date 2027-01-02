'use strict';
// Home keeps the teaching and listening picks in a deliberate order. The
// matching Lists entries below open the site's broader language archives.
const practiceRows={'English practice':'English','German practice':'German'};
const practiceTips={};
function practiceShelf(row,picks){
 shelves[row]=picks.map(([id,topic,hint,name,year,slug,image])=>{
  practiceTips[id]={topic,hint};
  if(!films[id])films[id]={id,kind:'series',name,year,category:row,remote:true,
   path:'/post/series/'+id+'/'+slug+'/',image:site+'/img/762-1142/'+image+'.jpg.webp'};
  return id
 })
}
practiceShelf('English practice',[
 ['5663109','Learner series','An English-learning sitcom. Listen once, then replay a short exchange and repeat each line.','Extr@','2002','extr%40','a6f66d8dc9658ce71a8a6c93e765f86c'],
 ['1307876','First words','Listen for the names of familiar objects and actions in each short story.','Peppa Pig','2004','peppa-pig','599d2d4a6c4bdbeb51b6583d7d62639b'],
 ['5695274','Family talk','Listen for Australian English as the family explains the rules of a game.','Bluey','2018','bluey','a4b01ecbd40d7a16053ca3388a797c07'],
 ['3762247','Classroom','A vintage comedy set in an English class. Listen for questions and corrections.','Mind Your Language','1977','mind-your-language','cffc6e9eee45c9cb93f1da51e3116ef7'],
 ['25235','Conversation','Listen for informal greetings, invitations and quick replies between friends.'],
 ['24998','Everyday life','Compare how family members tell the same story in their own words.','Modern Family','2009','modern-family','1435f43f06cce8dd6a9110da0915ad53'],
 ['30378','Narration','Use the images to work out new words in the English narration.']
]);
practiceShelf('German practice',[
 ['5725491','School life','Listen for how students greet each other and speak to teachers.','Maxton Hall: The World Between Us','2024','maxton-hall-the-world-between-us','b0b2f3228872e871ce293dc79f63f71c'],
 ['5736297','Workplace','Listen for greetings and requests on phone calls. Notice when speakers use du or Sie.','Call My Agent Berlin','2025','call-my-agent-berlin','fc5d1f2fdafcc623fb9990356b0279b4'],
 ['5663462','Questions','Listen for German question words and how the answers change during an interview.','Criminal: Germany','2019','criminal-germany','a5b038510dc6adafe873c0ac6ca4c3a9'],
 ['4630898','Fast speech','Listen for slang and borrowed English words in fast German conversations.','How to Sell Drugs Online (Fast)','2019','how-to-sell-drugs-online-fast','daf72f853d59e642b977da739ce080b7'],
 ['112508','Storytelling','Listen for dates, family relationships and expressions of time.','Dark','2017','dark','3c6c0fcff84d34a644b24bbf426cc5b4'],
 ['5732194','Medical','Listen to how the hospital staff describe symptoms and give instructions.','Krank: Berlin','2025','krank-berlin','076d99a7da254b500ad50b592072d9c8'],
 ['5739126','Suspense','Follow the German dialogue for clues about identities and relationships.','Unfamiliar','2026','unfamiliar','c07138ed53046d04711a83d957757846']
]);
const charts=[
 ['IMDb Top 250','imdb-top-250'],['Top TV shows','imdb-top-250-tv-series'],['Popular shows','most-popular-tv-shows'],
 ['English series','/archive/series/language/english/'],['German series','/archive/series/language/german/'],
 ['Classic films','top-100-classic-movies'],['Drama','top-100-drama-movies'],['Action','top-100-action-movies'],['Comedy','top-100-comedy-movies'],['Horror','top-100-horror-movies'],['Animation','top-100-animation-movies'],['Sci-Fi','top-100-sci-fi-movies'],['Psychological','top-200-psychological-movies'],['Romance','top-50-romantic-movies'],['Documentaries','top-500-documentary-movies'],['International','top-foreign-movies'],['Criterion','criterion-collection-films'],['Sight and Sound','sight-and-sound'],['James Bond','the-james-bond-films'],['Marvel','marvel-cinematic-universe'],['DC','all-dc-movies'],['Star Wars','star-wars-movies'],
 ['Mountains','top-climbing-and-mountain-movies'],['Animals','top-animal-movies'],['National Theatre Live','national-theatre-live'],
 ['Persian dubs','/archive/category/dubbed-films/'],['Iranian movies','/archive/film/country/iran/'],['New releases','/archive/category/new-films/'],['Kids','/archive/category/safe-for-children/'],['Anime','/archive/category/anime/?type=film']
];
const chartPath=i=>charts[i][1].startsWith('/')?charts[i][1]:'/archive/playlist/show/'+charts[i][1]+'/';
const compact=s=>String(s||'').replace(/\s+/g,' ').trim();
const genres=[['All genres','all',''],['Action',1,'اکشن'],['Adventure',2,'ماجراجویی'],['Animation',3,'انیمیشن'],['Comedy',5,'کمدی'],['Crime',6,'جنایی'],['Documentary',7,'مستند'],['Drama',8,'درام'],['Family',9,'خانوادگی'],['Fantasy',10,'فانتزی'],['History',11,'تاریخی'],['Horror',12,'ترسناک'],['Mystery',15,'معمایی'],['Romance',16,'عاشقانه'],['Sci-Fi',17,'علمی تخیلی'],['Thriller',19,'هیجان انگیز'],['War',20,'جنگی'],['Western',21,'وسترن']];
// The site's Top Films directory and both TV charts. Index the site slugs
// as well as the shorter labels used by the remote.
const playlistNames=new Map(),playlistPages=new Map();
const tvCharts=new Set(['imdb-top-250-tv-series','most-popular-tv-shows']);
function indexPlaylist(i,names=[]){
 const [title,slug]=charts[i];
 if(slug.startsWith('/'))return;
 for(const alias of [title,slug,...names])playlistNames.set(norm(alias),i)
}
const extraNames={
 'IMDb Top 250':['IMDb','Top 250','IMDb 250','250 فیلم برتر از دیدگاه IMDB'],
 'Top TV shows':['Top 250 TV','سریال های برتر'],'Popular shows':['Popular TV','سریال های محبوب'],
 'Classic films':['Classics','Movie classics','100 فیلم برتر سینمای کلاسیک'],
 Drama:['100 فیلم برتر درام'],Action:['100 فیلم برتر اکشن'],Comedy:['100 فیلم برتر کمدی'],Horror:['100 فیلم برتر ترسناک'],
 Animation:['100 انیمیشن برتر'],'Sci-Fi':['science fiction','100 فیلم برتر علمی تخیلی'],
 Psychological:['200 فیلم برتر روانشناختی'],Romance:['50 فیلم برتر عاشقانه'],Documentaries:['500 فیلم برتر مستند'],
 International:['فیلم های برتر غیرانگلیسی'],Criterion:['Criterion Collection','مجموعه کرایتریون'],
 Mountains:['Climbing','فیلم های برتر در مورد کوهنوردی'],Animals:['فیلم های برتر در مورد حیوانات'],
 'James Bond':['007','Bond','James Bond Films','جیمز باند'],Marvel:['MCU','مارول'],DC:['DC movies','دی سی'],
 'Star Wars':['جنگ ستارگان'],'National Theatre Live':['NT Live','National Theater Live']
};
charts.forEach(([title],i)=>indexPlaylist(i,extraNames[title]));
function playlistFor(term){return playlistNames.get(norm(term))??-1}
function playlistKind(i){return tvCharts.has(charts[i][1])?'series':'film'}
function indexSiteDirectory(html){
 const t=document.createElement('template');t.innerHTML=html;
 let added=0;
 for(const a of t.content.querySelectorAll('a[href]')){
  let url;try{url=new URL(a.getAttribute('href'),site)}catch(_){continue}
  const slug=url.pathname.match(/^\/archive\/playlist\/show\/([a-z0-9-]{2,90})\/$/)?.[1];
  // The same directory also contains actor and director rankings.
  if(!slug||url.origin!==site||/(^|-)(directors|actors|actresses)(-|$)/.test(slug))continue;
  const label=compact(a.textContent).slice(0,90);
  let i=charts.findIndex(c=>c[1]===slug);
  if(i<0){
   if(charts.length>=100)break;
   i=charts.push([slug.replace(/-/g,' ').replace(/\b[a-z]/g,c=>c.toUpperCase()),slug])-1;
   added++
  }
  indexPlaylist(i,label?[label]:[])
 }
 return added
}
async function refreshDirectory(){
 if(!tvPlatform.connected()||document.hidden||movie)return;
 try{
  const html=await memberPage('/page/top-films/',true);
  if(!needsLogin(html)&&indexSiteDirectory(html)&&page===5&&!modal)render()
 }catch(_){/* The packaged directory is always available. */}
}
function playlistPage(i,n){return chartPath(i)+(n>1?n+'/':'')}
function playlistRows(i){
 if(!playlistPages.has(i))playlistPages.set(i,{ids:[],pages:0,more:true});
 const list=playlistPages.get(i);
 if(i===0&&topIDs.length>list.ids.length){
  list.ids=topIDs.slice();list.pages=topCache.pages;list.more=list.pages<32
 }
 return list
}
async function searchPlaylist(i,current,more){
 const list=playlistRows(i);
 const goal=more?list.pages+3:Math.max(list.pages,3);
 while(current()&&list.more&&list.pages<goal){
  const n=list.pages+1,url=playlistPage(i,n);
  const data=await fetchCatalog(url);
  if(!current())return;
  const items=data.items.filter(f=>f.kind===playlistKind(i));
  if(!items.length||!items.some(f=>!list.ids.includes(f.id)))throw Error('No new titles');
  list.ids=[...new Set(list.ids.concat(adopt(items)))];list.pages=n;
  list.more=!!data.next&&data.next===playlistPage(i,n+1);
  if(n===1)refreshResults();
  if(list.more&&n<goal)await new Promise(resolve=>setTimeout(resolve,150))
 }
 if(current()){
  nextSearch=list.more?playlistPage(i,list.pages+1):'';
  searchStatus=list.more?'More below':''
 }
}
// A bounded strip keeps long playlists from creating hundreds of poster elements.
function playlistStrip(id){
 if(films[id].kind!=='film')return;
 const i=page===5?selectedChart:page===0&&!hasCredits()?playlistFor(q):-1;
 if(i<0||charts[i][1].startsWith('/'))return;
 const ids=page===5?chartRows:playlistRows(i).ids;
 const index=ids.indexOf(id);
 if(index<0||ids.length<2)return;
 const start=Math.max(0,Math.min(index-3,ids.length-8));
 return {name:charts[i][0],ids:ids.slice(start,start+8),offset:start,playlist:true}
}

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
   const names=[...row.querySelectorAll('a[href*="/post/"]')].filter(el=>el.getAttribute('href').includes('/post/'+kind+'/'+id+'/')).map(el=>compact(el.textContent)).filter(label=>label===labels[0]||/\([\d۰-۹]{4}/.test(label)).map(label=>label.split(/\s*\([0-9۰-۹]{4}/)[0]);
   // Some listings use an original title in the URL or in a second label.
   let original='';try{original=decodeURIComponent(slug).replace(/-/g,' ')}catch(_){}
   rememberNames(item,[original,...names.flatMap(n=>n.split(/\s+(?:a\.?k\.?a\.?|\/|\|)\s+/i))]);
   if(img){
    const ref=img.getAttribute('data-src')||img.getAttribute('data-original')||img.getAttribute('src');
    if(ref){const u=new URL(ref,site);if(u.protocol==='https:'&&!u.username&&!u.password&&!/placeholder|loading|blank\./.test(u.pathname))item.image=u.href}
   }
   const imdb=row.querySelector('a[href*="imdb.com/title/tt"]')?.getAttribute('href')?.match(/\/title\/(tt\d{6,10})\b/)?.[1];
   if(imdb)item.imdb=imdb;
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
  if(f.name)titleParts(f.name);if(f.fa)titleParts(f.fa);
  if(!old||old.remote){
   films[f.id]={...old,...f};
   if(old?.genres?.length&&!f.genres?.length)films[f.id].genres=old.genres
  }
  else{if(f.votes)old.votes=f.votes;if(f.rating)old.rating=f.rating;if(f.genres?.length)old.genres=f.genres;if(f.fa&&!old.fa)old.fa=f.fa}
  trackRelease(films[f.id]);
  if(old)rememberNames(films[f.id],[...(old.aliases||[]),old.name,old.fa,...(f.aliases||[]),f.name,f.fa])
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
// Keep unconfirmed titles out of the playable catalog, lists and watch history.
// Prefix buckets avoid scoring thousands of extra titles for every remote key.
const searchHints=new Map(),prefixBuckets=new Map(),posterIds=new Map();
function indexSearchTitles(){
 function index(f){
  searchHints.set(f.id,f);
  for(const name of [f.name,...(f.aliases||[]),...(titleAliases[f.id]||[])]){
   const {flat,n}=titleParts(name);
   for(const key of new Set([flat,n])){
    if(!key)continue;
    const prefix=key.slice(0,3);
    if(!prefixBuckets.has(prefix))prefixBuckets.set(prefix,[]);
    prefixBuckets.get(prefix).push([key,f])
   }
  }
 }
 for(const [kind,rows] of Object.entries(popularTitles)){
  for(const [imdb,name,start,rating,genres,original,id,slug] of rows){
   const known=films[id]||actorCatalog[id];
   const path=known?.path||(slug?'/post/'+kind+'/'+id+'/'+slug+'/':'');
   if(id)posterIds.set(id,imdb);
   index({id:id||imdb,imdb,name,year:String(start),rating,genres,kind,path,
    aliases:original?[original]:[],remote:true,category:kind==='film'?'Movie':'Series'})
  }
 }
 for(const f of Object.values(actorCatalog))if(!searchHints.has(f.id))index(f)
}
function sameRelease(hint,f){
 if(!f||hint.kind!==f.kind||hint.year!==f.year||!/^\d+$/.test(f.id)||
    !f.path?.startsWith('/post/'+hint.kind+'/'+f.id+'/'))return false;
 if(f.imdb&&hint.imdb)return f.imdb===hint.imdb;
 const names=[hint.name,...(hint.aliases||[])].map(norm);
 return [f.name,...(f.aliases||[])].some(n=>names.includes(norm(n)))
}
function mergePrefixes(term,ranked,family=[]){
 const dated=words(term).match(/^(.+) ((?:19|20)\d{2})$/);
 const key=norm(dated?.[1]||term),bucket=prefixBuckets.get(key.slice(0,3));
 if(!bucket)return ranked;
 const hits=new Map();
 for(const [name,hint] of bucket){
  if(!name.startsWith(key)||hits.has(hint.id)||(dated&&hint.year!==dated[2]))continue;
  const known=films[hint.id]||actorCatalog[hint.id];
  const f=known?{...hint,...known,rating:known.rating||hint.rating,genres:known.genres?.length?known.genres:hint.genres}:hint;
  if(!satisfies(f))continue;
  hits.set(hint.id,{f,exact:name===key})
 }
 if(!hits.size)return ranked;
 // Replace a lookup card when the live response already includes that release.
 const linked=new Map();
 for(const id of ranked){
  const f=films[id];
  const flat=norm(f.name);
  for(const name of [f.name,...(f.aliases||[])]){
   const identity=[f.kind,f.year,norm(name)].join('/');
   linked.set(identity,linked.has(identity)&&linked.get(identity)!==f?null:f)
  }
  if(!hits.has(id)&&flat.startsWith(key)&&(!dated||f.year===dated[2]))hits.set(id,{f,exact:flat===key})
 }
 for(const [id,hit] of hits){
  if(!id.startsWith('tt'))continue;
  const f=hit.f;
  for(const name of [f.name,...f.aliases]){
   const found=linked.get([f.kind,f.year,norm(name)].join('/'));
   if(!sameRelease(f,found))continue;
   hits.delete(id);
   hits.set(found.id,{...hit,f:found});
   posterIds.set(found.id,f.imdb);
   break
  }
 }
 const first=new Set(family);
 // A dated live edition outranks duplicate hints from the actor directory.
 if(dated)for(const id of ranked){
  const f=films[id],parts=titleParts(f.name);
  if(f.year===dated[2]&&(parts.n===key||parts.flat===key))first.add(id)
 }
 const front=ranked.filter(id=>first.has(id));
 const starts=[...hits.values()].filter(h=>!first.has(h.f.id));
 starts.sort((a,b)=>b.exact-a.exact||Number(!!b.f.path)-Number(!!a.f.path)||
  Number(norm(b.f.name).startsWith(key))-Number(norm(a.f.name).startsWith(key))||
  (b.f.rating||0)-(a.f.rating||0));
 return front.concat(starts.map(h=>h.f.id),ranked.filter(id=>!first.has(id)&&!hits.has(id)))
}
function indexedPoster(id,slot){
 const f=searchHints.get(id),label=f.kind==='series'?'Series':'Film';
 const badge=label+' '+f.year;
 const check=f.path?'':'<small>Check site</small>';
 const art=moviePoster(actorCatalog[id]||f);
 return button('findTitle:'+slot+':'+id,'<img alt="" data-film="'+id+'" data-art="'+safe(art)+'">'+
  '<span class="score">'+badge+'</span><strong dir="auto" class="caption">'+check+safe(f.name)+'</strong>','poster',f.name+' '+badge+(check?' · Check site':''))
}
async function openSearchTitle(id,play=false,retry=false){
 const hint=searchHints.get(id);
 if(!hint)return;
 function open(f){
  if(!films[f.id])adopt([f]);
  if(!hint.path)rememberNames(films[f.id],[hint.name,...hint.aliases]);
  if(hint.imdb)posterIds.set(f.id,hint.imdb);
  if(result[x]===id)result[x]=f.id;
  if(play)return action('play:'+f.id);
  details(f.id)
 }
 if(hint.path)return open(actorCatalog[id]||hint);
 box('titleLookup',hint.name+' ('+hint.year+')','Checking the movie site…',button('back','Cancel'));
 const panel=overlay.firstElementChild;
 const current=()=>modal==='titleLookup'&&overlay.firstElementChild===panel;
 let message='No unique listing found for this title, year and format.';
 try{
  for(const name of [hint.name,...hint.aliases]){
   const path='/search/?s='+encodeURIComponent(name.toLowerCase());
   if(retry)searchCache.delete(path);
   const data=await fetchCatalog(path,true);
   if(!current())return;
   const matches=data.items.filter(f=>sameRelease(hint,f));
   if(matches.length===1)return open(matches[0]);
   if(matches.length>1)break
  }
 }catch(e){message=e.message.startsWith('Sign in')?'Sign in from your profile to check this title.':'Could not reach the movie site.'}
 if(current())box('titleLookup',hint.name,message,button('retryTitle:'+id,'Try again')+button('back','Back'))
}
let searchCollection;
function rankedIDs(){
 searchCollection=undefined;
 if(hasCredits())return creditIDs();
 const term=q.trim();
 if(!term&&!activeFilters())return [...new Set([...all,...topIDs,...liveNames.flatMap(name=>shelves[name])])];
 const chart=playlistFor(term);
 if(chart>=0){
  const loaded=playlistRows(chart).ids;
  if(loaded.length){
   const rows=loaded.filter(id=>satisfies(films[id])).sort((a,b)=>(films[b].rating||0)-(films[a].rating||0));
   return norm(term).length<=3?mergePrefixes(term,rows,rows):rows
  }
 }
 const ids=matchTerm===term?matchIDs:[];
 const pool=[...new Set([...ids,...topIDs,...all,...Object.keys(films)])].filter(id=>satisfies(films[id]));
 if(!term)return pool;
 searchCollection=familyQuery(term);
 const family=searchCollection?.ids||[];
 return mergePrefixes(term,rankTitles(term,pool,films,titleAliases,family,ids),family)
}
async function fetchCatalog(url,independent=false){
 if(searchCache.has(url))return searchCache.get(url);
 const html=await memberPage(url,independent);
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
  const chart=playlistFor(term);
  if(chart>=0)return await searchPlaylist(chart,current,more);
  const args={...searchFilters};
  const query=t=>'/search/?s='+encodeURIComponent(t.toLowerCase());
  const text=term.replace(/\s+(?:19|20)\d{2}$/,'').trim();
  const family=familyQuery(text);
  // Resolve remote shortcuts to the site's title. Preserve literal titles like Dr. No.
  const primary=family?.query||family?.alias||aliasQuery(text)||compact(text).replace(/^dr\.?\s+/i,'doctor ');
  const yearOnly=/^(?:19|20)\d{2}$/.test(digits(term));
  if(yearOnly)args.year=Number(digits(term));
  const url=more||(term&&!yearOnly?query(primary):archiveQuery(args));
  const data=await fetchCatalog(url);if(!current())return;
  matchIDs=[...new Set(matchIDs.concat(adopt(data.items)))];nextSearch=data.next!==url?data.next:'';
  if(family?.group&&!more&&args.kind!=='series'){
   if(!modal)await resolveCollection(family.group,()=>current()&&!modal,true);
   if(!current())return
  }
  if(term&&!yearOnly&&!more&&!family&&primary.length>=4&&!data.items.some(f=>matchScore(term,f)>750)){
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
  const language=charts[i][1].startsWith('/archive/series/language/');
  const items=language?data.items.filter(f=>f.kind==='series'):charts[i][1].startsWith('/')?data.items:data.items.filter(f=>f.kind===playlistKind(i));
  if(!items.length)throw Error('No titles');
  chartPage++;
  chartRows=[...new Set(chartRows.concat(adopt(items)))];
  chartMore=language?(data.next===chartPath(i)+(chartPage+1)+'/'?data.next:''):data.next&&data.next!==url?data.next:'';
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
function clearSearchFilters(){
 credits.fill(null);Object.assign(searchFilters,{rating:0,kind:'both',genre:0,year:0})
}
function picker(i){
 choiceFor=i;
 if(i===4||i===5)return openPerson(i-4);
 if(i===6){clearSearchFilters();return updateFilters(0)}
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
 const chart=playlistFor(q);
 if(!n&&q.trim()&&(activeFilters()||hasCredits())&&!searchBusy&&!nextSearch)return 'Filtered results';
 if(chart>=0&&!hasCredits())return charts[chart][0]+'   ·   '+n+(nextSearch?'+':'')+'   ·   IMDb'+(searchStatus?'   ·   '+searchStatus:'');
 if(hasCredits())return n+' '+(n===1?'match':'matches')+(n?'   ·   Highest IMDb first':'')+(searchStatus?'   ·   '+searchStatus:'');
 if(n&&q.trim()){
  const family=searchCollection;
  if(family?.ids.length>1&&family.ids.includes(result[0])){
   const name=family.group?.name||family.hint?.name||mainFamily(result[0])?.name;
   if(name&&!activeFilters())return name+'   ·   '+family.ids.length+(mainFamily(result[0])?.mixed?' titles':' films')+' in collection'
  }
 }
 return !q&&!activeFilters()?'Browse titles':(n?n+(n===1?' match':' matches'):'Search')+(q.trim()&&n?'   ·   Relevance + IMDb':'')+(searchStatus?'   ·   '+searchStatus:'')
}
function loadPosters(){
 const cols=page===0?4:page===5?5:7;
 const start=zone==='grid'?Math.floor(x/cols)*cols-(Number($('.grid').dataset.start)||0):0;
 const imgs=$$('.grid img');
 for(let i=Math.max(0,start-cols);i<Math.min(imgs.length,start+cols*3);i++){
  if(imgs[i].dataset.art){imgs[i].src=imgs[i].dataset.art;delete imgs[i].dataset.art}
 }
}
// Verified TMDB poster paths for releases where site image sizes frequently fail.
const collectionArt={
 35601:'A4R6u7SidBPVXMVzGSysCiRGTRz.jpg',
 20236:'hQQCdZrsHtZyR6NbKH2YyCqd2fR.jpg',
 20239:'pE5anFf7nf6ah7V3VRezQ1KSovi.jpg',
 20242:'pBsZs4zYUiUTemqbikTZ76iQRaU.jpg',
 1309461:'MvYpKlpFukTivnlBhizGbkAe3v.jpg',

 32988:'qHVVaYYlD509eh1V4LYE0M927uw.jpg',
 1314390:'cRjrQjMQ0RxvK90vtitTRwDgMbR.jpg',
 5291086:'pdJFjI7OFcNrUuQoslGKSKtUpZU.jpg',
 5743627:'utlvq1mRI77yO8JZTWTTgfoIUHc.jpg',
 5290858:'mFQYzHQr6IpzjR3bxFYE2pHBBny.jpg',
 1309398:'zHgc9nTXiP77qoy14BO7WUFTwkp.jpg',
 1309975:'vFJAiBNUlzEVa54mXgHGumr1z1s.jpg',
 5633409:'gOAPfQKuaMJiSR3xt6yOmQl47eb.jpg',
 42194:'tiH1muonzAWzlLjPhjAcAYVAjzm.jpg',
 5662884:'jo3CJrs5uQSB0mPgyGA03kYgtVS.jpg',
 1309976:'r8MYNECZkwprDATctOc8rDFQ8at.jpg',
 5725687:'zZwRkkmhoGiMsrrCtxIuS9I7uvG.jpg',
 5725698:'axefFcfGxp3um7cDKAtZPEVwyxu.jpg',
 1309977:'oPdbgUOdvgw3HUKCUv4cVWantdI.jpg',
 5725981:'27zt1BxqeEWJnq8VE8EPiSdrqr6.jpg',
 5633424:'4QTKbEorKBdnrjf4K7UapqarMa2.jpg',
 1309978:'4QTKbEorKBdnrjf4K7UapqarMa2.jpg',
 5726112:'2IxSpD5ObRLmFOFtS2IL9jw53yg.jpg',
 5664505:'4jX2k06hM9p489ML1byyBQHEKl5.jpg',
 5648873:'4jX2k06hM9p489ML1byyBQHEKl5.jpg',
 1313338:'hUB2K3u82VAOGyLTZjhh7XIRQZN.jpg',
 56635:'bHWbJxybcWXgtGL5K4HKEelrXW0.jpg',
 1314451:'mr9qCQCwYqMpiqc30uOVhVJNSWe.jpg',
 5633425:'9RnJyUVcB2ddzRE5iNhfY50b4Bh.jpg',
 5645500:'rbTOYEesS4pLLMUuja5V8cAzTrx.jpg',
 5645501:'mrRMYAzYfRZCeFJl92b4ZCCkRUU.jpg',
 5645502:'tNrvkKp3gb3DiotXma0g1GM0omC.jpg',
 5654921:'22oG48YszCraRJigJw5F6qFs4sR.jpg',
 5673311:'7Qspx2eFX0uBSQLLlAKnYrjZgse.jpg',
 5687959:'tFI1gE0idyh4E1bvRbHhL3M96tz.jpg',
 5736846:'qcy74ZdijvhaIyiPKFVZJZZrpJt.jpg',

 33488:'tmclkEpjeo4Zu564gf3KrwIOuKw.jpg',
 39399:'gfdrkBZAyUUXJJ2iLQe03SAYRD3.jpg',
 33546:'9nYranPiWdNmbD5PRPPSL7VUFTS.jpg',
 29387:'1YpFQ2MQKzlDoa8diLWkapdRI8t.jpg',
 5688746:'wRy3SwJFE55iL2bfKqECzP2qyrd.jpg',
 42445:'na5tAslm1kGNcft083AIXMTOsYR.jpg',
 31242:'2o4vBAnORr9UnLMvWHhULGDHfzH.jpg',
};
function artFor(id){return moviePoster(films[id])}
function moviePoster(f,allowFallback=true){
 const id=f.id;
 if(!f.remote)return 'art/'+id+'.webp';
 const poster=collectionArt[id]||(typeof actorPosters!=='undefined'&&actorPosters[id]);
 if(poster)return 'https://image.tmdb.org/t/p/w500/'+poster;
 if((id==='1315945'||id==='5719439')&&f.image)return f.image.replace('/236-346/','/354-519/');
 if(id==='1308743')return 'https://cdn.manzoom.ir/media/movie_images/go91-8-33.jpg';
 const replacement=typeof creditArtwork!=='undefined'&&creditArtwork[id];
 if(replacement)return imdbPoster(replacement);
 const imdb=posterIds.get(id)||f.imdb;
 if(!f.image&&imdb)return imdbPoster(imdb);
 return f.image||(allowFallback?fallbackTitle(id):'')
}
function imdbPoster(imdb){return 'https://images.metahub.space/poster/medium/'+imdb+'/img'}
function rememberTitles(){
 const extra={};
 for(let id of [...saved,...favorites]){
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
 if(el.tagName!=='IMG'||el.dataset.retry||el.dataset.wide||el.classList.contains('sharpArt'))return;
 const id=el.dataset.film||el.dataset.show;
 const film=films[id]||searchHints.get(id);
 if(el.dataset.film&&film){
  if(el.src.startsWith('https://images.metahub.space/'))el.dataset.triedImdb=1;
  if(!el.src.startsWith(site+'/img/')&&film.image?.startsWith(site+'/img/')&&!el.dataset.triedSite){
   el.dataset.triedSite=1;el.src=film.image;return
  }
 }
 if(el.hasAttribute('data-portrait')){el.hidden=true;return}
 // Some sizes return HTML even for a valid poster. Retry only known site variants.
 if(el.dataset.film&&el.src.startsWith(site+'/img/')&&/\/[a-f0-9]{32}\.jpg\.webp$/.test(el.src)){
  const next=el.src.replace('/354-519/','/118-173/').replace('/236-346/','/354-519/').replace('/762-1142/','/236-346/');
  if(next!==el.src){el.src=next;return}
 }
 const imdb=posterIds.get(id)||film?.imdb;
 if(el.dataset.film&&imdb&&!el.dataset.triedImdb){
  el.dataset.triedImdb=1;el.dataset.triedSite=1;el.src=imdbPoster(imdb);return
 }
 el.dataset.retry=1;
 if(el.dataset.film){el.src=fallbackTitle(el.dataset.film);return}
 if(el.dataset.show){el.src=fallbackTitle(el.dataset.show);return}
 el.src='icon.png';el.classList.add('missing')
},true);
