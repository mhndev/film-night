'use strict';
// Watch together. The server holds the shared title, position and play state. Each app loads its own
// video and keeps matching that state. The server never receives sign-ins or video links.
const roomServer='';// The feature stays hidden until this has an address.
const roomLetters='23456789ABCDEFGHJKMNPQRSTUVWXYZ',roomPatience=20000;
const roomsOn=()=>!!roomServer;
let room=null,lastRoom=null,hosting='',roomCard='',cardIndex=0,typedCode='';
const roomNow=r=>Date.now()+(r.offset||0);
const roomMe=()=>room?.state?.members.find(m=>m.id===room.you);
const roomOthers=()=>room?.state?.members.filter(m=>m.id!==room.you)||[];
const roomAlone=()=>!!room?.state&&!roomOthers().length;
function roomPosition(){
 const s=room.state;
 return s.at+(s.running?Math.max(0,roomNow(room)-s.now)/1000:0)
}
function sendRoom(message){
 if(room?.ws?.readyState===1&&room.state)room.ws.send(JSON.stringify(message))
}
const roomViewer=()=>viewer==='guest'||viewerName()==='Home'?'Friend':viewerName();

// Connection
function enterRoom(code,token=''){
 if(room)leaveRoom();
 if(!token)token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const r=room={code,token,state:null,you:0,offset:0,best:Infinity,opened:0,local:'',sent:false,tries:0,lost:0,patience:0,busy:0};
 r.timer=setInterval(()=>{if(room===r)followRoom()},500);
 dialRoom(r)
}
function dialRoom(r){
 const ws=r.ws=new WebSocket(roomServer.replace(/^http/,'ws')+'/rooms/'+r.code);
 const ping=()=>{if(ws.readyState===1)ws.send(JSON.stringify({type:'ping',sent:Date.now()}))};
 let clock;
 ws.onopen=()=>{ws.send(JSON.stringify({type:'hello',token:r.token,name:roomViewer()}));ping();clock=setInterval(ping,20000)};
 ws.onmessage=({data})=>{
  if(room!==r||r.ws!==ws)return;
  let m;try{m=JSON.parse(data)}catch(_){return}
  if(m.type==='pong'){
   // The quickest reply gives the best estimate of the server's clock.
   const trip=Date.now()-m.sent;
   if(trip<=r.best+20){r.best=trip;r.offset=m.now+trip/2-Date.now()}
  }else if(m.type==='room')roomChanged(r,m);
  else if(m.type==='ended'||m.type==='full')roomClosed(r,m)
 };
 ws.onclose=()=>{
  clearInterval(clock);
  if(room!==r||r.ws!==ws)return;
  r.sent=false;r.lost=r.lost||Date.now();
  if(r.state)r.state.running=false;
  if(!r.state&&r.tries>=3){dropRoom();if(movie)movie.play().catch(()=>{});return notify('Could not reach the room. Check the connection and try again.')}
  r.redial=setTimeout(()=>{if(room===r)dialRoom(r)},[500,1500,3000,5000][Math.min(r.tries++,3)])
 }
}
function dropRoom(){
 const r=room;
 if(!r)return null;
 room=null;clearInterval(r.timer);clearTimeout(r.redial);
 if(r.ws){r.ws.onclose=null;r.ws.onmessage=null;if(r.ws.readyState<2)try{r.ws.close()}catch(_){}}
 if(movie)movie.playbackRate=1;
 if(r.waiting&&$('#wait'))$('#wait').hidden=true;
 if(roomCard)hideCard();
 return r
}
// The room stays open for the others, and the same person can return to it.
function leaveRoom(){
 hosting='';
 if(!room)return;
 if(room.state){sendRoom({type:'leave'});lastRoom={code:room.code,token:room.token,id:room.state.title.id}}
 dropRoom()
}
function endRoom(finished=false){
 sendRoom({type:'end',finished});
 const playing=room?.state?.playing;
 dropRoom();lastRoom=null;
 if(!finished&&playing&&movie)movie.play().catch(()=>notify('Press OK to resume'))
}
function roomClosed(r,m){
 const playing=r.state?.playing,joined=!!r.state;
 const typing=roomCard==='join';
 dropRoom();if(lastRoom?.code===r.code)lastRoom=null;
 if(m.type==='full'||!joined){
  notify(m.type==='full'?'This room already has 6 people':'No open room has this code');
  if(typing){typedCode='';showCard('join')}
  else if(modal==='detail')details(detailId,mx,true);
  return
 }
 if(movie&&playing)movie.play().catch(()=>notify('Press OK to resume'));
 if(!m.finished)notify((m.name||'Your friend')+' ended the room')
}

// Messages from the room
function roomChanged(r,m){
 const first=!r.state,before=r.state,event=m.event||{};
 r.state=m.room;r.you=m.you;r.lost=0;r.tries=0;
 if(first&&r.best===Infinity)r.offset=m.room.now-Date.now();
 if(first){typedCode='';if(roomCard==='join')hideCard();if(r.host)showCard('invite')}
 if(event.by!==m.you&&event.name){
  const text={pause:'Paused by ',play:'Resumed by ',seek:'Skipped to '+stamp(event.at||0)+' by ',title:'Changed by '}[event.type];
  if(text)notify(text+event.name);
  else if(['joined','returned'].includes(event.type))notify(event.name+(event.type==='joined'?' joined':' is back'));
  else if(event.type==='left'){r.gone=event.name;if(roomOthers().length)notify(event.name+' left')}
  else if(event.type==='behind')notify(event.name+' will catch up')
 }
 if(roomAlone()){if(m.room.met&&event.type==='left')showCard('left')}
 else if(roomCard==='left'||roomCard==='invite'&&before&&before.members.length<m.room.members.length)hideCard();
 if(roomCard)drawCard();
 followRoom()
}
function nameList(people){
 const names=people.map(m=>m.name);
 return names.length>2?names[0]+' and '+(names.length-1)+' others':names.join(' and ')
}
function roomWaitText(){
 if(room.lost)return 'Your connection dropped. Reconnecting…';
 const s=room.state;
 if(roomAlone())return s.met?'Waiting for '+(room.gone||'your friend'):'Waiting for a friend  ·  Code '+room.code;
 if(!s.playing)return '';
 const held=s.members.filter(m=>m.held),others=held.filter(m=>m.id!==room.you);
 if(!others.length)return held.length&&movie?.paused?'Loading video…':'';
 const who=nameList(others);
 return others.some(m=>!m.online)?who+' lost connection. Waiting…':others.some(m=>!m.started)?'Waiting for '+who+' to get ready':'Waiting for '+who+'  ·  slow connection'
}

// Runs twice a second and after every message. It compares the video with the room and corrects it.
function followRoom(){
 const r=room,s=r?.state;
 if(!s){if(r?.lost&&Date.now()-r.lost>roomPatience&&roomCard!=='lost')showCard('lost');return}
 if(r.lost&&Date.now()-r.lost>roomPatience&&Date.now()>r.patience&&roomCard!=='lost')showCard('lost');
 else if(!r.lost&&roomCard==='lost')hideCard();
 if(locked)return;
 if(r.opened!==s.cut){
  r.opened=s.cut;r.sent=false;r.finished=false;
  if(r.local!==s.title.key)return openShared()
 }
 const v=movie;
 if(!v||r.finished||currentEpisode!==s.title.key||r.lost){
  if(v&&r.lost&&!r.finished){if(!v.paused)v.pause();showRoomWait(roomWaitText())}
  else showRoomWait('');
  return
 }
 const target=roomPosition(),me=roomMe(),left=(v.duration||0)-v.currentTime;
 const enough=v.readyState>=3||v.readyState>=2&&left<1;
 // Start again only with a few seconds in hand, or a slow connection stops everyone repeatedly.
 const ready=enough&&!v.seeking&&(r.sent||bufferedSeconds(v)>=Math.min(3,Math.max(0,left-.5)));
 r.empty=enough?0:(r.empty||0)+1;
 if(ready&&!me?.ready){r.sent=true;clearTimeout(waitTimer);sendRoom({type:'ready',ready:true,cut:s.cut,at:v.currentTime})}
 else if(!ready&&me?.ready&&r.empty>=2){r.sent=false;sendRoom({type:'ready',ready:false,cut:s.cut,at:v.currentTime})}
 if(!seeking&&Number.isFinite(v.duration)){
  const drift=v.currentTime-target,goal=Math.min(target,Math.max(0,v.duration-.25));
  if(me?.behind&&!ready){if(Math.abs(drift)>8&&!v.seeking)v.currentTime=Math.min(goal+4,v.duration-.25)}
  else if(!v.seeking&&Math.abs(v.currentTime-goal)>(s.running?3:1)){v.currentTime=goal;v.playbackRate=1}
  else if(s.running&&Math.abs(drift)>1)v.playbackRate=drift>0?.95:1.05;
  else if(!s.running||Math.abs(drift)<.3)v.playbackRate=1;
  if(s.running&&v.paused&&!v.ended&&!document.hidden&&enough&&!r.starting){
   r.starting=true;
   v.play().catch(e=>{if(room===r&&e.name==='NotAllowedError'){r.tap=true;$('#wait').textContent='Press OK to play';$('#wait').hidden=false}}).finally(()=>{r.starting=false})
  }else if(!s.running&&!v.paused)v.pause()
 }
 showRoomWait(roomWaitText());
 const slow=s.playing&&s.members.length===2&&roomOthers()[0];
 const late=slow&&slow.held&&slow.online&&roomNow(r)-slow.since>roomPatience&&Date.now()>r.patience;
 if(late&&!roomCard&&me?.ready)showCard('slow');
 else if(roomCard==='slow'&&!slow?.held)hideCard()
}
function showRoomWait(text){
 const el=$('#wait');
 if(!el||!room)return;
 if(text){if(el.textContent!==text)el.textContent=text;el.hidden=false;room.waiting=true}
 else if(room.waiting){room.waiting=false;el.hidden=true}
}

// Opening the same title
const sharedKey=id=>room?.state?.title.id===id?room.state.title.key:'';
function openShared(){
 const t=room.state.title;
 // This came from another person's app. Open title pages only.
 if(!/^\d{1,12}$/.test(t.id)||!/^\d{1,12}$/.test(t.key)||!['film','series'].includes(t.kind)||!t.path.startsWith('/post/'+t.kind+'/'+t.id+'/')||/[\s?#\\<>"']|\.\./.test(t.path))return leaveRoom();
 if(!films[t.id])films[t.id]={id:t.id,kind:t.kind,name:t.name,year:t.year,path:t.path,remote:true,category:t.kind==='series'?'Series':'Movie'};
 clearNext();cancelPlayback();resumeId=resumeShow='';browseSaved=false;fromStart=false;startOffset=0;
 detailId=t.id;pauseFeeds();
 if(seriesView?.id===t.id){const at=findShared(seriesView,t.key);if(at)return playShared(at)}
 return connectFilm(t.id)
}
function findShared(view,key){
 for(const [si,s] of view.seasons.entries())for(const [ei,e] of s.episodes.entries()){
  const version=e.versions.findIndex(v=>v.key===key);
  if(version>=0)return {si,ei,version}
 }
 return null
}
function playShared(at){
 seriesView.index=at.si;
 const s=seriesView.seasons[at.si];s.episodes[at.ei].selected=at.version;
 loadTitles(seriesView,s);return playEpisode(at.ei)
}
const versionMissing=()=>problem('Your account does not offer the version your friend is watching.');
// Called as any title starts. It opens a new room, or moves the current room to this title.
function shareTitle(id,key){
 const f=films[id],title={id,kind:f.kind,key,path:f.path,name:f.name,year:String(f.year||'')};
 const kept=fromStart?null:bookmark(id,key),at=startOffset||(resumable(kept)?kept.at:0);
 if(hosting){const start=hosting===id;hosting='';if(start)return hostRoom(title,at)}
 if(!room)return;
 room.local=key;
 const now=room.state?.title;
 if(now&&(now.id!==id||now.key!==key))sendRoom({type:'title',title,at})
}
async function hostRoom(title,at){
 if(room)leaveRoom();
 const mine=room={state:null,local:title.key,pending:true};
 try{
  const reply=await fetch(roomServer+'/rooms',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({title,at})});
  const {code}=await reply.json();
  if(room!==mine)return;
  if(!/^[2-9A-HJKMNP-Z]{6}$/.test(code||''))throw 0;
  room=null;enterRoom(code);room.local=mine.local;room.host=true
 }catch(_){
  if(room!==mine)return;
  room=null;notify('Could not start a room. Check the connection and try again.');
  if(movie)movie.play().catch(()=>{})
 }
}
const roomStart=(id,key)=>room?.state&&room.state.title.id===id&&room.state.title.key===key?roomPosition():null;

// The viewer's own play, pause and skip
function roomToggle(k){
 const s=room.state;
 if(!s)return;
 if(roomAlone())return showCard(s.met?'left':'invite');
 if(room.lost)return;
 if(room.tap&&movie.paused&&s.running){room.tap=false;$('#wait').hidden=true;movie.play().catch(()=>{});return}
 if(k===415||k!==19&&!s.playing){if(!s.playing)sendRoom({type:'play'});return}
 if(!s.playing)return;
 const at=movie.currentTime;
 movie.pause();s.playing=s.running=false;s.at=at;
 sendRoom({type:'pause',at});followRoom()
}
function roomSeek(at){
 const s=room?.state;
 if(!s||currentEpisode!==s.title.key)return;
 s.at=at;s.now=roomNow(room);
 sendRoom({type:'seek',at,cut:s.cut})
}
// Returns true when others are watching too, so the end must not look like someone leaving.
function roomFinished(more){
 if(!room?.state)return;
 if(more)room.finished=true;else endRoom(true)
}
document.addEventListener('visibilitychange',()=>{
 const s=room?.state;
 if(document.hidden&&s?.playing&&movie){s.playing=s.running=false;s.at=movie.currentTime;sendRoom({type:'pause',at:s.at})}
});
window.addEventListener('pagehide',()=>{if(room)leaveRoom()});

// Cards sit above everything, because a normal dialog would replace the running video.
const layer=document.querySelector('#together');
const spaced=code=>code.slice(0,3)+' '+code.slice(3);
function cardParts(){
 const gone=safe(room?.gone||'Your friend'),slow=safe(roomOthers()[0]?.name||'Your friend');
 if(roomCard==='join')return ['Join a friend','<p>Enter the 6-character code from their screen.</p><div class="roomCode typed">'+Array.from({length:6},(_,i)=>'<i class="'+(i===typedCode.length?'next':'')+'">'+(typedCode[i]||'')+'</i>').join('')+'</div>',
  [...[...roomLetters].map(c=>['type:'+c,c]),['delete',ico('erase')]]];
 if(roomCard==='left')return [gone+' left','<p>Paused at '+stamp(room.state.at)+'</p>',[['wait','Wait for '+gone],['alone','Continue alone']]];
 if(roomCard==='slow')return ['Still waiting for '+slow,'<p>Their video is still loading.</p>',[['wait','Keep waiting'],['alone','Continue alone']]];
 if(roomCard==='lost')return ['Connection lost','<p>Film Night is still trying to reach the room.</p>',[['wait','Keep trying'],['alone','Continue alone']]];
 const link=roomServer+'/'+room.code,people=room.state.members.map(m=>'<span dir="auto">'+safe(m.name)+(m.id===room.you?' (you)':'')+'</span>').join('');
 return ['Watch together','<div class="inviteBody">'+qrPicture(link)+'<div><p>On a phone or computer, scan this or open</p><b class="roomLink">'+safe(link.replace(/^https?:\/\//,''))+'</b><p>On a TV, open the menu, choose Join a friend and enter</p><div class="roomCode">'+spaced(room.code)+'</div><div class="people">'+people+'</div></div></div>',
  [['close',roomAlone()?'Wait here':'Close'],[roomAlone()?'alone':'leave',roomAlone()?'Cancel room':'Leave room']]]
}
function drawCard(){
 if(roomCard!=='join'&&!room?.state&&roomCard!=='lost')return hideCard();
 const [heading,body,buttons]=cardParts();
 cardIndex=Math.min(cardIndex,buttons.length-1);
 layer.innerHTML='<section class="roomPanel '+roomCard+'" role="dialog" aria-label="'+heading+'"><h2 dir="auto">'+heading+'</h2>'+body+'<div class="roomButtons">'+
  buttons.map(([act,text],i)=>button('room:'+act,text,i===cardIndex?'focused':'',act==='delete'?'Delete':'')).join('')+'</div></section>';
 layer.hidden=false
}
function showCard(kind){
 if(roomCard===kind)return drawCard();
 if(menuOpen)closeOptions();
 roomCard=kind;cardIndex=0;drawCard()
}
function hideCard(){roomCard='';layer.hidden=true;layer.innerHTML='';if(movie)hud()}
function typeCode(c){
 if(typedCode.length>5||!roomLetters.includes(c))return;
 typedCode+=c;drawCard();
 if(typedCode.length===6)joinCode(typedCode)
}
function joinCode(code){
 code=String(code).toUpperCase();
 if(!roomsOn()||!/^[2-9A-HJKMNP-Z]{6}$/.test(code)||room?.code===code)return;
 notify('Joining…');
 enterRoom(code,lastRoom?.code===code?lastRoom.token:'')
}
// Back never ends the room. It only closes the card.
function roomKey(k,e){
 const buttons=layer.querySelectorAll('button'),cols=roomCard==='join'?8:buttons.length;
 if([27,10009,413].includes(k)||k===8&&roomCard!=='join')return roomAction(roomCard==='join'||roomCard==='invite'?'close':'wait');
 if(roomCard==='join'){
  if(k===8)return roomAction('delete');
  const c=e.key?.length===1&&!e.metaKey&&!e.ctrlKey?e.key.toUpperCase():'';
  if(c&&roomLetters.includes(c))return typeCode(c)
 }
 const step={37:-1,39:1,38:-cols,40:cols}[k];
 if(step){
  const next=cardIndex+step;
  if(next>=0&&next<buttons.length&&(Math.abs(step)>1||Math.floor(next/cols)===Math.floor(cardIndex/cols)))cardIndex=next;
  buttons.forEach((b,i)=>b.classList.toggle('focused',i===cardIndex));return
 }
 if([13,32,415,10252].includes(k)&&!e.repeat)buttons[cardIndex]?.click()
}
function roomAction(cmd,value){
 if(!roomsOn())return;
 if(cmd==='start'){
  const id=detailId;
  if(films[id].kind==='series')notify('Choose an episode to watch together');
  action('play:'+id);hosting=id;return
 }
 if(cmd==='return')return lastRoom&&joinCode(lastRoom.code);
 if(cmd==='join'){typedCode='';return showCard('join')}
 if(cmd==='type')return typeCode(value);
 if(cmd==='delete'){typedCode=typedCode.slice(0,-1);return drawCard()}
 if(cmd==='wait'){if(room)room.patience=Date.now()+60000;return hideCard()}
 if(cmd==='alone'){hideCard();return endRoom()}
 if(cmd==='leave'){
  const playing=room?.state?.playing;hideCard();leaveRoom();
  if(playing&&movie)movie.play().catch(()=>{});return
 }
 if(cmd==='close')return hideCard()
}
layer.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 e.stopPropagation();const [,cmd,value]=b.dataset.act.split(':');roomAction(cmd,value)
});
// In the player: invite someone into what is already playing, or show the code again.
function openTogether(){
 setBar('');
 if(room)return room.state&&showCard(roomAlone()&&room.state.met?'left':'invite');
 if(!currentFilm)return;
 const f=films[currentFilm],at=movie.currentTime;
 movie.pause();
 hostRoom({id:currentFilm,kind:f.kind,key:currentEpisode,path:f.path,name:f.name,year:String(f.year||'')},at)
}
function roomButton(id){
 if(!roomsOn())return '';
 if(lastRoom?.id===id){checkRoom();return button('room:return',ico('together')+'Return to room')}
 // A series can already have a long Resume button in this row.
 return button('room:start',ico('together')+(films[id].kind==='series'?'Together':'Watch together'))
}
async function checkRoom(){
 const r=lastRoom;
 try{
  const {open}=await (await fetch(roomServer+'/rooms/'+r.code,{credentials:'omit'})).json();
  if(open!==false||lastRoom!==r)return
 }catch(_){return}
 lastRoom=null;
 const b=$('[data-act="room:return"]');
 if(b){const held=b===document.activeElement;b.outerHTML=roomButton(r.id);if(held)position()}
}
