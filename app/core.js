'use strict';
// Pure catalog logic shared by the TV web runtime and tvOS JavaScriptCore.
const digits=s=>String(s??'').replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15)).replace(/٫/g,'.');
const normalizedText=new Map();
function words(s){
 const cached=normalizedText.get(s);
 if(cached!==undefined)return cached;
 const text=digits(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 if(typeof s==='string'&&s.length<200){
  if(normalizedText.size>=24000)normalizedText.delete(normalizedText.keys().next().value);
  normalizedText.set(s,text)
 }
 return text
}
function norm(s){return words(s).replace(/ /g,'')}
function distance(a,b,limit=Infinity){
 if(Math.abs(a.length-b.length)>limit)return limit+1;
 let prev=Array.from({length:b.length+1},(_,i)=>i),older;
 for(let i=1;i<=a.length;i++){
  const row=[i];let best=i;
  for(let j=1;j<=b.length;j++){
   row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-2]===b[j-1]&&a[i-1]===b[j-2])row[j]=Math.min(row[j],older[j-2]+1)
   if(row[j]<best)best=row[j]
  }
  if(best>limit)return limit+1;
  older=prev;prev=row
 }
 return prev[b.length]
}
const titleTokens=new Map();
function titleParts(name){
 if(titleTokens.has(name))return titleTokens.get(name);
 const t=words(name),v=t.replace(/^(the|an|a) /,'');
 // Alternate spellings for complete words only. Keep Dragon and Drive intact.
 const alternate=/\b(?:dr|doctor) /.test(t)?t.replace(/\b(dr|doctor) /g,(_,word)=>word==='dr'?'doctor ':'dr '):'';
 const parts={t,alternate,n:v.replace(/ /g,''),w:v.split(' '),flat:t.replace(/ /g,'')};
 if(titleTokens.size>=18000)titleTokens.delete(titleTokens.keys().next().value);
 titleTokens.set(name,parts);return parts
}
let queryParts;
function titleScore(raw,name,literalOnly=false){
 if(!name)return 0;
 const {t,n,w,flat}=titleParts(name);
 if(queryParts?.raw!==raw)queryParts={raw,key:raw.replace(/ /g,''),k:raw.replace(/^(the|an|a) /,'').replace(/ /g,''),wanted:raw.split(' ').filter(z=>z&&!['the','an','a','of','and'].includes(z))};
 const {key,k,wanted}=queryParts;
 if(t===raw||flat===key)return 1200;
 if(k&&k===n)return 1160;
 // An initial article can itself be the three letters typed on the remote.
 if(key.length>=3&&flat.startsWith(key))return 1000-Math.min(90,flat.length-key.length);
 if(!k)return 0;
 if(n.startsWith(k))return 1000-Math.min(90,n.length-k.length);

 if(wanted.length&&wanted.every(part=>w.some(z=>z.startsWith(part))))return 875-Math.min(95,n.length);
 if(n.includes(k))return 760-Math.min(80,n.length);
 if(literalOnly||k.length<4||k.length>60)return 0;
 const budget=k.length>=8?2:1;
 if(Math.abs(n.length-k.length)<=budget&&distance(n,k,budget)<=budget)return 930-Math.abs(n.length-k.length);
 if(wanted.length&&wanted.every(part=>w.some(z=>{
  if(z.startsWith(part))return true;
  if(part.length<4)return false;
  const max=part.length>=8?2:1;
  return distance(part,z.slice(0,part.length),max)<=max||z.length>part.length&&distance(part,z,max)<=max
 })))return 690-Math.min(80,n.length);
 return 0
}
function matchScore(term,f,literalOnly=false,aliases=titleAliases){
 const raw=words(term),year=raw.match(/(?:^| )((?:19|20)\d{2})$/);
 const qTitle=year&&raw.length>4?raw.slice(0,-5):raw;
 if(year&&year[1]===f.year&&raw.length===4)return 1100;
 let score=Math.max(titleScore(qTitle,f.name,literalOnly),titleScore(qTitle,f.fa,literalOnly));
 const alternate=titleParts(f.name).alternate;
 if(alternate)score=Math.max(score,titleScore(qTitle,alternate,literalOnly));
 for(const names of [aliases[f.id],f.aliases]){
  if(names)for(const name of names)score=Math.max(score,titleScore(qTitle,name,literalOnly))
 }
 if(score&&year&&year[1]===f.year)score+=160;
 return score
}
function isAlias(term,f,aliases=titleAliases){
 const key=norm(term);
 return [aliases[f.id],f.aliases].some(names=>names?.some(a=>norm(a)===key))
}
function rankTitles(term,pool,films,aliases,hits,ids=[]){
 const remote=new Set(ids);
 // Keep spelling suggestions behind literal matches, even for higher-rated films.
 const raw=words(term),year=raw.match(/ ((?:19|20)\d{2})$/)?.[1];
 const family=new Set(hits);
 const scores=pool.map(id=>{
  const f=films[id],match=family.has(id)?1300:matchScore(term,f,false,aliases);
  const honorific=raw==='dr'&&/^(?:dr|doctor) /.test(words(f.name));
  const tier=family.has(id)?4:(honorific||match>=1160&&isAlias(term,f,aliases))?3:match&&matchScore(term,f,true,aliases)?(year&&year===f.year?3:2):1;
  return {id,match,tier,rating:Number(f.rating)||0,rank:f.rank||Number.MAX_SAFE_INTEGER}
 });
 const matches=scores.filter(item=>item.match>0);
 const visible=matches.length?matches:scores.filter(item=>remote.has(item.id));
 visible.sort((a,b)=>b.tier-a.tier||b.rating-a.rating||a.rank-b.rank||b.match-a.match||Number(remote.has(b.id))-Number(remote.has(a.id)));
 return (matches.length?visible:visible.slice(0,8)).map(item=>item.id)
}
function lookupFamily(term,familyKeys,filmFamilies,films,terminator){
 const key=norm(term);
 if(!key)return;
 if(/^t[1-6]$/.test(key))return {alias:'terminator',ids:[terminator[Number(key[1])-1]]};
 const dated=words(term).match(/^(.+) ((?:19|20)\d{2})$/);
 if(dated){
  const root=norm(dated[1]),entry=familyKeys.find(e=>e.key===root);
  const ids=entry?.ids.filter(id=>films[id].year===dated[2]);
  if(ids?.length)return {...entry,ids}
 }
 const direct=familyKeys.find(entry=>entry.key===key);
 if(direct)return direct;
 for(const entry of familyKeys){
  if(!key.startsWith(entry.key))continue;
  const n=key.slice(entry.key.length).match(/^(?:part|chapter|episode)?([1-9]\d?)$/);
  if(!n)continue;
  const index=n[1]-1,id=entry.ids[entry.numbers?.[index]??index];
  if(id)return {...entry,ids:[id]}
 }
 // Partial shortcuts must agree on one collection before outranking literal matches.
 const part=key.match(/^(.+?)([1-9]\d?)?$/);
 const root=part[1],number=part[2];
 const candidates=familyKeys.filter(e=>e.minimum<=root.length&&e.key.startsWith(root));
 if(candidates.length&&candidates.every(e=>e.query===candidates[0].query&&e.ids[0]===candidates[0].ids[0])){
  const entry=candidates[0];
  if(!number)return entry;
  const id=entry.ids[entry.numbers?.[number-1]??number-1];
  if(id)return {...entry,ids:[id]}
 }
 // Specific sequel names and explicit years take precedence over a typo.
 if(/\d$/.test(key))return;
 for(const family of filmFamilies){
  const exact=family.ids.find(id=>norm(films[id].name)===key);
  if(exact)return {alias:films[exact].name,ids:[exact]}
 }
 if(key.length>=6&&key.length<=40){
  const close=familyKeys.filter(entry=>Math.abs(key.length-entry.key.length)<=1&&distance(key,entry.key)<=1);
  if(close.length===1)return close[0]
 }
}

// Native hosts pass catalog data as JSON. No website code is executed here.
function createCatalogSearch(json){
 const {entries,families,keys,aliases}=JSON.parse(json);
 const movies=Object.fromEntries(entries.map(f=>[f.id,{...f,name:f.title}]));
 const ids=entries.map(f=>f.id);
 const terminator=families.find(f=>f.ids.includes('23988'))?.ids||[];
 return text=>{
  const term=text.trim();
  if(!term)return ids;
  const family=lookupFamily(term,keys,families,movies,terminator);
  return rankTitles(term,ids,movies,aliases,family?.ids||[])
 }
}

// The provider identifies versions by stream ID. Never infer the next cut from DOM order.
function nextRegular(seasons,si,ei){
 const s=seasons[si],e=s?.episodes[ei];
 if(!e||s.siteNumber===0||!(s.number>0&&e.number>0))return null;
 const same=s.episodes[ei+1],target=same?s:seasons[si+1];
 if(!target||(!same&&target.number!==s.number+1))return null;
 const next=same||target.episodes[0];
 if(!next||next.number!==(same?e.number+1:1))return null;
 const source=e.versions[e.selected],cut=source?.cut??source?.label;
 const cuts=next.versions.filter(v=>(v.cut??v.label)===cut);
 if(!cut||cuts.length!==1)return null;
 return {si:same?si:si+1,ei:same?ei+1:0,version:next.versions.indexOf(cuts[0])}
}
function progressState(at,duration,ended,intentional){
 if(!Number.isFinite(at)||!Number.isFinite(duration)||duration<=0)return 'ignore';
 if(!ended&&at<10&&!intentional)return 'ignore';
 if(ended||duration-at<8)return 'watched';
 return 'continue'
}
function genreScore(codes,other,rating,yearGap){
 const shared=other.filter(n=>codes.includes(n)).length;
 if(!shared)return null;
 return shared/(codes.length+other.length-shared)*12+shared*2+(rating||5)*.45-Math.min(yearGap,40)*.07
}
