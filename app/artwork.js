'use strict';
// This database holds replaceable thumbnails only. It never shares a store with login or progress.
const posterCache=(()=>{
 const limit=20*1024*1024,ttl=30*86400000;
 let connection;
 function open(){
  if(!connection)connection=new Promise((resolve,reject)=>{
   const req=indexedDB.open('FilmNightArtwork',1);
   req.onupgradeneeded=()=>{
    req.result.createObjectStore('pictures');
    req.result.createObjectStore('entries',{keyPath:'key'})
   };
   req.onblocked=req.onerror=()=>reject(Error('Cache unavailable'));
   req.onsuccess=()=>resolve(req.result)
  });
  return connection
 }
 async function transaction(fn){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(['pictures','entries'],'readwrite');
   let result;
   tx.oncomplete=()=>resolve(result);
   tx.onabort=tx.onerror=()=>reject(Error('Cache unavailable'));
   fn(tx.objectStore('pictures'),tx.objectStore('entries'),value=>{result=value})
  })
 }
 function read(key){
  return transaction((pics,entries,done)=>{
   const r=entries.get(key);
   r.onsuccess=()=>{
    const entry=r.result;
    if(!entry)return;
    if(Date.now()-entry.created>ttl){entries.delete(key);pics.delete(key);return}
    const data=pics.get(key);
    data.onsuccess=()=>{if(data.result){entry.used=Date.now();entries.put(entry);done({blob:data.result,source:entry.source})}}
   }
  })
 }
 function write(key,blob,source){
  if(!blob?.size||blob.size>limit)return Promise.resolve();
  return transaction((pics,entries)=>{
   const r=entries.getAll();
   r.onsuccess=()=>{
    const now=Date.now(),rows=r.result.filter(row=>row.key!==key).sort((a,b)=>b.used-a.used);
    let bytes=blob.size;
    for(const row of rows){
     if(now-row.created>ttl||bytes+row.size>limit){pics.delete(row.key);entries.delete(row.key)}
     else bytes+=row.size
    }
    pics.put(blob,key);entries.put({key,source,created:now,used:now,size:blob.size})
   }
  })
 }
 return {read,write,limit}
})();

function mazeImage(src){
 return typeof src==='string'&&/^https:\/\/static\.tvmaze\.com\/uploads\/images\/[\w/.-]+\.(?:jpg|jpeg|png|webp)$/i.test(src)?src:''
}
// First-choice season editions for catalog shows. Public image IDs, keyed by IMDb ID.
// See docs/artwork.md for the contact sheet review and fallback rules.
const editions={
 "tt0108778": {
  "tv": 1668,
  "covers": {
   "1": "xaMw2qWtslpYgrkE3WlXwLeKPaq",
   "2": "nKp8bTj2tY2T73oNxqmNNrkrBbg",
   "3": "1dO2qV625Qkn25QDwpeawz3S9fo",
   "4": "tfHSWCpST2lXzbD0UNyNKj9b3zX",
   "5": "qeYSpjz8z1qDsHWUPkTYuTmQajs",
   "6": "2koX1xLkpTQM4IZebYvKysFW1Nh",
   "7": "dATWCql5d11npzEuUq6hRvBh6ze",
   "8": "vVHnfzpVFtBWgSIp6RxEnemUsHN",
   "9": "aDB0u6JNikSflHfoCGV1irIqlvh",
   "10": "67vIPQbFfoE4l4dLgga6rCitRpL"
  }
 },
 "tt0903747": {
  "tv": 1396,
  "covers": {
   "1": "1BP4xYv9ZG4ZVHkL7ocOziBbSYH",
   "2": "e3oGYpoTUhOFK0BJfloru5ZmGV",
   "3": "ffP8Q8ew048YofHRnFVM18B2fPG",
   "4": "5ewrnKp4TboU4hTLT5cWO350mHj",
   "5": "r3z70vunihrAkjILQKWHX0G2xzO"
  }
 },
 "tt0306414": {
  "tv": 1438,
  "covers": {
   "1": "blgnd2APWtxsxGyctmZyaMPO4Ym",
   "2": "scOZiOzUePpz7JnWRpjI8HcY1RU",
   "3": "mWo4dHE0XXsKgZOQQCtkHl3IHrf",
   "4": "jxSJdEX6jmODu3eglC8j4Kv2Gll",
   "5": "x5BreFKv3Tbxm8Z7s2d9LKQiHVh"
  }
 },
 "tt0141842": {
  "tv": 1398,
  "covers": {
   "1": "3NsJzafk0Sp7yE9yShzQsybHw4x",
   "2": "wvCOKWM1abB5CfuWKqDYeMRV3lN",
   "3": "zFuz2PgkHDr9Lx5YAEmiWbXKCio",
   "4": "q01fVFY7rQEMMnexa9Urv7NOdKO",
   "5": "p651eYM0Vd0CWDvndbMyaS0lDeD",
   "6": "b1P9PAUI18mb62N0DtHOd71L3CT"
  },
  "preferMaze": true
 },
 "tt0185906": {
  "tv": 4613,
  "covers": {
   "1": "1dTx3cRcSpaOCe0mXOVEBjz25z3"
  }
 },
 "tt0417299": {
  "tv": 246,
  "covers": {
   "1": "tUG6h0rMtQyOgvqI8r9AqxlKoUP",
   "2": "quX70K1L7vTLQ9vRJcK0kKcNNFA",
   "3": "roPE4jaHawj1Dm6uIXJHuLDpkNy"
  }
 },
 "tt0795176": {
  "tv": 1044,
  "covers": {
   "1": "i3aRGvBfb97tbo9I7aPvroNg645"
  },
  "preferMaze": true
 },
 "tt5491994": {
  "tv": 68595,
  "covers": {
   "1": "tUKomxy50suT4MyxjYfOJDkZUq3"
  }
 },
 "tt7441658": {
  "tv": 73223,
  "covers": {
   "1": "f77D5BapCT4n5mce7bFR8du09Hf",
   "2": "oglUwEFbLteukkUmWzIeqBgH4GB"
  }
 },
 "tt7366338": {
  "tv": 87108,
  "covers": {
   "1": "hlLXt2tOPT6RRnjiUmoxyG1LTFi"
  }
 },
 "tt11691774": {
  "tv": 107113,
  "covers": {
   "1": "lxCmHIN7TTO0sxeAmgDYxqzq8Ob",
   "2": "4W9huQrObxIz2Di1QpQSxU0iboW",
   "3": "yhx6PnU3L2a6FnEFGOlBKTZ8TSD",
   "4": "ckPkFmS5dtnBWJdhd1vqvprBKIp",
   "5": "1yjFVQZuW8aofZ5Cgol8iImsVFp",
   "6": "tj1LzMsxWFWlbasq7XLF3z7jy4N"
  }
 },
 "tt9813792": {
  "tv": 124364,
  "covers": {
   "1": "ps46NdLlH70ptDD8ailTL8TCZU3",
   "2": "cJmfLHnF95XkoIr9as2bBK5cPeK",
   "3": "sj64QEEb6JM1CdCfXHaIbA3WPx8",
   "4": "ltlz5IHLpaXQStXGmMbehfnIskZ"
  }
 },
 "tt33043892": {
  "tv": 259909,
  "covers": {
   "1": "hRD9kvYLbySRvtt9Nh7QK6XECZX",
   "2": "o2Oyi3boT100bY5kCP4MBiTeetO"
  },
  "preferMaze": true
 },
 "tt13918446": {
  "tv": 224377,
  "covers": {
   "1": "k5tsnU4V2ha7en6n3FATo8Scjgq"
  }
 },
 "tt18224594": {
  "tv": 171802,
  "covers": {
   "1": "d8IKBDXQvj3d6clsjqydT4xcw14"
  }
 },
 "tt36475261": {
  "tv": 288672,
  "covers": {
   "1": "aqJpnEB4Vo6ergqMD7Sc2G7T1pe"
  }
 },
 "tt26598805": {
  "tv": 292741,
  "covers": {
   "1": "nyvXVcPnHEwVmqCdzjjCsu1jqhm"
  }
 },
 "tt36881756": {
  "tv": 291074,
  "covers": {
   "1": "xG2uaXJfosfKPUzO3ZkaOgECvYy"
  },
  "preferMaze": true
 },
 "tt36786185": {
  "tv": 308007,
  "covers": {
   "1": "hiX70sXdvEPVE11QqmLuaX16gdh"
  }
 },
 "tt37196475": {
  "tv": 296244,
  "covers": {
   "1": "9wNdTWthGpTZZaOBKlO07pK77pU"
  }
 },
 "tt31614143": {
  "tv": 270596,
  "covers": {
   "1": "3kfAjdFEwozdlU341uDnyTpqmVh"
  }
 },
 "tt38890764": {
  "tv": 305156,
  "covers": {
   "1": "7PvzBWMmLXmRIo2DhRF9hhvGele"
  }
 }
};
// Reviewed show posters in preference order. Only these literal URLs use direct providers.
const showPosters={
 "25235":["https://image.tmdb.org/t/p/original/2koX1xLkpTQM4IZebYvKysFW1Nh.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/442/1106977.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/41/104565.jpg"],
 "20922":["https://image.tmdb.org/t/p/original/anFx9aTOOYqgS3v7x3R84Kz67ly.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/0/2400.jpg"],
 "24614":["https://image.tmdb.org/t/p/original/4lbclFySvugI51fwsyxBTOm4DqK.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/504/1260189.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/152/381154.jpg"],
 "24881":["https://static.tvmaze.com/uploads/images/original_untouched/4/11341.jpg", "https://image.tmdb.org/t/p/original/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/61/152832.jpg"],
 "25159":["https://static.tvmaze.com/uploads/images/original_untouched/80/201679.jpg", "https://image.tmdb.org/t/p/original/pGzV187ogXzgJrvPRy2YPi29ofH.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/80/201676.jpg"],
 "27770":["https://image.tmdb.org/t/p/original/yaGt4GIutpbXHsv48tWceWg6s56.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/79/199224.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/79/199227.jpg"],
 "30378":["https://image.tmdb.org/t/p/original/bNcNxUtZ520d5de5s78onoiSiwQ.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/6/15320.jpg"],
 "32813":["https://image.tmdb.org/t/p/original/5maYKYzWpE68ycxGh1luu4P2LOS.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/87/219457.jpg"],
 "56441":["https://m.media-amazon.com/images/M/MV5BMThlYjZkYzctY2FjZS00ZjAzLTlhZTMtZWRhMWI3YTQ2NWI1XkEyXkFqcGc@._V1_.jpg"],
 "56442":[],
 "56450":["https://m.media-amazon.com/images/M/MV5BOWY5MTM3ZmItZWZhOC00MDU3LTg5NTQtZTFkZTYzY2IxYmQ1XkEyXkFqcGc@._V1_.jpg"],
 "1309490":["https://cdn.manzoom.ir/media/movie_images/photo_2018-04-25_12-13-17.jpg"],
 "1309491":["https://m.media-amazon.com/images/M/MV5BN2Q4MGQ4MGEtNjgxMi00YzA5LTg0ZmMtYzY3YzgwNjIwMjg4XkEyXkFqcGc@._V1_.jpg"],
 "1309547":["https://cdn.manzoom.ir/media/movie_images/29093875_403151406823037_5295478707832487936_n.jpg"],
 "3509209":["https://static.tvmaze.com/uploads/images/original_untouched/646/1615323.jpg", "https://image.tmdb.org/t/p/original/uZUtoVChBGhNj9OfrM2LYpwBm8E.jpg"],
 "3920632":["https://image.tmdb.org/t/p/original/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/193/482599.jpg"],
 "5653806":["https://m.media-amazon.com/images/M/MV5BNGQyYWE1OTgtYjMxNi00NzViLWE0YmItNmUzMmJkNDQzMTk4XkEyXkFqcGc@._V1_.jpg"],
 "5686410":["https://static.tvmaze.com/uploads/images/original_untouched/471/1179670.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/532/1332106.jpg"],
 "5699796":["https://image.tmdb.org/t/p/original/pRtJagIxpfODzzb0T0NAvZSzErC.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/621/1554646.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/403/1009460.jpg"],
 "5733595":["https://static.tvmaze.com/uploads/images/original_untouched/649/1623432.jpg", "https://image.tmdb.org/t/p/original/o2Oyi3boT100bY5kCP4MBiTeetO.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/577/1443218.jpg"],
 "5741274":["https://image.tmdb.org/t/p/original/zqhAvZvEQ51ocWegraztkwAEucN.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/648/1621498.jpg"],
 "5741286":["https://m.media-amazon.com/images/M/MV5BMGExZjE0MTUtZDJhZC00ZTYwLWEyZDMtOWIzMzJmODNlNTUzXkEyXkFqcGc@._V1_.jpg"],
 "5743430":["https://image.tmdb.org/t/p/original/d8IKBDXQvj3d6clsjqydT4xcw14.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/653/1634189.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/645/1613686.jpg"],
 "5744593":["https://static.tvmaze.com/uploads/images/original_untouched/653/1634989.jpg", "https://image.tmdb.org/t/p/original/hWBRvMSkuSlcTwmL06EfOYcI6d8.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/641/1604172.jpg"],
 "5744700":["https://image.tmdb.org/t/p/original/nyvXVcPnHEwVmqCdzjjCsu1jqhm.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/649/1623433.jpg"],
 "5744721":["https://static.tvmaze.com/uploads/images/original_untouched/643/1609333.jpg", "https://image.tmdb.org/t/p/original/xG2uaXJfosfKPUzO3ZkaOgECvYy.jpg"],
 "5744826":["https://static.tvmaze.com/uploads/images/original_untouched/649/1623577.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/647/1618115.jpg"],
 "5744866":["https://image.tmdb.org/t/p/original/hiX70sXdvEPVE11QqmLuaX16gdh.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/652/1630040.jpg"],
 "5744996":["https://static.tvmaze.com/uploads/images/original_untouched/658/1646265.jpg", "https://image.tmdb.org/t/p/original/9wNdTWthGpTZZaOBKlO07pK77pU.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/657/1644215.jpg"],
 "5745242":["https://static.tvmaze.com/uploads/images/original_untouched/651/1627907.jpg"],
 "5745247":["https://static.tvmaze.com/uploads/images/original_untouched/653/1632744.jpg"],
 "5745706":["https://image.tmdb.org/t/p/original/3kfAjdFEwozdlU341uDnyTpqmVh.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/656/1641915.jpg"],
 "5745858":["https://static.tvmaze.com/uploads/images/original_untouched/654/1635289.jpg"],
 "5746251":["https://static.tvmaze.com/uploads/images/original_untouched/654/1636523.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/600/1500879.jpg"],
 "5746353":["https://image.tmdb.org/t/p/original/7PvzBWMmLXmRIo2DhRF9hhvGele.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/596/1492002.jpg"],
 "5746413":["https://static.tvmaze.com/uploads/images/original_untouched/657/1644767.jpg", "https://static.tvmaze.com/uploads/images/original_untouched/656/1642475.jpg"],
 "5746479":["https://static.tvmaze.com/uploads/images/original_untouched/648/1620472.jpg"]
};
function showSource(url){
 const host=new URL(url).hostname;
 return {'static.tvmaze.com':'TVmaze','image.tmdb.org':'TMDB','m.media-amazon.com':'IMDb','cdn.manzoom.ir':'Manzoom'}[host]
}
function artworkCandidates(view,season){
 const wide=!season,imdb=view.imdb||view.artImdb;
 const options=[],add=(url,source,score)=>{if(url)options.push({url,source,score})};
 if(!wide){
  const edition=editions[imdb],cover=edition?.covers[season.number];
  if(cover){
   const score=edition.preferMaze?900:1100;
   add('https://image.tmdb.org/t/p/original/'+cover+'.jpg','TMDB',score);
   add('https://image.tmdb.org/t/p/w500/'+cover+'.jpg','TMDB',score-1)
  }
  add(mazeImage(season.poster),'TVmaze',1000)
 }
 for(const img of view.gallery||[]){
  if(img.type!==(wide?'background':'poster'))continue;
  const r=img.resolutions?.original;
  if(!r?.height||!r.width)continue;
  const ratio=r.width/r.height;
  if(wide?(ratio<1.5||ratio>2.1):(ratio<.55||ratio>.8))continue;
  const fit=Math.abs(Math.log(ratio/(wide?16/9:2/3)));
  const score=Math.min(1,r.width/(wide?1920:850))*100-fit*90+(img.main?12:0);
  add(mazeImage(r.url),'TVmaze',score)
 }
 if(!wide)add(mazeImage(view.showPoster),'TVmaze',77);
 if(/^tt\d{5,12}$/.test(imdb)){
  add('https://images.metahub.space/'+(wide?'background':'poster')+'/large/'+imdb+'/img','MetaHub',wide?97:84)
 }
 const seen=new Set();
 return options.sort((a,b)=>b.score-a.score).filter(item=>!seen.has(item.url)&&seen.add(item.url))
}

// Decode one picture at a time. Never start a video or open an episode while browsing.
async function thumbnail(url,wide,signal){
 const result=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal});
 const max=9*1024*1024;
 if(!result.ok||Number(result.headers.get('Content-Length'))>max)throw Error('Artwork unavailable');
 const blob=await result.blob();
 if(!blob.size||blob.size>max||!/^image\/(?:jpeg|png|webp)$/.test(blob.type))throw Error('Invalid image');
 const image=new Image(),src=URL.createObjectURL(blob);
 try{
  image.src=src;await image.decode();
  const w=image.naturalWidth,h=image.naturalHeight;
  if(signal.aborted||w<(wide?800:380)||(wide?(w/h<1.4||w/h>2.4):(w/h<.49||w/h>.91)))throw Error('Unsuitable image');
  const scale=Math.min(1,(wide?1440:720)/w,(wide?900:1080)/h);
  const c=document.createElement('canvas');
  c.width=Math.round(w*scale);c.height=Math.round(h*scale);
  const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
  ctx.drawImage(image,0,0,c.width,c.height);
  // Reject empty decodes and almost-black placeholders before replacing the visible poster.
  let lit=0;
  for(let i=1;i<=5;i++)for(let j=1;j<=5;j++){
   const p=ctx.getImageData(i*c.width/6,j*c.height/6,1,1).data;
   if(Math.max(p[0],p[1],p[2])>36)lit++
  }
  if(lit<3)throw Error('Empty image');
  const small=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.91));
  c.width=c.height=1;
  if(!small?.size)throw Error('No thumbnail');
  return small
 }finally{URL.revokeObjectURL(src);image.removeAttribute('src')}
}
let artSession=null;
function stopSeasonArt(){
 const session=artSession;
 if(!session)return;
 artSession=null;
 session.controller?.abort();
 for(const entry of session.ready.values())URL.revokeObjectURL(entry.src)
}
function mountedArt(view){
 if(!view||document.hidden||movie||!['seasons','episodes'].includes(modal))return [];
 const indices=modal==='seasons'?view.seasons.slice(view.offset,view.offset+5).map((_,i)=>view.offset+i):[];
 return [...new Set([view.index,...indices,-1])]
}
function seasonImage(i,cls){
 return '<span class="'+cls+'" data-season="'+i+'"><img class="baseArt" alt="" '+posterAttribute(seriesView.id)+'src="'+safe(artFor(seriesView.id))+'"></span>'
}
function paintSeasonArt(){
 const session=artSession;
 if(!session||session.view!==seriesView)return;
 const visible=mountedArt(session.view);
 for(const slot of $$('#overlay [data-season]')){
  const index=+slot.dataset.season;
  const entry=session.ready.get(index),old=slot.querySelector('.sharpArt');
  if(!visible.includes(index)){old?.remove();continue}
  if(!entry||old?.src===entry.src)continue;
  const image=new Image();
  image.alt='';image.className='sharpArt';
  image.onload=()=>{image.classList.add('loaded');old?.remove()};
  image.onerror=()=>image.remove();
  image.src=entry.src;slot.appendChild(image)
 }
 const credit=$('.artSources');
 if(credit)credit.textContent=[...new Set(visible.map(i=>session.ready.get(i)?.source).filter(Boolean))].join(' · ')
}
function setArtwork(session,index,picture){
 if(artSession!==session||!picture?.blob?.size)return;
 const src=URL.createObjectURL(picture.blob);
 session.ready.set(index,{src,source:picture.source});
 paintSeasonArt()
}
async function artSources(view){
 if(!view.lookup)view.lookup=loadSeasonNames(view);
 try{await view.lookup}catch(_){}
 if(seriesView!==view||!Number.isInteger(view.mazeId))return;
 try{
  const images=await titleRequest('shows/'+view.mazeId+'/images');
  if(Array.isArray(images))view.gallery=images
 }catch(_){}
}
function artworkKey(view,index){
 const version=view.id==='25235'&&index>=0?'v4/':'v3/';
 return version+view.id+'/'+(index<0?'background':view.seasons[index].number??'unknown')
}
function readVisibleArt(session){
 // A slow download for one missing cover should never block its cached neighbors.
 for(const index of mountedArt(session.view)){
  if(session.reads.has(index))continue;
  const read=posterCache.read(artworkKey(session.view,index)).then(picture=>{
   if(picture)setArtwork(session,index,picture)
  }).catch(()=>{});
  session.reads.set(index,read)
 }
}
async function runArt(session){
 if(session.busy)return;
 session.busy=true;
 const view=session.view;
 try{
  while(artSession===session){
   const queue=mountedArt(view);
   const index=queue.find(i=>!session.tried.has(i));
   if(index===undefined)return;
   session.tried.add(index);
   const season=view.seasons[index];
   const key=artworkKey(view,index);
   await session.reads.get(index);
   if(artSession!==session)return;
   if(session.ready.has(index))continue
   // The reviewed editions are ready immediately. Other shows use live artwork metadata.
   const first=artworkCandidates(view,season)[0];
   if(!season||first?.source!=='TMDB'||editions[view.imdb]?.preferMaze){
    if(!view.sources)view.sources=artSources(view);
    await view.sources
   }
   if(artSession!==session)return;
   if(!mountedArt(view).includes(index)){session.tried.delete(index);continue}
   const attempted=new Set();
   for(let attempt=0;attempt<3;attempt++){
    if(attempt&&!view.sources&&attempted.size>=2){view.sources=artSources(view);await view.sources}
    const candidate=artworkCandidates(view,season).find(item=>!attempted.has(item.url));
    if(!candidate)break;
    attempted.add(candidate.url);
    if(artSession!==session)return;
    if(!mountedArt(view).includes(index)){session.tried.delete(index);break}
    const controller=session.controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),5500);
    try{
     const blob=await thumbnail(candidate.url,!season,controller.signal);
     if(artSession!==session)return;
     setArtwork(session,index,{blob,source:candidate.source});
     posterCache.write(key,blob,candidate.source).catch(()=>{});
     break
    }catch(_){}finally{clearTimeout(timer)}
   }
  }
 }finally{session.busy=false}
}
function seasonArt(){
 const view=seriesView;
 if(!mountedArt(view).length){stopSeasonArt();return}
 if(!window.fetch||!URL.createObjectURL)return;
 if(artSession?.view!==view){
  stopSeasonArt();
  artSession={view,ready:new Map(),tried:new Set(),reads:new Map()}
 }
 paintSeasonArt();
 readVisibleArt(artSession);
 runArt(artSession).catch(()=>{})
}
document.addEventListener('visibilitychange',seasonArt);
window.addEventListener('pagehide',stopSeasonArt);

// Cards and details paint the packaged/site image first. Upgrade only visible series.
// On a live search result, make a title lookup only after the viewer opens details.
function posterAttribute(id){
 return films[id].kind==='series'?'data-show="'+safe(id)+'" referrerpolicy="no-referrer" ':'data-film="'+safe(id)+'" '
}
function fallbackTitle(id){
 const name=films[id]?.name||(typeof searchHints!=='undefined'&&searchHints.get(id)?.name)||'Film Night';
 const label=safe(Array.from(name).slice(0,32).join(''));
 const size=Math.max(26,Math.min(68,Math.floor(740/(label.length||1))));
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#542439"/><stop offset="1" stop-color="#131522"/></linearGradient></defs><rect width="600" height="900" fill="url(#a)"/><path fill="#ff2244" d="M266 311l84 47-84 47z"/><g text-anchor="middle" fill="white" font-family="sans-serif"><text x="300" y="489" font-size="'+size+'">'+label+'</text><text x="300" y="544" fill="#ecb7c3" font-size="24" letter-spacing="5">FILM NIGHT</text></g></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
const showArt=(()=>{
 let observer;
 const pending=new Set(),active=new Map();
 function visible(el){
  return el.isConnected&&!document.hidden&&!movie&&(modal?el.closest('#overlay')&&['detail','seasons','episodes','similar'].includes(modal):!el.closest('#overlay'))
 }
 async function pick(id){
  const key='show1/'+id;
  let cached;
  try{cached=await posterCache.read(key)}catch(_){}
  if(cached?.blob?.size)return cached;
  let options=showPosters[id];
  if(!options&&modal==='detail'&&detailId===id){
   const view={id};
   try{
    await matchedShow(view);
    const poster=mazeImage(view.showPoster);
    if(poster)options=[poster]
   }catch(_){}
  }
  for(const url of options||[]){
   const source=showSource(url);
   if(!source||movie||document.hidden)break;
   // These two public posters allow ordinary image display only.
   if(source==='Manzoom')return {url,source};
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
   try{
    const blob=await thumbnail(url,false,controller.signal);
    posterCache.write(key,blob,source).catch(()=>{});
    return {blob,source}
   }catch(_){}finally{clearTimeout(timer)}
  }
 }
 async function display(el,picture){
  if(!picture||!visible(el))return;
  const image=new Image(),src=picture.url||URL.createObjectURL(picture.blob);
  try{
   image.referrerPolicy='no-referrer';image.alt='';image.src=src;
   await image.decode();
   if(!visible(el)||image.naturalWidth<380||!el.parentElement)return;
   image.className=el.className.replace(/\bmissing\b/g,'').trim();
   image.dataset.source=picture.source;
   image.draggable=false;
   el.replaceWith(image)
  }finally{if(!picture.url)URL.revokeObjectURL(src)}
 }
 function drain(){
  for(const el of pending){
   if(active.size>=2)return;
   pending.delete(el);
   if(!visible(el))continue;
   const id=el.dataset.show;
   let task=active.get(id);
   if(!task){
    task=pick(id).catch(()=>{}).finally(()=>{
     active.delete(id);drain()
    });
    active.set(id,task)
   }
   task.then(picture=>display(el,picture)).catch(()=>{})
  }
 }
 function watch(root){
  if(!window.IntersectionObserver||!window.fetch||!URL.createObjectURL)return;
  if(!observer)observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting&&visible(target)){
     observer.unobserve(target);pending.add(target)
    }else pending.delete(target)
   }
   drain()
  });
  observer.disconnect();pending.clear();
  for(const el of root.querySelectorAll('img[data-show]'))observer.observe(el)
 }
 return {watch}
})();
