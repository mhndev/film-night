'use strict';
// Stable site IDs keep regional releases, nicknames and transliterations tied
// to one movie. A known alternate title also works before the first feed sync.
function release(id,name,year,rating,slug,poster,codes,aliases){
 id=String(id);
 if(!films[id])films[id]={id,name,year:String(year),rating,genres:codes,kind:'film',category:'Movie',remote:true,
  path:'/post/film/'+id+'/'+slug+'/',image:site+'/img/236-346/'+poster+'.jpg.webp'};
 titleAliases[id]=[...new Set([...(titleAliases[id]||[]),...aliases])]
}
release(17629,'Edge of Tomorrow',2014,7.9,'edge-of-tomorrow','e8825b40306bd62ecbc640cdeea4765a',[1,17],['Live Die Repeat','All You Need Is Kill','لبه فردا'])
release(21216,'Léon: The Professional',1994,8.5,'l%C3%A9on-the-professional','dedb550d627f413ebf4762f83911ba12',[1,6,8],['The Professional','Leon','لئون حرفه ای'])
release(21381,'Se7en',1995,8.6,'se7en','853379edd371f2acfdce85c502e8304a',[6,8,15],['Seven','Sieben','هفت'])
release(21399,'Life Is Beautiful',1997,8.6,'life-is-beautiful','db09716c69e0cf67ada0e72fe93738af',[5,8,16],['La vita è bella','Das Leben ist schön','زندگی زیباست'])
release(24339,'Amélie',2001,8.2,'am%C3%A9lie','d6ecc2264c75c2732007e94a6760c5ca',[5,16],['Le Fabuleux Destin d’Amélie Poulain','Amelie Poulain','Die fabelhafte Welt der Amélie','املی'])
release(3533559,'Parasite',2019,8.5,'parasite','268ab8a06266fe8bf8c919cdfa5a0159',[8,19],['Gisaengchung','기생충','انگل'])
release(21283,'The Intouchables',2011,8.5,'the-intouchables','51ca0981c64f86f0c779871f25d3370a',[5,8],['Intouchables','Untouchable','Ziemlich beste Freunde','دست نیافتنی ها'])
release(31059,'Zootopia',2016,8,'zootopia','ceb38ae5ef9c7848384d41dd9dfec432',[3,2,5,9],['Zootropolis','Zoomania','زوتوپیا'])
release(21280,'City of God',2002,8.6,'city-of-god','106d227db952a33169252eeb57140c9a',[6,8],['Cidade de Deus','شهر خدا'])
release(46486,'Your Name.',2016,8.4,'your-name','04ce60f42fa790df5d9939522127a006',[3,8,10,16],['Kimi no Na wa','君の名は','نام تو'])
release(20511,"Pan's Labyrinth",2006,8.2,'pans-labyrinth','8c1fb41d3f51b3012e66b72d68449e7f',[8,10,20],['El laberinto del fauno','هزارتوی پن'])
release(21616,'Cinema Paradiso',1988,8.5,'cinema-paradiso','14ad790b949df9ff06fea650cc6f259d',[8,16],['Nuovo Cinema Paradiso','سینما پارادیزو'])
release(23244,'The Lives of Others',2006,8.4,'the-lives-of-others','b9e69e5f9b26f48bcdf8e75dec97f710',[8,15,19],['Das Leben der Anderen','زندگی دیگران'])
release(33212,'A Separation',2011,8.3,'a-separation','849b304a5c7377ca81d5f118595ae467',[8],['Nader and Simin A Separation','Nader und Simin','Jodaeiye Nader az Simin'])
Object.assign(titleAliases,{
 33889:['Secret of the Ooze','TMNT 2'],31788:['Out of the Shadows','TMNT Out of the Shadows'],
 4068619:['Batman vs TMNT'],5708543:['Rise of the TMNT'],5720914:['Mutant Mayhem','TMNT Mutant Mayhem'],
 5736801:['Chrome Alone 2'],5692584:['Raccoon City','RE Welcome to Raccoon City'],
 26139:['RE Degeneration'],26140:['RE Damnation'],46401:['RE Vendetta'],5720773:['RE Death Island'],
 22321:['Age of Ultron'],1309123:['Infinity War'],2044987:['Endgame','Avengers End Game'],
 5727718:['Avengers Doomsday'],5677502:['Multiverse of Madness','Dr Strange in the Multiverse of Madness','Dr Strange Multiverse of Madness'],
 13231:['Sen to Chihiro no Kamikakushi','千と千尋の神隠し','Chihiros Reise ins Zauberland','شهر اشباح'],
 25272:['Kaguya hime no Monogatari','The Tale of Princess Kaguya'],
 21335:['Twelve Angry Men','Die zwölf Geschworenen','۱۲ مرد خشمگین'],
 9217:['Shawshank','Die Verurteilten','رستگاری در شاوشنک'],
 8759:['Der Pate','Il padrino','پدرخوانده'],8922:['Der Pate 2','Godfather 2','پدرخوانده ۲'],
 19848:['TDK','Batman The Dark Knight','شوالیه تاریکی'],18701:['TDKR','Batman The Dark Knight Rises'],
 13681:["Harry Potter and the Philosopher's Stone","Philosopher's Stone",'Harry Potter und der Stein der Weisen','هری پاتر و سنگ جادو'],
 22873:['Kevin allein zu Haus','Kevin allein zu Hause'],22923:['Kevin allein in New York'],
 23989:['Terminator II','T2 Judgment Day','Terminator 2 Judgement Day','روز داوری'],
 21236:['ماتریکس'],16067:['Rocky 1','راکی ۱'],27998:['Rocky VI'],
 15068:['LOTR Fellowship of the Ring','Die Gefährten'],15170:['LOTR The Two Towers','Die zwei Türme'],15231:['LOTR Return of the King','Die Rückkehr des Königs']
});
function rememberNames(f,names){
 const seen=new Set([norm(f.name),f.fa&&norm(f.fa)]),aliases=[];
 for(const raw of [...(f.aliases||[]),...names]){
  if(!raw||raw.length>140||/[<>…]|\.\.\.|https?:/i.test(raw))continue;
  const key=norm(raw);
  if(!key||seen.has(key)||/^\d+$/.test(key))continue;
  seen.add(key);aliases.push(compact(raw));
  if(aliases.length===6)break
 }
 if(aliases.length)f.aliases=aliases
}
const releaseQueries=new Map();
for(const [id,names] of Object.entries(titleAliases)){
 if(films[id]?.kind==='film')for(const name of names)releaseQueries.set(norm(name),id)
}
function aliasQuery(text){
 const id=releaseQueries.get(norm(text));
 return id&&films[id]?.name
}

// Use the same suggestions archive as the site's More link. The local genre
// fallback also works at launch, before the larger catalog has arrived.
const familyGenres={
 Rocky:[8],'The Dark Knight':[1,6,8],'The Godfather':[6,8],'The Lord of the Rings':[2,10],
 'John Wick':[1,6,19],'The Matrix':[1,17],'Toy Story':[3,9,5],'Harry Potter':[2,9,10],
 Terminator:[1,17],'Home Alone':[5,9],'Back to the Future':[2,5,17],'Die Hard':[1,19],
 'Indiana Jones':[1,2],Shrek:[3,9,5,10],'Jurassic Park':[2,17],'Lethal Weapon':[1,6,5]
};
// Genre IDs for bundled shows whose starter cards have no site metadata.
// Live genre tags always take precedence. These hints only affect suggestions.
const showGenres={
 20922:[6,8,19],24614:[6,8,19],24881:[6,8],25159:[8,11,20],25235:[5,16],
 27770:[3,2,10],30378:[7],32813:[7],56441:[6,15],56442:[8],56450:[8,11],
 1309490:[5,6],1309491:[5,8],1309547:[5,9],3509209:[3,2,10],3920632:[8,11,19],
 5686410:[5,6,15],5699796:[12,15,19],5733595:[6,8,19],5741274:[2,9,10],
 5741286:[7],5743430:[8,17,19],5744593:[8,16],5744721:[3,5],5744826:[7],
 5744866:[6,8],5744996:[6,8],5745242:[5,7],5745247:[6,8],5745706:[6,8,15],
 5745858:[6,8,16],5746251:[8,16],5746353:[8],5746413:[5,16],5746479:[8,16],
 5663109:[5],1307876:[3,9],5695274:[3,9,5],3762247:[5],24998:[5,16],
 5725491:[8,16],5736297:[5],5663462:[6,8,15],4630898:[5,6],112508:[8,15,17],
 5732194:[8],5739126:[8,19]
};
function similarLabel(f){return f.kind==='series'?'Similar shows':'Similar movies'}
function similarGenres(f){
 if(f.genres?.length)return f.genres;
 const family=familyGenres[familyById.get(f.id)?.name];
 if(family)return family;
 if(f.kind==='series'&&showGenres[f.id])return showGenres[f.id];
 return genres.slice(1).filter(([label])=>f.genre?.includes(label)).map(g=>g[1])
}
const similarTrail=[],similarColumns=6;
let similarView;
function relatedTitles(id,suggestions){
 const f=films[id],root=sequelKey(numberedFilm(f).root),seen=new Set(collectionFor(id)?.ids||[id]);
 const names=new Set([norm(f.name)]),groups=new Set(),ids=[];
 const show=f.kind==='series';
 function accept(item){
  if(!item||item.kind!==f.kind||!item.path||seen.has(item.id)||names.has(norm(item.name)))return;
  if(films[item.id]&&films[item.id].kind!==f.kind)return;
  const group=show?norm(item.name):familyById.get(item.id)?.name||sequelKey(numberedFilm(item).root);
  if((!show&&group===root)||groups.has(group))return;
  ids.push(item.id);names.add(norm(item.name));groups.add(group);seen.add(item.id)
 }
 for(const item of suggestions){
  accept(item);
  if(ids.length===2*similarColumns)break
 }
 const live=ids.length;
 if(live)adopt(ids.map(id=>suggestions.find(item=>item.id===id&&item.kind===f.kind)));
 if(ids.length<2*similarColumns){
  const codes=similarGenres(f),ranked=[];
  for(const item of Object.values(films)){
   if(item.kind!==f.kind||seen.has(item.id)||item.remote&&!item.image)continue;
   const other=similarGenres(item);
   const gap=f.year&&item.year?Math.abs(Number(f.year)-Number(item.year)):20;
   const score=genreScore(codes,other,item.rating,gap);
   if(score!==null)ranked.push({item,score})
  }
  ranked.sort((a,b)=>b.score-a.score);
  for(const row of ranked){
   accept(row.item);
   if(ids.length===2*similarColumns)break
  }
 }
 return {id,ids,live,index:0}
}
function drawSimilar(view){
 similarView=view;detailId=view.id;
 const {ids,id,index,live}=view;
 const cards=ids.map(v=>{
  const f=films[v],label=f.name+(f.year?' ('+f.year+')':'');
  const attr=f.kind==='series'?posterAttribute(v):'data-film="'+v+'" ';
  const img='<img alt="" '+attr+'src="'+safe(f.remote&&!f.image?fallbackTitle(v):artFor(v))+'">';
  return button('recommend:'+v,img+(live&&live<ids.length?'<small class="matchSource">'+(ids.indexOf(v)<live?'Site':'Genre')+'</small>':'')+'<strong dir="auto">'+safe(f.name)+'</strong><span>'+safe(f.year||'')+
   (f.rating?'<b>★ '+safe(f.rating)+'</b>':'')+'</span>','suggestion',label)
 }).join('');
 const label=similarLabel(films[id]);
 const hint=ids.length?(live?(live===ids.length?'From the movie site':'Site picks + genres'):'Matching genres'):'';
 popup('similar','<section class="suggestions"><div class="cap"><i></i>'+label+'<span>'+hint+'</span></div><div class="suggestHeading"><h2 dir="auto">'+safe(films[id].name)+'</h2><strong dir="auto"></strong></div>'+
  (cards?'<div class="suggestGrid">'+cards+'</div>':'<p role="status">'+(view.loading?'Finding matches…':'No matches available right now.')+'</p>')+
  button('back','Back')+'</section>',index)
}
async function openSimilar(id){
 const pending={id,ids:[],index:0,loading:true};
 drawSimilar(pending);
 let items=[],timeout;
 if(tvPlatform.connected()){
  try{
   const url='/archive/category/suggestions/?type='+films[id].kind+'&ref='+encodeURIComponent(id);
   const response=await Promise.race([fetchCatalog(url,true),new Promise(resolve=>{timeout=setTimeout(resolve,5500)})]);
   items=response?.items||[]
  }catch(_){/* Try the catalog on this TV. */}finally{clearTimeout(timeout)}
 }
 if(modal==='similar'&&similarView===pending)drawSimilar(relatedTitles(id,items))
}
function positionSimilar(){
 const id=similarView.ids[mx];
 $('.suggestHeading strong').textContent=id?films[id].name:''
}
function moveSimilar(dx,dy){
 const n=similarView.ids.length;
 if(!n)return;
 if(mx===n){if(dy>0||dx<0)mx=similarView.index}
 else{
  const col=mx%similarColumns;
  if(dy<0)mx=mx<similarColumns?n:mx-similarColumns;
  else if(dy>0&&mx<similarColumns&&n>similarColumns)mx=Math.min(mx+similarColumns,n-1);
  else if(dx>0&&col<similarColumns-1&&mx+1<n)mx++;
  else if(dx<0&&col>0)mx--;
  if(mx<n)similarView.index=mx
 }
 position()
}
function chooseSimilar(id,play=false){
 if(modal!=='similar'||!similarView.ids.includes(id))return;
 if(similarTrail.length>=12)similarTrail.shift();
 similarTrail.push({...similarView,index:similarView.ids.indexOf(id)});
 if(play)return action('play:'+id);
 details(id)
}
