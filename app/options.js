'use strict';
let captionDelay=0,captionFiles=[],captionIndex=-1,captionCues=[],captionRun=0,captionFrame=0;
let menuOpen=false,menuTab=0,menuRow=0,resumeOnClose=false,manualHeight=-1;
function captionsFromPage(html,base){
 const found=[],seen=new Set();
 const add=(url,label)=>{
  try{
   const u=new URL(clean(url),base);
   if(u.origin!==site||u.username||u.password||seen.has(u.href))return;
   seen.add(u.href);
   let name=String(label||'Subtitles '+(found.length+1)).slice(0,55);
   if(/^(farsi|persian|fa|فارسی)$/i.test(name.trim()))name='فارسی  ·  Farsi';
   const baseName=name;
   for(let i=2;found.some(t=>t.name===name);i++)name=baseName+' ('+i+')';
   found.push({url:u.href,name})
  }catch(_){}
 };
 const body=clean(html);
 for(const m of body.matchAll(/\{[^{}]{0,800}?\}/g)){
  let block=m[0];
  const field=k=>(block.match(new RegExp('["\u0027]?(?:'+k+')["\u0027]?\\s*:\\s*["\u0027]([^"\u0027]+)["\u0027]','i'))||[])[1];
  const file=field('file|src|url');
  if(file&&(/\.(srt|vtt)(?:[?#]|$)/i.test(file)||/^(captions|subtitles)$/i.test(field('kind'))))add(file,field('label|language|lang|name'))
 }
 const tpl=document.createElement('template');tpl.innerHTML=html;
 for(let e of tpl.content.querySelectorAll('track[src]'))if(['captions','subtitles'].includes(e.kind))add(e.getAttribute('src'),e.label||e.srclang);
 return found
}
function parseCaptions(text){
 const cues=[];
 const seconds=v=>v.replace(',','.').split(':').reduce((n,c)=>60*n+Number(c),0);
 for(let block of text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/)){
  let lines=block.trim().split('\n'),pos=lines.findIndex(l=>l.includes('-->'));
  if(pos<0)continue;
  const m=lines[pos].match(/((?:\d+:)?\d+:\d+[.,]\d+)\s*-->\s*((?:\d+:)?\d+:\d+[.,]\d+)/);
  if(!m)continue;
  const start=seconds(m[1]),end=seconds(m[2]);
  let value=lines.slice(pos+1).join('\n').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>|\{\\[^}]*\}/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').trim();
  if(value&&end>start)cues.push({start,end,value})
 }
 return cues.sort((a,b)=>a.start-b.start)
}
function cueAt(t){
 let lo=0,hi=captionCues.length;
 while(lo<hi){const mid=(lo+hi)>>1;if(captionCues[mid].start<=t)lo=mid+1;else hi=mid}
 const cue=captionCues[lo-1];return cue&&t<cue.end?cue.value:''
}
function drawCaptions(){
 cancelAnimationFrame(captionFrame);captionFrame=0;
 const box=$('#caption');
 if(!movie||!box||!captionCues.length)return;
 let line=cueAt(movie.currentTime-captionDelay);
 if(box.firstElementChild.textContent!==line)box.firstElementChild.textContent=line;
 box.hidden=!line||menuOpen;
 if(!movie.paused&&!menuOpen&&!document.hidden)captionFrame=requestAnimationFrame(drawCaptions)
}
function clearCaptions(){
 captionRun++;captionIndex=-1;captionCues=[];cancelAnimationFrame(captionFrame);
 const box=$('#caption');if(box){box.hidden=true;box.firstElementChild.textContent=''}
}
async function setCaptions(value,restore=false){
 if(!restore)replayEnd=0;
 clearCaptions();
 const run=captionRun;
 if(stream){stream.subtitleDisplay=false;stream.subtitleTrack=-1}
 if(value>=0&&value<captionFiles.length){
  const file=captionFiles[value];captionIndex=value;
  try{
   const data=await request(file.url);
   if(run!==captionRun)return;
   captionCues=parseCaptions(data);
   if(!captionCues.length)throw Error('Missing captions');
   drawCaptions();
  }catch(_){
   if(run!==captionRun)return;
   clearCaptions();notify('Could not load these subtitles. Choose them again to retry.');showTracks();return
  }
 }else if(value>=captionFiles.length&&stream){
  stream.subtitleTrack=value-captionFiles.length;stream.subtitleDisplay=true;
 }
 if(run!==captionRun)return;
 const name=currentCaption();
 if(!restore){if(value>=0)save('preferredCaption',name);if(currentFilm)save('sub'+currentFilm,name);notify('Subtitles  ·  '+name)}
 showTracks()
}
function currentCaption(){
 if(captionIndex>=0)return captionFiles[captionIndex]?.name||'Off';
 let n=stream?.subtitleTrack??-1;return n<0?'Off':trackLabel(stream.subtitleTracks[n],n)
}
function qualityLabel(l){
 if(!l)return 'Auto';
 // Scope films may be letterbox-cropped. The site labels its tiers by nominal resolution.
 const tier=({854:480,1280:720,1920:1080,2560:1440,3840:2160})[l.width];
 return tier?tier+'p':l.height?l.height+'p':(l.bitrate||l.realBitrate)?Math.round((l.bitrate||l.realBitrate)/1000)+' kbps':'Original'
}
function menuOptions(tab){
 const h=stream;
 if(tab===0){
  let items=[{name:'Off',value:-1},...captionFiles.map((f,i)=>({name:f.name,value:i})),...(h?.subtitleTracks||[]).map((a,i)=>({name:trackLabel(a,i),value:captionFiles.length+i}))];
  items.forEach(item=>item.selected=item.name===currentCaption());
  items.push({name:"Style, timing & replay",value:-2});
  return items
 }
 if(tab===3){
  if(!h)return [{name:'Managed by this TV',selected:true}];
  const target=bufferTarget();
  return bufferChoices.map((value,i)=>({value,selected:value===target,
   name:['1 minute  ·  Save data','5 minutes  ·  Recommended','10 minutes  ·  Extra'][i]}))
 }
 if(tab===1){
  let levels=(h?.levels||[]).map((l,i)=>({value:i,name:qualityLabel(l),selected:i===manualHeight,width:l.width||l.height}));
  levels.sort((a,b)=>b.width-a.width);
  return [{value:-1,name:'Auto',selected:manualHeight===-1&&!cap720},...levels.filter((l,i)=>levels.findIndex(k=>k.name===l.name)===i),
   ...(slowLevel()>=0?[{value:-2,name:'Auto up to 720p',selected:cap720}]:[])]
 }
 const a=(h?.audioTracks||[]).map((track,i)=>({value:i,name:trackLabel(track,i),selected:h.audioTrack===i}));
 return a.length?a:[{name:'Default audio',value:-1,selected:true}]
}
// One row of buttons sits under the timeline. A series adds its episodes below.
// Each of the first three buttons opens one panel. Quality also holds the buffer target.
let bar='',barIndex=0,rowIndex=0;
const panelTabs=[0,2,1],panelNames=['Subtitles','Quality','Audio'];
function panelOptions(tab){
 return tab===1?[...menuOptions(1),...menuOptions(3).map(opt=>({...opt,buffer:true}))]:menuOptions(tab)
}
// The season and episode on screen, only while the open series still matches the video.
function playingSeason(){
 const view=seriesView,s=view?.id===currentFilm?view.seasons[view.index]:null,e=s?.episodes[s.index];
 return e?.versions[e.selected]?.key===currentEpisode?s:null
}
function upcoming(){
 const s=playingSeason();
 return s&&nextRegular(seriesView.seasons,seriesView.index,s.index)
}
function titleLines(id,key,name){
 const view=seriesView,s=view?.id===id?view.seasons[view.index]:null,e=s?.episodes[s.index];
 if(!e?.versions.some(v=>v.key===key))return ['',name];
 const show=films[id].name,place=s.number===null?'Stream '+e.number:s.name+', episode '+e.number,title=e.title&&episodeName(s,e);
 return title?[show+'  ·  '+place,title]:[show,place]
}
function drawTitle(name=''){
 const [over,title]=titleLines(currentFilm,currentEpisode,name);
 for(const el of $$('.player .over'))el.textContent=over;
 for(const el of $$('#hud h2,.player .openTitle h1'))el.textContent=title
}
function qualityText(){
 if(!stream)return 'Quality';
 if(manualHeight>=0)return qualityLabel(stream.levels?.[manualHeight]);
 const level=stream.levels?.[stream.currentLevel];
 return (cap720?'Auto ≤720p':'Auto')+(level&&(level.height||level.bitrate||level.realBitrate)?'  ·  '+qualityLabel(level):'')
}
function controls(){
 return [['captions','Subtitles'],['sound','Audio'],['quality',qualityText()],...(upcoming()?[['next','Next episode']]:[]),...(roomsOn()&&currentFilm?[['together','Together']]:[])]
}
function drawControls(){
 const el=$('#controls');if(!el)return;
 const items=controls();
 barIndex=Math.min(barIndex,items.length-1);
 const markup=items.map(([icon,name],i)=>'<span class="control'+(bar==='buttons'&&i===barIndex?' focused':'')+'">'+ico(icon)+'<span>'+safe(name)+'</span></span>').join('');
 if(el.markup!==markup){el.markup=markup;el.innerHTML=markup}
 drawPlayerRow()
}
// Keep about three screens of cards, as on the title page. A season can hold a thousand episodes.
function drawPlayerRow(){
 const el=$('#playerRow'),s=playingSeason(),open=bar==='episodes'&&!!s;
 $('#hud').classList.toggle('rowOpen',open);
 if(!el)return;
 el.hidden=!open;
 if(!open){el.base=-1;return}
 const track=el.firstElementChild;
 let start=Math.min(el.start??Math.max(0,s.index-1),Math.max(0,s.episodes.length-4));
 if(rowIndex<start)start=rowIndex;
 if(rowIndex>start+3)start=rowIndex-3;
 el.start=start;
 const base=Math.max(0,Math.floor(start/4)*4-4),moved=base!==el.base;
 if(moved){
  el.base=base;
  track.innerHTML=s.episodes.slice(base,base+16).map((e,i)=>'<span class="playerCard" data-at="'+(base+i)+'"><span class="still">'+widePicture(currentFilm,episodeStill(e))+'</span><span class="episodeText"></span></span>').join('')
 }
 for(const card of track.children){
  const i=+card.dataset.at,e=s.episodes[i],label=episodeLabel(s,e);
  card.classList.toggle('focused',i===rowIndex);
  const text='<small>'+(i===s.index?'Now playing':e.title?label:'')+'</small><strong dir="auto">'+safe(e.title?episodeName(s,e):label)+'</strong>';
  if(card.text!==text){card.text=text;card.lastElementChild.innerHTML=text}
  // Pictures can arrive after the row opens.
  const slot=card.firstElementChild,source=wallSource(currentFilm,episodeStill(e));
  if(source&&slot.firstElementChild?.dataset.source!==source)slot.innerHTML=widePicture(currentFilm,episodeStill(e))
 }
 track.style.transition=moved?'none':'';
 track.style.transform='translateX('+(-widePitch*(start-base))+'vw)'
}
function setBar(value){
 if(value==='episodes'&&bar!=='episodes'){
  const s=playingSeason();rowIndex=s.index;
  const el=$('#playerRow');if(el)el.start=undefined
 }
 if(!bar)barIndex=0;
 bar=value;hud()
}
function barKey(k){
 if([27,8,10009,413].includes(k))return setBar('');
 const dx=k===39?1:k===37?-1:0;
 if(bar==='episodes'){
  const s=playingSeason();
  if(!s)return setBar('');
  if(k===38)return setBar('buttons');
  if(k===13||k===32)return playFromRow(rowIndex);
  rowIndex=Math.max(0,Math.min(s.episodes.length-1,rowIndex+dx));return hud()
 }
 if(k===38)return setBar('');
 if(k===40)return playingSeason()?.episodes.length>1?setBar('episodes'):hud();
 if(k===13||k===32)return barIndex<3?openOptions(panelTabs[barIndex]):controls()[barIndex][0]==='next'?playUpcoming():openTogether();
 barIndex=Math.max(0,Math.min(controls().length-1,barIndex+dx));hud()
}
function playUpcoming(){
 const target=upcoming();
 if(!target)return setBar('');
 cancelPlayback();clearNext();nextChoice=target;
 return watchAction('nextPlay')
}
function playFromRow(i){
 const s=playingSeason();
 if(i===s.index)return setBar('');
 const now=s.episodes[s.index],cut=v=>v.cut??v.label,e=s.episodes[i],kept=bookmark(currentFilm,e.versions[e.selected].key);
 // Stay with the version being watched unless this episode already has a saved position.
 if(!resumable(kept)){
  const same=e.versions.findIndex(v=>cut(v)===cut(now.versions[now.selected]));
  if(same>=0)e.selected=same
 }
 cancelPlayback();
 return playEpisode(i)
}
function drawMenu(reset=false){
 const panel=$('#viewMenu');if(!panel)return;
 const list=panelOptions(menuTab);
 if(reset)menuRow=Math.max(0,list.findIndex(i=>i.selected));
 menuRow=Math.min(menuRow,list.length-1);
 const tip=menuTab===0&&list.length===2?'No subtitles for this title. You can still change their style.':'';
 panel.innerHTML='<div class="settingsPanel"><h3>'+panelNames[menuTab]+'</h3><div class="settingItems">'+list.map((opt,i)=>
  (opt.buffer&&!list[i-1]?.buffer?'<div class="settingHead"><span>Load ahead</span><span id="bufferTime"></span></div>':'')+
  '<div class="settingItem '+(i===menuRow?'focused':'')+'"><span>'+(opt.selected?ico('check'):'')+'</span><span dir="auto">'+safe(opt.name)+'</span></div>').join('')+'</div>'+(tip?'<div class="settingTip">'+tip+'</div>':'')+'</div>';
 panel.hidden=false;showBuffer();
 $('.settingItem.focused').scrollIntoView({block:'nearest'})
}
function openOptions(tab=0){
 bar='buttons';barIndex=panelTabs.indexOf(tab);hud();
 menuOpen=true;menuTab=tab;$('#hud').classList.add('choosing');resumeOnClose=!movie.paused&&!room;
 if(resumeOnClose)movie.pause();
 clearTimeout(hideTimer);$('#caption').hidden=true;
 drawMenu(true)
}
function closeOptions(){
 editingCaptions=false;menuOpen=false;$('#hud').classList.remove('choosing');drawCaptions();$('#viewMenu').hidden=true;
 if(resumeOnClose)movie.play().catch(()=>notify('Press OK to resume'));
 hud()
}
function menuKey(k){
 if(editingCaptions){
  if([8,27,10009,413].includes(k))return adjustCaption(4,1,true);
  if(k===38||k===40){styleRow=(styleRow+(k===38?4:1))%5;focus($$('#viewMenu button')[styleRow]);return}
  if([37,39,13,32].includes(k))adjustCaption(styleRow,k===37?-1:1,true);
  return
 }
 if([8,27,10009,413].includes(k))return closeOptions();
 if(k===39||k===37){
  barIndex=Math.max(0,Math.min(2,barIndex+(k===39?1:-1)));menuTab=panelTabs[barIndex];
  drawControls();drawMenu(true);return
 }
 let items=panelOptions(menuTab);
 if(k===38||k===40){menuRow=(menuRow+(k===40?1:items.length-1))%items.length;drawMenu();return}
 if(k!==13&&k!==32)return;
 const item=items[menuRow];if(!item)return;
 if(menuTab===0&&item.value===-2)return captionSettings(true);
 if(menuTab===0)setCaptions(item.value);
 if(menuTab===1&&stream&&!item.buffer){
  applyQuality(item.value);
  save('qualityTier',item.name);notify('Quality  ·  '+item.name);
 }
 if(item.buffer&&stream&&item.value!==bufferTarget()){
  save('bufferSeconds',item.value);
  stream.config.maxMaxBufferLength=item.value;
  notify('Load ahead  ·  '+item.name.split('  ')[0])
 }
 if(menuTab===2&&stream&&item.value>=0){
  stream.audioTrack=item.value;save('audio'+currentFilm,item.name);notify('Audio  ·  '+item.name);
 }
 bar='';closeOptions();showTracks()
}
function initOptions(){
 captionDelay=styleOptions().delay;applyCaptionStyle();
 const tier=read('qualityTier','Auto'),quality=menuOptions(1).find(opt=>opt.name===tier);
 if(stream&&quality&&quality.value!==-1)applyQuality(quality.value);
 const name=read('sub'+currentFilm,'Off'),caption=menuOptions(0).find(opt=>opt.name===name);
 if(caption&&caption.value>=0)setCaptions(caption.value,true);
 showTracks()
}

// Style choices belong to the viewer. Timing applies to parsed file captions.
let editingCaptions=false,styleRow=0,replayEnd=0,cap720=false;
const captionSizes=['Small','Medium','Large'],backgrounds=['Clear','Soft','Dark','Solid'];
const styleOptions=()=>({size:1,bg:2,delay:0,replay:false,...read('captions',{})});
function applyCaptionStyle(){
 const pref=styleOptions();
 document.body.style.setProperty('--caption-size',[1.7,2.25,2.85][pref.size]+'vw');
 document.body.style.setProperty('--caption-bg','rgba(0,0,0,'+[0,.39,.73,1][pref.bg]+')')
}
function captionSettings(player,at=0){
 const pref=styleOptions();
 const rows=['Text size','Background','File delay','Captions on rewind','Done'];
 const values=[captionSizes[pref.size],backgrounds[pref.bg],(pref.delay>0?'+':'')+pref.delay.toFixed(1)+' s',pref.replay?'On':'Off',''];
 const html='<section class="viewerPanel captionPanel"><div class="cap"><i></i>Subtitles</div><div class="sample"><span>One more time<br>یک بار دیگر</span></div><div class="viewerItems">'+rows.map((n,i)=>button('captionSetting:'+i,'<span>'+n+'</span><small>'+(i<4?'‹ &nbsp; '+values[i]+' &nbsp; ›':'')+'</small>','viewerItem')).join('')+'</div><p>← → Adjust &nbsp; · &nbsp; Positive delay shows file subtitles later. TV tracks may use system styling.</p></section>';
 if(player){
  editingCaptions=true;styleRow=at;$('#viewMenu').innerHTML=html;focus($$('#viewMenu button')[at])
 }else popup('style',html,at)
}
function adjustCaption(i,dir,player){
 const pref=styleOptions();
 if(i===4){
  if(!player)return viewerMenu(2);
  editingCaptions=false;drawMenu();return
 }
 if(i===0)pref.size=(pref.size+3+dir)%3;
 if(i===1)pref.bg=(pref.bg+4+dir)%4;
 if(i===2)pref.delay=Math.min(10,Math.max(-10,pref.delay+.5*dir));
 if(i===3)pref.replay=!pref.replay;
 save('captions',pref);captionDelay=pref.delay;
 if(!pref.replay&&replayEnd)endReplay();
 applyCaptionStyle();captionSettings(player,i)
}
function replayCaptions(origin){
 if(!styleOptions().replay||menuOpen||!movie)return;
 if(replayEnd){replayEnd=Math.max(origin,replayEnd);return}
 if(currentCaption()!=='Off')return;
 const choices=menuOptions(0).filter(o=>o.value>=0);
 const option=choices.find(o=>o.name===read('preferredCaption',''))||choices[0];
 if(!option)return;
 replayEnd=origin;setCaptions(option.value,true)
}
function endReplay(){
 if(!replayEnd)return;
 replayEnd=0;setCaptions(-1,true)
}
function slowLevel(){
 if(!stream?.levels||stream.levels.length<2)return -1;
 // hls.js caps an index range. Every level up to the cap must meet the ceiling.
 let cap=-1;
 for(const [i,l] of stream.levels.entries()){
  if((!l.width&&!l.height)||l.width>1280||l.height>720)break;
  cap=i
 }
 return cap===stream.levels.length-1?-1:cap
}
function applyQuality(value){
 const limit=value===-2?slowLevel():-1;
 cap720=limit>=0;
 stream.autoLevelCapping=limit;
 manualHeight=value<0?-1:value;
 if(manualHeight>=0||!stream.autoLevelEnabled)stream.nextLevel=manualHeight;
 if(cap720&&stream.currentLevel>limit)stream.nextAutoLevel=limit
}
