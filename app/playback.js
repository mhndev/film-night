'use strict';
const site='https://lisa.andrei-tarkovsky.net',signPath='/user/login/';
// Set only by Continue watching. Survive session renewal and a manual retry.
let resumeId='',resumeShow='';
let ticket=0,movie=null,stream=null,hideTimer,waitTimer,retryLoadTimer,activeRequest,choices=[],currentEpisode='',currentFilm='',initializing=null;
// The site limits page requests per minute. Once it answers 429, send nothing until
// the minute has passed. More attempts would only keep the limit in place.
let coolUntil=0,viewerAt=0;
const coolSeconds=()=>Math.max(1,Math.ceil((coolUntil-Date.now())/1000));
const slowDown=()=>Object.assign(Error('The movie site asked the app to slow down. Try again in '+coolSeconds()+' seconds.'),{limited:true});
function request(path,body,independent=false,signal){
 return new Promise((ok,reject)=>{
  const fail=e=>{
   if(!e?.limited)return reject(e);
   coolUntil=Date.now()+65000;reject(slowDown())
  };
  if(signal?.aborted)return fail(Error('Paused'));
  if(!independent)viewerAt=Date.now();
  if(Date.now()<coolUntil)return reject(slowDown());
  let url=new URL(path,site);
  if(url.origin!==site||url.username||url.password||body&&url.pathname!==signPath)return fail(Error('Address unavailable'));
  if(tvPlatform.nativePages){
   const task=tvPlatform.page(url.pathname+url.search,body,signal);
   if(!independent)activeRequest=task;
   task.promise.then(ok,fail);return
  }
  let xhr=new XMLHttpRequest();if(!independent)activeRequest=xhr;
  xhr.open(body?'POST':'GET',url.href);xhr.timeout=16000;xhr.withCredentials=true;
  if(body)xhr.setRequestHeader('Content-Type','application/x-www-form-urlencoded');
  xhr.onload=()=>{if(xhr.status===429)return fail({limited:true});if(xhr.status!==200||new URL(xhr.responseURL||url.href).origin!==site)return fail(Error('The site returned '+xhr.status+'.'));ok(xhr.responseText)};
  xhr.onerror=xhr.ontimeout=xhr.onabort=()=>fail(Error(tvPlatform.hosted
   ?'Movie site unavailable. Check the network and whether the site permits this TV app’s web address and cookies.'
   :'The movie site did not respond. Check the TV connection and try again.'));
  if(signal)signal.addEventListener('abort',()=>xhr.abort(),{once:true});
  xhr.send(body||null);
 });
}
function needsLogin(s){return /<input[^>]+name=['"]password['"]/i.test(s)}
function needsCookie(s){return s.length<2000&&/setCookie|cookie is disabled|scr=2/.test(s)}
async function loadPage(path,independent=false,signal){
 let s=await request(path,null,independent,signal);
 if(!needsCookie(s))return s;
 // Let the site's own first-visit page set its display preference in the TV cookie jar.
 if(!initializing)initializing=new Promise(resolve=>{
  let f=document.createElement('iframe');f.sandbox='allow-scripts allow-same-origin';f.src=site+signPath;f.style='position:fixed;left:-8px;width:2px;height:2px;border:0';document.body.appendChild(f);
  setTimeout(()=>{f.remove();initializing=null;resolve()},3000);
 });
 await initializing;s=await request(path,null,independent,signal);
 if(needsCookie(s))throw Error('The TV did not retain the site cookie. Try again.');
 return s
}
// The title's own artwork stays on screen from Play until the first frame.
const openingTitle=([over,title])=>'<div class="openTitle"><p class="over" dir="auto">'+safe(over)+'</p><h1 dir="auto">'+safe(title)+'</h1></div>';
function showOpening(id,still=''){
 if(!films[id])return;
 if(!wallKey.startsWith(id+'|')){wallKey='';walls.textContent=''}
 document.body.classList.add('opening');showWall(id,still)
}
function opening(id,key=''){
 const s=seriesView?.id===id&&key?seriesView.seasons[seriesView.index]:null;
 popup('busy',openingTitle(titleLines(id,key,films[id].name))+'<p id="wait">Connecting to the movie site…</p>'+button('back','Cancel'));
 showOpening(id,s?.episodes[s.index]?.still)
}
function busy(text){box('busy',text,'Connecting to the movie site…',button('back','Cancel'))}
function problem(s){box('problem','Playback unavailable',s,(detailId?button((resumeId?'resume:':'play:')+detailId,'Try again'):'')+button('back','Back')+button('test','Test player'))}
// Some accounts need another detail after the password. Read the site's own form so
// its field names and message are used as they are.
function siteNotice(doc){
 return [...doc.querySelectorAll('[class*="alert"]')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).join(' ').slice(0,200)
}
function askedFields(html){
 if(typeof DOMParser==='undefined'||!needsLogin(html))return null;
 const doc=new DOMParser().parseFromString(html,'text/html'),form=doc.querySelector('input[name="password"]')?.closest('form');
 const notice=siteNotice(doc);
 if(!form)return {fields:[],hidden:[],notice};
 const inputs=[...form.querySelectorAll('input[name]')].filter(i=>i.name!=='username'&&i.name!=='password');
 const labels=[...form.querySelectorAll('label')];
 const fields=inputs.filter(i=>['text','tel','number','email'].includes(i.type)).slice(0,3).map(i=>{
  const before=labels.filter(l=>l.compareDocumentPosition(i)&4).pop();
  const name=(before?.textContent||i.placeholder||i.name).replace(/\s+/g,' ').trim().slice(0,40);
  const mobile=/mobile|phone|موبایل/i.test(i.name+' '+name);
  return {name:i.name,label:mobile?'Mobile number':name,mode:mobile||i.type==='tel'||i.type==='number'?'tel':'text'}
 });
 return {fields,hidden:inputs.filter(i=>i.type==='hidden').map(i=>[i.name,i.value]),notice}
}
function login(reason='',step=null){
 if(viewer==='guest')return problem('Switch to a saved profile to sign in.');
 const fields=step?step.fields:[{label:'Username or email'},{label:'Password',secret:true}];
 popup('login','<div class="minipanel login"><div class="cap"><i></i>Film Night</div><h2>'+(step?'One more sign-in step':'Sign in on this TV')+'</h2><p>'+safe(reason||'Use your movie site account. Only lisa.andrei-tarkovsky.net receives your sign-in details.')+'</p>'+fields.map((f,i)=>'<div class="field">'+button('edit:'+i,'<span>'+safe(f.label)+'</span>','edit')+'<input autocomplete="off" type="'+(f.secret?'password':'text')+'"'+(f.mode==='tel'?' inputmode="tel"':'')+' autocapitalize="off" spellcheck="false" aria-label="'+safe(f.label)+'" tabindex="-1"></div>').join('')+'<div class="actions">'+button('submit','Sign in')+button('back','Back')+'</div><div class="note">After sign-in, Film Night saves your login encrypted on this TV. Anyone using this TV can watch. Choose Movie site in your profile to sign out.</div></div>');
 // Held on the element, so the first two details disappear with this panel.
 if(step){$('.login').signInStep=step;return}
 vault.get().then(pair=>{if(pair&&modal==='login'&&!$('.login').signInStep&&!$('.login input').value){let u=$('.login input');u.value=pair[0];u.parentElement.classList.add('full')}}).catch(()=>{});
}
function moveLogin(k){mx=Math.max(0,Math.min($$('.login input').length+1,mx+([37,38].includes(k)?-1:1)));position()}
let authPending=null;
const connected=html=>!needsLogin(html)&&/\/post\/(?:film|series)\//.test(html);
async function verifyPair(pair,extra=[]){
 const data=new URLSearchParams([['username',pair[0]],['password',pair[1]],...extra]).toString();
 let reply=await request(signPath,data);
 // The site can return its form together with a newly authenticated cookie.
 const checked=await patiently(()=>loadPage('/'));
 if(connected(checked))return true;
 if(/class=["']g-recaptcha|name=["']g-recaptcha-response/i.test(reply))throw Error('The site requires an extra verification step. Your saved sign-in is unchanged.');
 if(!needsLogin(checked))throw Error('Could not verify the session. Please try again later.');
 const asked=askedFields(reply);
 if(asked?.fields.length||asked?.notice)throw Object.assign(Error('The movie site needs another sign-in detail.'),{asked});
 return false;
}
async function refreshLogin(){
 let pair;
 try{pair=await vault.get()}catch(_){throw Error('Could not read the saved login. Check Playback settings.')}
 if(!pair||read('manual',false))return false;
 try{if(await verifyPair(pair))return true}catch(e){if(!e.asked)throw e}
 save('manual',true);return false
}
// Only for something the viewer is waiting on. Back or Cancel changes the ticket.
async function patiently(load){
 const t=ticket;
 for(let tries=0;;tries++){
  try{return await load()}catch(e){
   if(!e.limited||tries>1)throw e;
   while(Date.now()<coolUntil){
    if(t!==ticket)throw e;
    const line=modal==='busy'&&$('.minipanel p,#wait');
    if(line)line.textContent='The movie site asked for a short break. Continuing in '+coolSeconds()+' seconds…';
    await new Promise(r=>setTimeout(r,500))
   }
   if(t!==ticket)throw e
  }
 }
}
async function memberPage(path,independent=false,signal){
 const html=await (independent?loadPage(path,true,signal):patiently(()=>loadPage(path,false,signal)));
 if(!needsLogin(html))return html;
 if(!authPending)authPending=refreshLogin().finally(()=>{authPending=null});
 if(!await authPending)return html;
 const retry=await loadPage(path,independent,signal);
 if(needsLogin(retry))throw Error('The account is connected, but this page is asking for sign-in again. Check access to this title.');
 return retry
}
async function submitLogin(){
 const step=$('.login').signInStep;
 if(step)return submitStep(step);
 let [u,p]=$$('.login input');
 if(!u.value.trim()||!p.value){notify('Enter both your username and password');mx=!u.value.trim()?0:1;position();return}
 let t=++ticket;
 const pair=[u.value.trim(),p.value];p.value='';u.value='';
 return finishLogin(t,pair)
}
function submitStep(step){
 const inputs=$$('.login input'),empty=inputs.findIndex(i=>!i.value.trim());
 if(empty>=0){notify('Enter '+step.fields[empty].label);mx=empty;position();return}
 return finishLogin(++ticket,step.pair,[...step.hidden,...step.fields.map((f,i)=>[f.name,inputs[i].value.trim()])])
}
async function finishLogin(t,pair,extra){
 busy('Signing in');
 try{
  let accepted=await verifyPair(pair,extra);
  if(t!==ticket)return;
  if(!accepted)return login('The site did not accept this sign-in. Check the email and password.');
  try{await vault.put(pair);save('manual',false);notify('Sign-in saved on this TV')}
  catch(_){save('manual',true);notify('Signed in, but this TV could not save your login')}
  if(t!==ticket)return;
  syncLists();afterFeedLogin();if(detailId)connectFilm(detailId);else account()
 }catch(e){
  if(t!==ticket)return;
  if(!e.asked)return problem(e.message);
  const {notice,...asked}=e.asked,said=notice?' Site message: '+notice:'';
  if(asked.fields.length)return login('The movie site also needs the details below.'+said,{...asked,pair});
  login('The site did not accept this sign-in. Check the email and password.'+said)
 }
}
async function account(){
 let t=++ticket;busy('Playback settings');
 try{
  let s=await memberPage('/');if(t!==ticket)return;
  const signed=connected(s),stored=!!(await vault.get().catch(()=>null));
  if(t!==ticket)return;
  logoutPath=signed?siteSignOutLink(s):'';
  const status=signed?'Connected to the movie site. '+(stored&&!read('manual',false)?'Automatic sign-in is on for this TV.':'Using the current session on this TV.'):stored?'Your saved login needs updating.':'Sign in to your movie site on this TV.';
  box('account','Playback settings',status,(!signed?button('login','Sign in'):'')+(logoutPath?button('logoff','Sign out'):'')+(stored?button('forget','Forget login'):'')+button('test','Test player')+button('close','Back'));
 }catch(e){if(t===ticket)problem(e.message)}
}
function playbackAction(cmd,v){
 if(cmd==='logoff')return box('account',logoutPath?'Sign out on this TV?':'Forget the saved login?',logoutPath?'This removes your saved login. Lists stay on the website. Watch progress stays on this TV.':'This removes your saved login. Any active website session stays open until it expires.',button('close','Cancel')+button('confirmLogoff',logoutPath?'Sign out':'Forget'));
 if(cmd==='forget')return box('account','Forget saved login?','The website session can remain active. To close it, choose Sign out.',button('close','Cancel')+button('confirmForget','Forget login'));
 if(cmd==='confirmForget')return signOut(true);
 if(cmd==='confirmLogoff')return signOut();
 if(cmd==='login')return login();
 if(cmd==='edit'){mx=+v;focus($$('.login input')[mx]);return}
 if(cmd==='submit')return submitLogin();
 if(cmd==='test')return startVideo('test.mp4','Film Night  •  Playback test','');
 if(cmd==='season')return showEpisodes(+v);
 if(cmd==='episode')return playEpisode(+v);
}
function clean(s){return s.replace(/\\\//g,'/').replace(/&amp;/g,'&').replace(/\\u0026/gi,'&').replace(/&#0?39;|&quot;/g,'"')}
function findViewers(s,id){
 const options=new Map(),plain=clean(s);
 for(const m of plain.matchAll(/\/stream\/(\d+)\/(\d+)\/?(?:\?[\w=&%.-]+)?/g)){
  if(m[2]!==id)continue;
  const url=new URL(m[0],site),h=Number(url.searchParams.get('h')||0),key=m[1];
  if(!options.has(key)||h===1080)options.set(key,{path:m[0],key,h});
 }
 if(!options.size&&id==='5744773')options.set('382860',{key:'382860',h:1080,path:'/stream/382860/5744773/?lang=original&h=1080'});
 return [...options.values()];
}
// Media links carry their own key. A host that enforces browser origin rules rejects
// the site's open media permission when the request also includes cookies.
const sendsCookies=url=>tvPlatform.mediaCookies&&new URL(url,site).origin===site;
function mediaSource(s,base){
 let doc=document.createElement('template');doc.innerHTML=s;
 let arr=[...doc.content.querySelectorAll('video[src],video source[src],source[type^="video/"]')].map(e=>e.getAttribute('src'));
 let text=clean(s);
 for(const m of text.matchAll(/(?:["']?(?:file|src|source|hls|playlist|url|streamUrl|manifest)["']?\s*[:=]\s*|\.loadSource\(\s*|\.src\(\s*)["']([^"'\s<>]+\.(?:mp4|m3u8|webm)(?:\?[^"'\s<>]*)?)["']/gi))arr.push(m[1]);
 for(const a of arr){
  try{const u=new URL(clean(a),base);if(u.protocol==='https:'&&!u.username&&!u.password&&!/trailer|advert|\/ads\//i.test(u.pathname))return u.href}catch(_){}
 }
 return ''
}
async function connectFilm(id){
 pauseFeeds();
 seriesView=null;
 const t=++ticket;opening(id);
 try{
  let s=recentPage(id)||await memberPage(films[id].path);if(t!==ticket)return;
  if(needsLogin(s))return login(read('manual',false)?'The saved sign-in no longer works. Enter your current details.':'');
  learnId(id,pageImdb(s));
  choices=findViewers(s,id);
  if(!choices.length)return problem('This title did not provide a player link. '+(/پخش آنلاین|playTheStream/.test(s)?'The site builds its controls dynamically.':'Check that online playback is available for this title.')+'  •  C1');
  const shared=sharedKey(id);
  if(shared){
   if(films[id].kind!=='series'){const same=choices.find(o=>o.key===shared);return same?openViewer(same):versionMissing()}
   seriesView=seriesModel(s,id,choices);
   const at=findShared(seriesView,shared);
   return at?playShared(at):versionMissing()
  }
  const savedKey=progress[id]?.episode;
  const exact=choices.find(o=>o.key===savedKey);
  if(films[id].kind==='series'){
   seriesView=seriesModel(s,id,choices);
   if(browseSaved){
    browseSaved=false;
    if(exact&&seriesView.seasons[seriesView.index]?.current>=0)return showEpisodes(seriesView.index)
   }
   if(resumeId===id||resumeShow===id){
    const season=seriesView.seasons[seriesView.index];
    if(exact&&season?.current>=0){
     const result=playEpisode(season.current);
     loadTitles(seriesView,season);
     return result
    }
    resumeId=resumeShow='';fromStart=false;
    notify('Saved version unavailable. Choose an episode.')
   }
   showSeasons();return
  }
  if(resumeId===id&&!exact){
   return box('problem','Saved version unavailable','This movie has different versions now.',button('back','Back')+button('play:'+id,'Play from start'))
  }
  return openViewer(exact||choices.find(o=>o.h===1080&&o.path.includes('original'))||choices.find(o=>o.h===1080)||choices[0]);
 }catch(e){if(t===ticket)problem(e.message)}
}
async function openViewer(o,suffix=''){
 let t=++ticket;shareTitle(detailId,o.key);opening(detailId,o.key);
 try{
  let s=await memberPage(o.path);if(t!==ticket)return;
  if(needsLogin(s))return login();
  let src=mediaSource(s,site+o.path);
  if(!src){
   let flags=[/\.m3u8/i,/\.mp4/i,/<video/i,/player/i,/\.mpd/i,/iframe/i,/hls/i].map((r,i)=>r.test(s)?'HMVPDIT'[i]:'').join('');
   return problem('The site opened its player page without a compatible video link.  •  P2 '+flags);
  }
  startVideo(src,films[detailId].name+(suffix?'  ·  '+suffix:''),detailId,o.key,captionsFromPage(s,site+o.path));
  if(seriesView)refreshSeriesTitles(seriesView)
 }catch(e){if(t===ticket)problem(e.message)}
}
function stamp(n){
 n=Math.max(0,Number.isFinite(n)?Math.floor(n):0);
 return (n>=3600?Math.floor(n/3600)+':':'')+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function cancelPlayback(){
 document.body.classList.remove('watching','opening');bar='';barIndex=0;
 finishSeek(false);
 clearCaptions();editingCaptions=false;cap720=false;replayEnd=0;captionFiles=[];menuOpen=false;manualHeight=-1;
 ticket++;if(activeRequest){activeRequest.abort();activeRequest=null}
 clearTimeout(waitTimer);clearTimeout(hideTimer);clearTimeout(retryLoadTimer);
 if(movie){remember(movie.ended||movie.completed);let v=movie;movie=null;if(stream)stream.destroy();stream=null;v.pause();v.removeAttribute('src');v.load()}
 currentFilm='';
}
// Let hls.js manage the rolling window, including quota backoff. A duration
// alone is unsafe at high bitrates. The byte target is an estimate, not a quota.
const bufferChoices=[60,300,600];
function bufferTarget(){
 const value=read('bufferSeconds',300);
 return bufferChoices.includes(value)?value:300
}
function bufferPolicy(seconds){
 return {maxBufferLength:30,maxMaxBufferLength:seconds,maxBufferSize:96000000,
  backBufferLength:90,abrMaxWithRealBitrate:true,abrBandWidthFactor:.85,abrBandWidthUpFactor:.65}
}
// Keep the previous 30 seconds plus up to a minute more. Limit the
// extra window to an estimated 24 MB at the highest observed bitrate.
function rewindWindow(bitrate){
 return bitrate>0?30+Math.min(60,Math.floor(24000000*8/bitrate)):90
}
function bufferedSeconds(v,at=v.currentTime,ranges=v.buffered){
 // Seeking can leave islands of media much later in the film. Count only
 // the continuous range containing the current frame.
 if(!Number.isFinite(at)||!ranges)return 0;
 for(let i=0;i<ranges.length;i++){
  if(ranges.start(i)>at+.05)break;
  const end=ranges.end(i);
  if(end>at)return Math.max(0,Math.min(end,Number.isFinite(v.duration)?v.duration:end)-at)
 }
 return 0
}
function showBuffer(){
 const label=$('#bufferTime'),strip=$('#readyRange');
 if(!movie||!strip||$('#hud')?.hidden)return;
 const at=previewTime(),d=movie.duration,ranges=movie.buffered;
 const ahead=bufferedSeconds(movie,at,ranges),scale=Number.isFinite(d)&&d>0?100/d:0;
 // Paint all downloaded intervals under the red progress bar. Moving the
 // cursor over a gap must not erase the still-playable intervals beyond it.
 const count=scale&&ranges?ranges.length:0;
 for(let i=0;i<count;i++){
  const mark=strip.children[i]||strip.appendChild(document.createElement('span'));
  const start=Math.max(0,ranges.start(i)),end=Math.min(d,ranges.end(i));
  mark.style.left=(start*scale)+'%';
  mark.style.width=(Math.max(0,end-start)*scale)+'%'
 }
 while(strip.children.length>count)strip.lastChild.remove();
 if(label)label.textContent=scale&&ahead>0&&at+ahead>=d-.15?'Buffered to end':
  !ahead&&count&&ranges.start(count-1)>at?'Gap · video buffered ahead':stamp(ahead)+' buffered'
}
function clockDisplay(){
 if(!movie||$('#hud')?.hidden)return;
 showBuffer();
 $('#elapsed').textContent=stamp(previewTime());
 const left=movie.duration-previewTime(),known=Number.isFinite(left),ends=$('#endsAt');
 $('#duration').textContent=known?'−'+stamp(left):'';
 if(ends)ends.textContent=known?'Ends at '+new Date(Date.now()+left*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
 $('#buffer').style.width=(movie.duration?100*previewTime()/movie.duration:0)+'%';
 const toggle=$('#toggle'),symbol=movie.paused?'play':'pause';
 if(toggle.dataset.symbol!==symbol){toggle.dataset.symbol=symbol;toggle.innerHTML=ico(symbol)}
}
function hud(){
 // The artwork has the title until the first frame. Down still opens the buttons.
 if(!movie||menuOpen||(document.body.classList.contains('opening')&&!bar&&$('#hud').hidden))return;
 clearTimeout(hideTimer);
 $('#hud').hidden=!bar&&document.body.classList.contains('opening');
 clockDisplay();drawControls();
 if(!movie.paused&&!seeking)hideTimer=setTimeout(()=>{if(movie&&!menuOpen){bar='';drawControls();$('#hud').hidden=true}},bar?9000:3500)
}
function startVideo(src,name,id,ep='',files=[]){
 pauseFeeds();cancelPlayback();captionFiles=files;currentFilm=id;currentEpisode=ep;
 popup('player','<div class="player"><video playsinline></video><div id="hud" hidden><p class="over" dir="auto"></p><h2 dir="auto"></h2><div class="seek"><span id="toggle"></span><span id="elapsed"></span><div class="timeline"><div id="readyRange"></div><div id="buffer"></div><div id="seekCard" hidden><div id="seekImage"></div><div id="seekBadge" hidden></div></div></div><span id="duration"></span></div><div class="controlRow"><div id="controls"></div><span id="endsAt"></span></div><div id="playerRow" hidden><div class="track"></div></div></div>'+openingTitle(['',''])+'<div id="wait">Loading video…</div><div id="caption" hidden><span dir="auto"></span></div><div id="viewMenu" hidden></div></div>');
 document.body.classList.add('watching');drawTitle(name);showOpening(id,currentStill());
 let v=movie=$('video'),checkpoint=0,resumeAt=0,stalls=0,lastStall=-Infinity;
 const shared=roomStart(id,ep),restart=fromStart||shared!==null,offset=shared??(id&&seriesView?.id===id?startOffset:0);fromStart=false;startOffset=0;
 v.previewSource=src;
 function fail(s){if(v===movie){cancelPlayback();problem(s)}}
 function waiting(){
  if(movie!==v)return;
  const stalled=v.currentTime>0;
  $('#wait').textContent=stalled?'Buffering…   Press OK to pause':'Loading video…';
  $('#wait').hidden=false;clearTimeout(waitTimer);
  waitTimer=setTimeout(()=>fail(stalled?'Playback stalled. Try Auto or a lower quality.  •  V1':'Video did not start.  •  V1'),stalled?75000:30000)
 }
 // In a room, the room starts the video.
 function play(){if(room){followRoom();return}v.play().catch(e=>{if(movie===v&&e.name==='NotAllowedError'){clearTimeout(waitTimer);$('#wait').textContent='Press OK to play';$('#wait').hidden=false}else if(movie===v&&e.name!=='AbortError')fail('The TV could not play this format.  •  V2')})}
 v.onprogress=()=>{if(movie===v)showBuffer()};
 v.onseeked=()=>{if(movie===v){drawCaptions();showBuffer()}};
 v.onloadedmetadata=()=>{
  if(movie!==v)return;let p=restart||offset?null:bookmark(id,ep);
  if(offset&&offset<v.duration-8)try{v.currentTime=offset}catch(_){notify('Cannot skip on this video')}
  if(resumable(p)&&p.episode===ep&&p.at>0){
   resumeAt=p.at;
   if(p.at<v.duration-8)try{v.currentTime=p.at}catch(_){/* Check where playback actually starts. */}
  }
  hud()
 };
 v.onplaying=()=>{
  if(movie!==v)return;
  clearTimeout(waitTimer);document.body.classList.remove('opening');
  // A non-seekable file can silently clamp a saved position to zero. Keep
  // the bookmark until the viewer explicitly chooses to start over.
  if(resumeAt&&v.currentTime<resumeAt-5&&!v.seeking){
   resumeAt=0;v.resumeBlocked=true;v.pause();
   $('#wait').textContent='Couldn’t resume here. Press OK to start over or Back to leave.';
   $('#wait').hidden=false;hud();return
  }
  resumeAt=0;v.resumeBlocked=false;drawCaptions();$('#wait').hidden=true;hud()
 };
 // Some WebViews report a late waiting event after a remote pause.
 // A deliberately paused frame must not time out as a failed stream.
 v.onpause=()=>{if(movie===v){clearTimeout(waitTimer);if(!v.resumeBlocked)$('#wait').hidden=true;drawCaptions();remember();hud()}};
 v.onplay=()=>{if(!v.paused&&v.readyState<3)waiting()};
 v.onwaiting=()=>{
  if(v.paused||movie!==v)return;
  waiting();
  if(v.currentTime>2&&!v.seeking&&performance.now()-lastStall>5000){
   lastStall=performance.now();
   if(++stalls===2&&!cap720&&slowLevel()>=0)notify('Slow connection?  Press ↓ and choose Quality, then Auto up to 720p')
  }
 };
 v.ontimeupdate=()=>{if(v===movie){if(replayEnd&&v.currentTime>=replayEnd)endReplay();clockDisplay();if(Math.abs(v.currentTime-checkpoint)>8){checkpoint=v.currentTime;remember()}}};
 v.onended=()=>{
  if(v!==movie)return;
  remember(true);roomFinished(!!upcoming());if(offerNext())return;
  const isTest=!currentFilm;back();if(isTest)notify('Playback test complete')
 };
 v.onerror=()=>fail('The TV could not load this video.  •  V'+(v.error?v.error.code:0));
 waiting();hud();
 if(/\.m3u8(?:[?#]|$)/i.test(src)&&window.Hls&&Hls.isSupported()){
  stream=new Hls({enableWorker:false,...bufferPolicy(bufferTarget()),xhrSetup(xhr,url){if(sendsCookies(url))xhr.withCredentials=true}});
  // A transient network failure can exhaust the loader's retries while the
  // viewer still has minutes of playable video. Keep the existing MediaSource.
  let retries=0,reopened=0;
  // The playlist comes from the movie site too, so its request limit applies here.
  // A refused reply can hide its status from the player. Wait once or twice, then reload.
  function reopen(){
   clearTimeout(waitTimer);clearTimeout(retryLoadTimer);reopened++;
   coolUntil=Math.max(coolUntil,Date.now()+65000);
   const count=()=>{
    if(movie!==v)return;
    if(Date.now()>=coolUntil){waiting();stream.loadSource(src);return}
    $('#wait').textContent='The movie site needs a short break. Starting in '+coolSeconds()+' seconds…';
    $('#wait').hidden=false;retryLoadTimer=setTimeout(count,500)
   };
   count()
  }
  stream.on(Hls.Events.FRAG_BUFFERED,(_,data)=>{
   if(movie!==v)return;
   if(data.frag.type==='main'){
    retries=0;
    const frag=data.frag,level=stream.levels[frag.level];
    const measured=frag.duration>0?(frag.stats?.total||0)*8/frag.duration:0;
    const windowSeconds=rewindWindow(Math.max(level?.maxBitrate||0,measured));
    stream.config.backBufferLength=Math.min(stream.config.backBufferLength,windowSeconds)
   }
   showBuffer()
  });
  stream.on(Hls.Events.ERROR,(_,data)=>{
   if(movie!==v)return;
   if(data.details===Hls.ErrorDetails.BUFFER_FULL_ERROR)stream.config.backBufferLength=30;
   if(!data.fatal)return;
   const code=data.response?.code||0;
   if(data.details==='manifestLoadError'&&(!code||code===429)&&reopened<2&&new URL(src,site).origin===site)return reopen();
   if(data.type==='networkError'&&v.readyState>=1&&(!code||code===408||code>=500)&&
      (retries<4||bufferedSeconds(v)>1)){
    clearTimeout(retryLoadTimer);
    const delay=[2000,5000,10000,20000][Math.min(retries++,3)];
    retryLoadTimer=setTimeout(()=>{if(movie===v)stream.startLoad(v.currentTime,true)},delay);
    return
   }
   fail('The TV could not open this stream.  •  '+data.details)
  });
  let restored=false;
  function refreshTracks(){
   if(v!==movie||!stream)return;
   if(!restored&&stream.audioTracks.length){
    restored=true;
    const fav=read('audio'+currentFilm,'');
    const idx=stream.audioTracks.findIndex((a,i)=>trackLabel(a,i)===fav);
    if(idx>=0&&idx!==stream.audioTrack)stream.audioTrack=idx;
   }
   showTracks()
  }
  stream.on(Hls.Events.AUDIO_TRACKS_UPDATED,refreshTracks);
  stream.on(Hls.Events.AUDIO_TRACK_SWITCHED,showTracks);
  stream.on(Hls.Events.SUBTITLE_TRACKS_UPDATED,showTracks);
  stream.on(Hls.Events.MANIFEST_PARSED,()=>{if(v===movie){refreshTracks();initOptions();play()}});
  stream.on(Hls.Events.LEVEL_SWITCHED,showTracks);stream.loadSource(src);stream.attachMedia(v)
 }else{v.src=src;initOptions();play()}
}
function trackLabel(track,index){
 return String(track?.name||track?.lang||('Track '+(index+1))).slice(0,55)
}
function showTracks(){
 if(movie&&!$('#hud')?.hidden)drawControls();
 if(menuOpen&&!editingCaptions)drawMenu()
}
// Samsung may position a hardware video layer independently of the DOM. Draw
// a decoded keyframe into the card so its pixels and border move as one unit.
let previewModule;
function previewLibrary(){
 if(window.Mediabunny)return Promise.resolve(window.Mediabunny);
 if(!previewModule)previewModule=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.onload=()=>resolve(window.Mediabunny);script.onerror=reject;
  script.src='mediabunny.min.js';document.head.appendChild(script)
 });
 return previewModule
}
function previewPlaylist(shot){
 const low=shot.level;
 if(low.details?.fragments?.length)return Promise.resolve(low.details);
 // Parse only the lowest variant's playlist. Do not switch main playback.
 return new Promise((resolve,reject)=>{
  const h=shot.loader=new Hls({autoStartLoad:false,enableWorker:false,
   xhrSetup(xhr,url){if(sendsCookies(url))xhr.withCredentials=true}});
  h.on(Hls.Events.MANIFEST_LOADED,(_,data)=>resolve(data.levels[0]?.details));
  h.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)reject(Error('Playlist unavailable'))});
  h.loadSource(low.uri)
 }).finally(()=>{shot.loader?.destroy();shot.loader=null})
}
async function previewBytes(frag,signal){
 if(frag.encrypted||frag.byteRange.length)throw Error('Unsupported fragment');
 const url=new URL(frag.url),limit=8*1024*1024;
 if(url.protocol!=='https:'&&url.protocol!=='http:')throw Error('Unsupported URL');
 const res=await fetch(url,{signal,referrerPolicy:'no-referrer',credentials:sendsCookies(url)?'include':'omit'});
 if(!res.ok||Number(res.headers.get('content-length'))>limit)throw Error('Fragment unavailable');
 const bytes=new Uint8Array(await res.arrayBuffer());
 if(bytes.length>limit)throw Error('Large fragment');
 return bytes
}
async function previewPacket(shot,lib){
 const {signal}=shot.controller;
 let frag=null;
 if(shot.level){
  shot.playlist ||= await previewPlaylist(shot);
  if(signal.aborted||!shot.playlist||shot.playlist.live)throw Error('Preview stopped');
  const list=shot.playlist.fragments;
  frag=list.find(f=>f.start+f.duration>shot.target)||list.at(-1);
  if(!frag||frag.encrypted||frag.gap)throw Error('No preview')
 }
 if(!shot.input||shot.frag!==frag){
  shot.input?.dispose();shot.input=null;
  let source;
  if(frag){
   // Consult one segment at a time, even when timestamps restart between segments.
   let bytes=await previewBytes(frag,signal);
   if(frag.initSegment){
    if(shot.initURL!==frag.initSegment.url){
     shot.init=await previewBytes(frag.initSegment,signal);shot.initURL=frag.initSegment.url
    }
    const joined=new Uint8Array(shot.init.length+bytes.length);
    joined.set(shot.init);joined.set(bytes,shot.init.length);bytes=joined
   }
   source=new lib.BufferSource(bytes)
  }else{
   const url=new URL(shot.src,document.baseURI);
   source=new lib.UrlSource(url,{maxCacheSize:4*1024*1024,parallelism:1,getRetryDelay:()=>null,
    requestInit:{referrerPolicy:'no-referrer',credentials:sendsCookies(url)?'include':'omit'}})
  }
  if(signal.aborted)throw Error('Preview stopped');
  const input=shot.input=new lib.Input({formats:[lib.MPEG_TS,lib.MP4],source});
  const track=await input.getPrimaryVideoTrack();
  const config=await track?.getDecoderConfig();
  if(!config||!/^avc/i.test(config.codec))throw Error('Unsupported codec');
  shot.config={...config,hardwareAcceleration:'prefer-software'};
  shot.sink=new lib.EncodedPacketSink(track);
  shot.base=await track.getFirstTimestamp();shot.frag=frag
 }
 const offset=shot.base-(frag?.start||0);
 const packet=await shot.sink.getKeyPacket(shot.target+offset);
 if(!packet)throw Error('Missing frame');
 return {packet,at:packet.timestamp-offset}
}
async function paintThumbnail(s,shot){
 try{
  const lib=await previewLibrary();
  if(s.shot!==shot)return;
  const {packet,at}=await previewPacket(shot,lib);
  if(s.shot!==shot)return;
  if(shot.frameTime!==at){
   const decoder=shot.decoder=new VideoDecoder({error:()=>{},output(frame){
    try{
     if(s.shot!==shot||shot.decoder!==decoder)return;
     const c=shot.canvas,ctx=c.getContext('2d',{alpha:false});
     const scale=Math.min(c.width/frame.displayWidth,c.height/frame.displayHeight);
     const w=frame.displayWidth*scale,h=frame.displayHeight*scale;
     ctx.fillStyle='#080809';ctx.fillRect(0,0,c.width,c.height);
     ctx.drawImage(frame,(c.width-w)/2,(c.height-h)/2,w,h);
     shot.frameTime=at
    }finally{frame.close()}
   }});
   decoder.configure(shot.config);decoder.decode(packet.toEncodedVideoChunk());await decoder.flush();
   if(s.shot!==shot)return;
   decoder.close();shot.decoder=null;
   if(shot.frameTime!==at)throw Error('Frame unavailable')
  }
  shot.box.classList.add('ready');shot.shown=shot.target;shot.pending=false
 }catch(_){if(s.shot===shot)fallbackThumbnail(s)}
}
function fallbackThumbnail(s){
 stopThumbnail(s);
 if(seeking===s)try{startThumbnail(s,performance.now(),true)}catch(_){stopThumbnail(s)}
}
function stopThumbnail(s){
 const shot=s.shot;
 if(!shot)return;
 s.shot=null;
 shot.box.classList.remove('ready');
 shot.box.parentElement.classList.remove('anchored');
 if(shot.canvas){
  shot.controller.abort();shot.loader?.destroy();shot.loader=null;
  if(shot.decoder&&shot.decoder.state!=='closed')shot.decoder.close();
  shot.input?.dispose();shot.canvas.remove();return
 }
 const v=shot.video;
 v.onloadedmetadata=v.onloadeddata=v.onseeked=v.onerror=null;
 v.pause();
 try{shot.hls?.destroy()}catch(_){}
 v.removeAttribute('src');v.load();v.remove()
}
function startThumbnail(s,t,native=false){
 const box=$('#seekImage'),src=s.video.previewSource;
 if(!box||!src||s.video.videoWidth>1920||s.video.videoHeight>1080)return;
 const level=stream?.levels?.[stream.currentLevel];
 if(level&&(level.frameRate>30||level.videoCodec&&!/^avc/i.test(level.videoCodec)))return;
 if(!native&&window.VideoDecoder&&window.EncodedVideoChunk&&(!stream||stream.levels?.[0])){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;box.appendChild(canvas);
  const shot=s.shot={box,canvas,src,level:stream?.levels[0],controller:new AbortController(),target:s.target,sent:t,pending:true};
  paintThumbnail(s,shot);return
 }
 // A hardware fallback must stay stationary while the timeline moves.
 box.parentElement.classList.add('anchored');
 const video=document.createElement('video');
 video.muted=true;video.playsInline=true;video.preload='auto';
 const shot=s.shot={box,video,target:s.target,sent:t,pending:true};
 box.appendChild(video);
 const failed=()=>{if(s.shot===shot)stopThumbnail(s)};
 video.onerror=failed;
 video.onloadedmetadata=()=>{
  if(s.shot!==shot)return;
  if(!Number.isFinite(video.duration)||video.duration<=0)return failed();
  try{if(Math.abs(video.currentTime-shot.target)>.1)video.currentTime=shot.target}catch(_){failed()}
 };
 video.onseeked=video.onloadeddata=()=>{
  if(s.shot!==shot||video.seeking||video.readyState<2||Math.abs(video.currentTime-shot.target)>.75)return;
  shot.pending=false;shot.shown=shot.target;
  box.classList.add('ready');
  // On Tizen the decoder may only present the first frame while paused.
  if(tvPlatform.animatePreview()&&!shot.started){
   shot.started=true;video.play().catch(()=>{})
  }
 };
 if(stream){
  // Separate low-bandwidth HLS reader. Load only around the requested instant.
  const hls=shot.hls=new Hls({enableWorker:false,startLevel:0,startPosition:shot.target,
   maxBufferLength:1,maxMaxBufferLength:2,backBufferLength:0,
   xhrSetup(xhr,url){if(sendsCookies(url))xhr.withCredentials=true}});
  hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)failed()});
  hls.loadSource(src);
  hls.autoLevelCapping=0; // loadSource resets the bandwidth cap.
  hls.attachMedia(video)
 }else video.src=src
}
function updateThumbnail(s,t,speed){
 try{
  if(!s.tried){s.tried=true;startThumbnail(s,t);return}
  const shot=s.shot;
  if(!shot)return;
  const age=t-shot.sent;
  if(shot.pending){
   if(age>700&&shot.canvas)shot.box.classList.remove('ready');
   if(age>1800){
    if(shot.canvas&&shot.shown===undefined)fallbackThumbnail(s);
    else stopThumbnail(s)
   }
   return
  }
  // Reuse the same reader through 32×. Sample the latest target when ready
  // instead of queuing the positions skipped while a frame was loading.
  if(age<(shot.hls&&speed<4?380:260)||Math.abs(shot.shown-s.target)<.5)return;
  shot.sent=t;shot.pending=true;shot.target=s.target;
  if(shot.canvas)paintThumbnail(s,shot);
  else shot.video.currentTime=shot.target
 }catch(_){stopThumbnail(s)}
}
// Move the playhead preview on a monotonic clock. Commit one media seek on release
// so a held direction doesn't start a separate network request for every repeat.
let seeking=null;
const seekCodes=[37,39,412,417];
const seekSteps=[[500,1],[2000,2],[4000,4],[6000,8],[8000,16],[10000,32]];
function previewTime(){return seeking?seeking.target:movie.currentTime}
function seekPosition(s,t,final=false){
 const elapsed=Math.max(0,t-s.start);
 // Integrate each rate only over its own interval, even if a timer tick is late.
 let speed=1,weightedMs=0;
 for(let i=0;i<seekSteps.length;i++){
  const [start,rate]=seekSteps[i];
  if(elapsed<start)break;
  const end=seekSteps[i+1]?.[0]??Infinity;
  weightedMs+=(Math.min(elapsed,end)-start)*rate;
  speed=rate;
 }
 // A tap skips ten seconds. 1× retains the existing 20 seconds per second of seeking.
 const distance=10+Math.floor(weightedMs/50);
 s.target=Math.min(Math.max(0,s.video.duration-0.25),Math.max(0,s.origin+s.dir*distance));
 const badge=$('#seekBadge');
 if(badge){
  badge.hidden=false;
  badge.textContent=(s.dir<0?'◀◀  ':'▶▶  ')+(elapsed<500?'10s':speed+'×')+'   ·   '+stamp(s.target);
 }
 if(elapsed>=500&&!s.held){
  s.held=true;
  if(!s.video.paused)s.video.pause();
 }
 if(!final){
  const card=$('#seekCard');
  if(card){
   card.hidden=false;card.style.setProperty('--at',100*s.target/s.video.duration+'%');
   $('#hud').classList.add('scrubbing');
   if(s.held)updateThumbnail(s,t,speed)
  }
 }
 clockDisplay()
}
function finishSeek(commit=true,resume=true){
 const s=seeking;
 if(!s)return;
 clearInterval(s.timer);
 if(commit&&movie===s.video)seekPosition(s,performance.now(),true);
 seeking=null;
 stopThumbnail(s);
 const card=$('#seekCard');if(card)card.hidden=true;
 $('#hud')?.classList.remove('scrubbing');
 const badge=$('#seekBadge');if(badge)badge.hidden=true;
 if(movie!==s.video||!commit)return;
 if(Number.isFinite(s.target)){
  movie.userSeek=true;movie.currentTime=s.target;roomSeek(s.target);
  if(s.dir<0&&s.target<s.origin)replayCaptions(s.origin);
  drawCaptions()
 }
 if(s.held&&resume&&s.playing&&movie.paused&&!document.hidden)movie.play().catch(()=>notify('Press OK to resume'));
 hud()
}
function beginSeek(key){
 const now=performance.now();
 if(seeking&&seeking.key===key){seeking.last=now;seeking.repeated=true;return}
 finishSeek();
 if(!movie||!Number.isFinite(movie.duration)||movie.duration<=0)return;
 const s=seeking={video:movie,key,dir:key===37||key===412?-1:1,origin:movie.currentTime,start:now,last:now,playing:!movie.paused,held:false};
 seekPosition(s,now);hud();
 s.timer=setInterval(()=>{
  if(seeking!==s)return;
  if(movie!==s.video||modal!=='player'||menuOpen||document.hidden){finishSeek(false);return}
  const tick=performance.now();
  // Guard against a missing release after remote disconnection.
  if(tick-s.last>(s.repeated?950:30000)){finishSeek();return}
  seekPosition(s,tick)
 },100)
}
document.addEventListener('keyup',e=>{
 if(seeking&&tvPlatform.key(e)===seeking.key){e.preventDefault();finishSeek()}
});
window.addEventListener('blur',()=>finishSeek(true,false));
function playerKey(k){
 if(menuOpen)return menuKey(k);
 if(!movie)return;
 if(bar&&[37,38,39,40,13,32,27,8,10009,413].includes(k))return barKey(k);
 if(seekCodes.includes(k))return beginSeek(k);
 if([27,8,10009,413].includes(k)){finishSeek(false);return back()}
 finishSeek();
 if(k===40||k===38)return setBar('buttons');
 if([13,32,10252,415,19].includes(k)){
  if(room)roomToggle(k);
  else if((movie.paused&&k!==19)||k===415)movie.play().catch(()=>notify('Unable to resume'));else movie.pause()
 }
 hud()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&movie){finishSeek(true,false);movie.pause()}});
window.addEventListener('pagehide',()=>{finishSeek(true,false);remember()});
let logoutPath='';
function siteSignOutLink(html){
 let t=document.createElement('template');t.innerHTML=html;
 for(let a of t.content.querySelectorAll('a[href]')){
  try{
   let url=new URL(a.getAttribute('href'),site);
   if(url.origin===site&&/^\/(?:user\/)?(?:logout|signout)\/?$/i.test(url.pathname))return url.pathname+url.search;
  }catch(_){}
 }
 return ''
}
async function signOut(forgetOnly=false){
 if(writing||listWork){notify('Please wait for list sync to finish');return}
 const t=++ticket;
 busy('Signing out');
 try{
  save('manual',true);
  await vault.clear();
  if(forgetOnly||!logoutPath){closePanel();notify('Login forgotten · session may remain open');return}
  await request(logoutPath);if(t!==ticket)return;
  logoutPath='';const s=await request('/');if(t!==ticket)return;
  if(needsLogin(s)){
   clearListCache();closePanel();if(profiles.length>1||findViewer(viewer)?.pin)chooseViewer(true);notify('Signed out · local history retained')
  }else box('account','Sign-out unconfirmed','The movie site still appears connected.',button('close','Back'));
 }catch(e){if(t===ticket)problem(e.message)}
}
