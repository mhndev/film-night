'use strict';
// Titles are presentation only. The site's stream IDs select playback and resume.
function usefulName(...values){
 for(const value of values){
  if(typeof value!=='string')continue;
  const text=compact(value);
  if(!text||text.length>220||/^(?:https?:|\/)|[<>]|\.(?:mp4|mkv|m3u8|webm)(?:$|\?)/i.test(text))continue;
  if(/^(?:(?:season|episode|part|فصل|قسمت)\s*\d+|s\d+(?:e\d+)?|e\d+|tba|tbd|null|unknown|[-.]+)$/i.test(digits(text)))continue;
  return text
 }
 return ''
}
function siteNames(html,seasons){
 // Only use labels tied to a specific stream or to numbered data attributes.
 const links=new Map(),bySeason=new Map();
 for(const s of seasons){
  if(s.number===null)continue;
  bySeason.set(s.siteNumber,s);
  for(const ep of s.episodes)for(const v of ep.versions)links.set(v.key,[s,ep])
 }
 const template=document.createElement('template');
 const tags=/<(?:a|div|button|li|span|option|section|h[1-6])\s[^<>]{0,2048}(?:data-(?:season|episode)-(?:title|name)|\/stream\/\d+\/\d+\/)[^<>]{0,2048}>/gi;
 for(const match of html.matchAll(tags)){
  const tag=match[0],tail=html.slice(match.index+tag.length,match.index+tag.length+500);
  // A label can also follow one of the site's playback buttons in a nested span.
  const text=tail.split(/<\/(?:div|button|a|li|option|section|h[1-6])>/i,1)[0].replace(/<[^>]*>/g,' ');
  const suffix=value=>value.match(/(?:episode|قسمت|E)\s*[0-9۰-۹٠-٩]+\s*[-–—:|]\s*([^<>]+)/i)?.[1];
  if(!/\b(?:data-(?:season|episode)-(?:title|name)|title|aria-label)\s*=/i.test(tag)&&!suffix(text))continue;
  template.innerHTML=tag;
  const el=template.content.firstElementChild;
  if(!el)continue;
  const d=el.dataset,key=tag.match(/\/stream\/(\d+)\/\d+\//)?.[1];
  const [s,e]=links.get(key)||[bySeason.get(+digits(d.season??'none'))];
  if(!s)continue;
  const episode=e||s.episodes.find(row=>row.number===+digits(d.episode??'none'));
  s.title=s.title||usefulName(d.seasonTitle,d.seasonName);
  if(!episode||episode.title)continue;
  const label=el.title||el.getAttribute('aria-label')||'';
  episode.title=usefulName(d.episodeTitle,d.episodeName,suffix(label),suffix(text))
 }
}
async function titleRequest(path){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
 try{
  const res=await fetch('https://api.tvmaze.com/'+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!res.ok)throw Error('Titles unavailable');
  return await res.json()
 }finally{clearTimeout(timeout)}
}
function plainText(markup){
 if(typeof markup!=='string')return '';
 const template=document.createElement('template');template.innerHTML=markup;
 return compact(template.content.textContent||'').slice(0,600)
}
async function matchedShow(view){
 if(view.imdb){
  const show=await titleRequest('lookup/shows?imdb='+view.imdb);
  if(show?.externals?.imdb!==view.imdb)return null;
  view.showPoster=show.image?.original;view.summary=plainText(show.summary);
  return show.id
 }
 const film=films[view.id];
 if(!film?.name||!/^\d{4}$/.test(film.year)||!norm(film.name))return null;
 const matches=(await titleRequest('search/shows?q='+encodeURIComponent(film.name)))
  .map(row=>row.show).filter(show=>show?.premiered?.slice(0,4)===String(film.year)&&norm(show.name)===norm(film.name));
 if(matches.length!==1)return null;
 view.artImdb=matches[0].externals?.imdb;
 view.showPoster=matches[0].image?.original;view.summary=plainText(matches[0].summary);
 learnId(view.id,view.artImdb);
 return matches[0].id
}
async function loadSeasonNames(view){
 const show=await matchedShow(view);
 if(seriesView!==view||!Number.isInteger(show))return;
 view.mazeId=show;
 const rows=await titleRequest('shows/'+show+'/seasons');
 if(seriesView!==view||!Array.isArray(rows))return;
 for(const s of view.seasons){
  if(!(s.number>0))continue;
  const item=rows.find(row=>row?.number===s.number);
  if(!item)continue;
  s.sourceId=item.id;s.poster=item.image?.original;
  const title=usefulName(item.name);
  if(!s.title&&title){s.title=title;s.external=true}
 }
 refreshSeriesTitles(view)
}
async function loadTitles(view,season){
 if(!window.fetch||!view.seasons.some(s=>s.number>0))return;
 try{
  if(!view.lookup)view.lookup=loadSeasonNames(view);
  await view.lookup;
  if(seriesView!==view||!season||!Number.isInteger(season.sourceId)||season.requested)return;
  season.requested=true;
  const rows=await titleRequest('seasons/'+season.sourceId+'/episodes');
  if(seriesView!==view||!Array.isArray(rows))return;
  const titles=new Map(),facts=new Map();
  for(const row of rows){
   if(row?.season!==season.number||!Number.isInteger(row.number)||row.number<1||(row.type&&row.type!=='regular'))continue;
   titles.set(row.number,titles.has(row.number)?'':usefulName(row.name));
   facts.set(row.number,facts.has(row.number)?null:row)
  }
  for(const e of season.episodes){
   const title=titles.get(e.number);
   if(!e.title&&title){e.title=title;e.external=true}
   const row=facts.get(e.number);
   if(!row)continue;
   e.still=mazeImage(row.image?.original);e.smallStill=mazeImage(row.image?.medium);
   e.summary=plainText(row.summary);
   if(row.runtime>0&&row.runtime<1000)e.minutes=row.runtime;
   if(/^\d{4}-\d\d-\d\d$/.test(row.airdate))e.date=new Date(row.airdate+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
   if(e.still||e.summary)e.external=true
  }
  refreshSeriesTitles(view)
 }catch(_){/* Numbered controls stay usable without metadata. */}
}
function seasonLabel(s){
 return s.title?s.name+' · '+s.title:s.name
}
function episodeName(s,e){
 const name=e.title||'';
 if(!s.title||!name.startsWith(s.title))return name;
 const rest=name.slice(s.title.length);
 return /^\s*[-–—|:]\s*./.test(rest)?rest.replace(/^\s*[-–—|:]\s*/,''):name
}
function episodeSuffix(s,e){
 // The season browser already shows the full season title.
 if(s.number===null)return 'Stream '+e.number;
 const name=episodeName(s,e);
 return 'S'+s.number+' E'+e.number+(name&&name!==s.title?'  ·  '+name:'')
}
function refreshSeriesTitles(view){
 if(seriesView!==view)return;
 const s=view.seasons[view.index],e=s.episodes[s.index];
 if(modal==='player'){
  if(currentFilm===view.id&&e.versions.some(v=>v.key===currentEpisode)){
   $('#hud h2').textContent=films[view.id].name+'  ·  '+episodeSuffix(s,e)
  }
  return
 }
 if(!titleScreens.includes(modal)||overlay.firstElementChild?.view!==view)return;
 $$('.seasonText strong').forEach((el,i)=>{el.textContent=seasonLabel(view.seasons[i])});
 markSeason();refreshStrip();
 if(modal==='seasons')describeSeason();
 if(modal==='episodes'){describeEpisode();showWall(view.id,e.still)}
 if(modal==='detail')positionTitle();
 $('.sourceCredit').hidden=!(view.summary||view.seasons.some(row=>row.external)||s.episodes.some(row=>row.external))
}
