'use strict';
let captionFiles=[],captionIndex=-1,captionCues=[],captionRun=0,captionFrame=0;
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
 const box=$('#caption');
 if(!movie||!box||!captionCues.length)return;
 let line=cueAt(movie.currentTime);
 if(box.firstElementChild.textContent!==line)box.firstElementChild.textContent=line;
 box.hidden=!line||menuOpen;
 captionFrame=requestAnimationFrame(drawCaptions)
}
function clearCaptions(){
 captionRun++;captionIndex=-1;captionCues=[];cancelAnimationFrame(captionFrame);
 const box=$('#caption');if(box){box.hidden=true;box.firstElementChild.textContent=''}
}
async function setCaptions(value,restore=false){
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
   clearCaptions();notify('Could not load these subtitles. Press Down to retry.');showTracks();return
  }
 }else if(value>=captionFiles.length&&stream){
  stream.subtitleTrack=value-captionFiles.length;stream.subtitleDisplay=true;
 }
 if(run!==captionRun)return;
 const name=currentCaption();
 if(!restore){if(currentFilm)save('sub'+currentFilm,name);notify('Subtitles  ·  '+name)}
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
  return [{value:-1,name:'Auto',selected:manualHeight===-1},...levels.filter((l,i)=>levels.findIndex(k=>k.name===l.name)===i)]
 }
 const a=(h?.audioTracks||[]).map((track,i)=>({value:i,name:trackLabel(track,i),selected:h.audioTrack===i}));
 return a.length?a:[{name:'Default audio',value:-1,selected:true}]
}
function drawMenu(reset=false){
 const panel=$('#viewMenu');if(!panel)return;
 const list=menuOptions(menuTab);
 if(reset)menuRow=Math.max(0,list.findIndex(i=>i.selected));
 menuRow=Math.min(menuRow,list.length-1);
 const hint=menuTab===3?(stream?'Pause with OK to let the buffer fill. Higher quality and TV memory can limit the time available.':'This video uses the TV player. You can pause and check how much is buffered.'):list.length===1&&menuTab===0?'No subtitle tracks are available for this title.':list.length===1&&menuTab===1?'This stream has one quality level.':'← →   Change tab     ·     ↑ ↓   Choose     ·     OK   Apply';
 panel.innerHTML='<div class="settingsPanel"><div class="cap"><i></i>Playback</div><div class="settingTabs">'+['Subtitles','Quality','Audio','Buffer'].map((name,i)=>'<b class="'+(menuTab===i?'active':'')+'">'+name+'</b>').join('')+'</div><div class="settingItems">'+list.map((opt,i)=>'<div class="settingItem '+(i===menuRow?'focused':'')+'"><span>'+(opt.selected?ico('check'):'')+'</span><span dir="auto">'+safe(opt.name)+'</span></div>').join('')+'</div><div class="settingTip">'+hint+'</div></div>';
 panel.hidden=false;
 const row=$('.settingItem.focused');row.scrollIntoView({block:'nearest'});
}
function openOptions(){
 menuOpen=true;menuTab=0;resumeOnClose=!movie.paused;
 if(resumeOnClose)movie.pause();
 clearTimeout(hideTimer);$('#hud').hidden=true;$('#caption').hidden=true;
 drawMenu(true);
}
function closeOptions(){
 menuOpen=false;$('#viewMenu').hidden=true;
 if(resumeOnClose)movie.play().catch(()=>notify('Press OK to resume'));
 hud();
}
function menuKey(k){
 if([8,27,10009,413].includes(k))return closeOptions();
 if(k===39||k===37){menuTab=(menuTab+(k===39?1:3))%4;drawMenu(true);return}
 let items=menuOptions(menuTab);
 if(k===38||k===40){menuRow=(menuRow+(k===40?1:items.length-1))%items.length;drawMenu();return}
 if(k!==13&&k!==32)return;
 const item=items[menuRow];if(!item)return;
 if(menuTab===0)setCaptions(item.value);
 if(menuTab===1&&stream){
  manualHeight=item.value;stream.nextLevel=item.value;
  save('qualityTier',item.name);notify('Quality  ·  '+item.name);
 }
 if(menuTab===3&&stream&&item.value!==bufferTarget()){
  save('bufferSeconds',item.value);
  stream.config.maxMaxBufferLength=item.value;
  notify('Buffer target  ·  '+item.name.split('  ')[0])
 }
 if(menuTab===2&&stream&&item.value>=0){
  stream.audioTrack=item.value;save('audio'+currentFilm,item.name);notify('Audio  ·  '+item.name);
 }
 closeOptions();showTracks()
}
function initOptions(){
 const tier=read('qualityTier','Auto'),quality=menuOptions(1).find(opt=>opt.name===tier);
 if(stream&&quality&&quality.value>=0){manualHeight=quality.value;stream.nextLevel=manualHeight}
 const name=read('sub'+currentFilm,'Off'),caption=menuOptions(0).find(opt=>opt.name===name);
 if(caption&&caption.value>=0)setCaptions(caption.value,true);
 showTracks()
}
