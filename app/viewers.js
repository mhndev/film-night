'use strict';
// Profiles separate viewing records on a shared device. There is only one site account.
let viewer='0',locked=false,pinEntry=null,guestData=new Map();
const personalKey=/^(?:last$|progress$|resume\/|seen\/|point\/|title\/|audio\d|sub\d|bufferSeconds$|qualityTier$|preferredCaption$|captions$|autoplay$|skipIntro\/|imdb$)/;
function rawRead(key,fallback){
 try{return JSON.parse(localStorage.getItem('FN2'+key))??fallback}catch(_){return fallback}
}
function rawSave(key,value){
 try{
  if(value===undefined)localStorage.removeItem('FN2'+key);
  else localStorage.setItem('FN2'+key,JSON.stringify(value));
  return true
 }catch(_){notify('TV storage is full');return false}
}
const profilePrefix=()=>viewer==='0'?'':'viewer/'+viewer+'/';
function read(key,fallback){
 if(!personalKey.test(key))return rawRead(key,fallback);
 if(viewer==='guest')return guestData.get(key)??fallback;
 return rawRead(profilePrefix()+key,fallback)
}
function save(key,value){
 if(!personalKey.test(key))return rawSave(key,value);
 if(viewer==='guest'){guestData.set(key,value);return true}
 return rawSave(profilePrefix()+key,value)
}
let profiles=rawRead('profiles',[{id:'0',name:'Home'}]);
if(!Array.isArray(profiles)||!profiles.some(p=>p?.id==='0'))profiles=[{id:'0',name:'Home'}];
const findViewer=id=>profiles.find(p=>p.id===id);
const viewerName=()=>findViewer(viewer)?.name||'Guest';
function saveProfiles(list){
 if(!rawSave('profiles',list))return false;
 profiles=list;return true
}
function viewerPanel(kind,title,sub,items,i=0){
 popup(kind,'<section class="viewerPanel"><div class="cap"><i></i>Film Night</div><h2 dir="auto">'+safe(title)+'</h2><p>'+safe(sub)+'</p><div class="viewerItems">'+items.map(([a,name,detail])=>button(a,'<span dir="auto">'+safe(name)+'</span><small>'+safe(detail||'')+'</small>','viewerItem')).join('')+'</div></section>',i)
}
function viewerMenu(i=0){
 detailId='';
 const guest=viewer==='guest';
 viewerPanel('viewer',viewerName(),guest?'Guest keeps no viewing history.':'History stays on this TV. All profiles share the website account and its lists.',[
  ['switchView','Switch profile','Profiles & Guest'],
  ['autoNext','Autoplay next episode',read('autoplay',false)?'On':'Off'],
  ['styleMenu','Subtitles','Style & replay'],
  ...guest?[]:[['manageView','Manage profile','Name, PIN & privacy'],['siteAccount','Movie site','Account & sign-out']],
  ['test','Test player','Silent clip'],['close','Back']
 ],i)
}
function manageViewer(){
 const p=findViewer(viewer);if(!p)return viewerMenu();
 viewerPanel('manage',p.name,'The PIN protects access to this profile on this TV.',[
  ['renameView','Change name'],[p.pin?'unpin':'setPin',p.pin?'Remove PIN':'Set PIN'],
  ['eraseAsk','Clear viewing data','This profile only'],['account','Back']
 ])
}
function chooseViewer(lock=locked){
 locked=lock;pinEntry=null;
 document.body.classList.toggle('locked',locked);
 viewerPanel('profiles','Who’s watching?','Each profile has its own progress and playback settings.',[
  ...profiles.map(p=>['pickView:'+p.id,p.name,p.pin?'PIN':!locked&&viewer===p.id?'Current':'']),
  ['pickView:guest','Guest','No history'],...(profiles.length<5?[['addView','Add profile']]:[]),
  ...(locked?[]:[['account','Back']])
 ],Math.max(0,profiles.findIndex(p=>p.id===viewer)))
}
function activateViewer(id){
 if(writing){notify('Wait for your list update');return}
 if(id!=='guest'&&!findViewer(id))return;
 cancelPlayback();stopSeasonArt();seriesView=null;fromStart=false;browseSaved=false;startOffset=0;similarTrail.length=0;resumeId='';detailId='';
 viewer=id;guestData.clear();pinEntry=null;locked=false;document.body.classList.remove('locked');
 modal='';overlay.hidden=true;overlay.innerHTML='';undoRemoval=null;clearTimeout(timer);$('#toast').hidden=true;
 q='';clearSearchFilters();restoreWatching();applyCaptionStyle();changePage(1);resumeFeeds();notify('Watching as '+viewerName())
}
function editViewerName(adding){
 popup('editView','<section class="viewerPanel"><div class="cap"><i></i>Profiles</div><h2>'+(adding?'New profile':'Change name')+'</h2><input class="viewerName" maxlength="20" placeholder="Name" aria-label="Profile name" dir="auto" autocomplete="off"><div class="actions">'+button(adding?'createView':'saveView','Save')+button(adding?'switchView':'manageView','Cancel')+'</div></section>');
 const field=$('.viewerName');field.value=adding?'':viewerName();field.focus()
}
async function pinHash(digits,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(digits),'PBKDF2',false,['deriveBits']);
 const value=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),hash:'SHA-256',iterations:600000},key,256);
 return Array.from(new Uint8Array(value)).join('-')
}
function promptPin(id,mode='open'){
 if(!window.crypto?.subtle){notify('PIN storage needs a secure TV runtime');return}
 pinEntry={id,mode,typed:'',first:'',busy:false};
 popup('pin','<section class="viewerPanel pinPanel"><div class="cap"><i></i>'+safe(findViewer(id).name)+'</div><h2>'+(mode==='set'?'Choose a 4-digit PIN':'Enter your PIN')+'</h2><p class="pinDots">○ ○ ○ ○</p><div class="pinPad">'+[1,2,3,4,5,6,7,8,9,'Back',0,'Erase'].map(n=>button('digit:'+n,n)).join('')+'</div></section>')
}
function pinBack(){
 const mode=pinEntry?.mode;pinEntry=null;
 if(mode==='open')chooseViewer();else manageViewer()
}
async function enterDigit(key){
 const state=pinEntry;if(!state||state.busy)return;
 const p=findViewer(state.id);
 if(key==='Back')return pinBack();
 if(key==='Erase')state.typed=state.typed.slice(0,-1);
 else if(/^\d$/.test(key))state.typed+=key;
 $('.pinDots').textContent=Array.from({length:4},(_,i)=>i<state.typed.length?'●':'○').join(' ');
 if(state.typed.length!==4)return;
 const digits=state.typed;state.typed='';
 const reset=msg=>{state.busy=false;$('.pinDots').textContent='○ ○ ○ ○';notify(msg)};
 if(state.mode==='set'&&!state.first){
  state.first=digits;$('.pinPanel h2').textContent='Confirm PIN';$('.pinDots').textContent='○ ○ ○ ○';return
 }
 if(state.mode==='set'&&state.first!==digits){state.first='';$('.pinPanel h2').textContent='Choose a 4-digit PIN';return reset('PINs did not match')}
 const throttle='attempts/'+p.id,attempt=rawRead(throttle,{count:0});
 if(attempt.until>Date.now())return reset('Please wait 30 seconds before trying again');
 state.busy=true;
 try{
  const salt=p.pin?.salt||Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const hash=await pinHash(digits,salt);
  if(state!==pinEntry||modal!=='pin')return;
  if(state.mode!=='set'&&p.pin?.hash!==hash){
   const count=attempt.count+1;
   rawSave(throttle,{count,until:count>=5?Date.now()+30000:0});
   return reset(count>=5?'Try again in 30 seconds':'Incorrect PIN')
  }
  rawSave(throttle,undefined);
  if(state.mode==='open')return activateViewer(p.id);
  if(!saveProfiles(profiles.map(v=>v===p?{...v,pin:state.mode==='set'?{salt,hash}:undefined}:v)))return pinBack();
  pinEntry=null;manageViewer();notify(state.mode==='set'?'PIN saved':'PIN removed')
 }catch(_){if(pinEntry===state)reset('PIN unavailable on this TV')}
}
function viewerAction(cmd,v){
 if(cmd==='account')return viewerMenu();
 if(cmd==='switchView')return chooseViewer();
 if(cmd==='pickView')return findViewer(v)?.pin?promptPin(v):activateViewer(v);
 if(cmd==='manageView')return manageViewer();
 if(cmd==='autoNext'){save('autoplay',!read('autoplay',false));return viewerMenu(1)}
 if(cmd==='styleMenu')return captionSettings(false);
 if(cmd==='renameView'||cmd==='addView')return editViewerName(cmd==='addView');
 if(cmd==='createView'||cmd==='saveView'){
  const name=$('.viewerName').value.trim().slice(0,20);
  if(!name||name.toLowerCase()==='guest'||profiles.some(p=>p.name.toLowerCase()===name.toLowerCase()&&(cmd==='createView'||p.id!==viewer)))return notify('Choose a different name');
  if(cmd==='createView'){
   if(profiles.length>=5)return chooseViewer();
   const id=String(profiles.length);
   if(saveProfiles([...profiles,{id,name}]))activateViewer(id)
  }else if(saveProfiles(profiles.map(p=>p.id===viewer?{...p,name}:p)))manageViewer();
  return
 }
 if(cmd==='setPin'||cmd==='unpin')return promptPin(viewer,cmd==='setPin'?'set':'remove');
 if(cmd==='digit')return enterDigit(v);
 if(cmd==='eraseAsk')return box('erase','Clear viewing data?','Remove this profile’s history and watched marks. Website lists and other profiles stay unchanged.',button('manageView','Cancel')+button('erase','Clear history'));
 if(cmd==='erase'){clearWatching();activateViewer(viewer);return notify('Viewing history cleared')}
}
const viewerCommands=new Set('account switchView pickView manageView autoNext styleMenu renameView addView createView saveView setPin unpin digit eraseAsk erase'.split(' '));
function viewerBack(){
 if(modal==='pin')return pinBack();
 if(modal==='profiles')return locked?tvPlatform.exit():viewerMenu();
 if(modal==='editView')return $('.viewerName')&&$('#overlay [data-act="createView"]')?chooseViewer():manageViewer();
 if(modal==='manage'||modal==='style')return viewerMenu();
 if(modal==='erase')return manageViewer()
}
function lockScreen(){
 if(!findViewer(viewer)?.pin)return;
 cancelPlayback();stopSeasonArt();seriesView=null;fromStart=false;browseSaved=false;startOffset=0;resumeId='';detailId='';clearNext();clearTimeout(timer);$('#toast').hidden=true;
 chooseViewer(true)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)lockScreen()});
