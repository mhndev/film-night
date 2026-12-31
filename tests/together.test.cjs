// Run: node tests/together.test.cjs
// Two copies of the app share the real room rules through a small stand-in for the server.
const assert=require('node:assert/strict'),fs=require('fs'),{test}=require('node:test'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('app/index.html','utf8');
const js=[...html.matchAll(/<script src="([^"]+)"/g)].filter(m=>!m[1].includes('.min.')).map(m=>fs.readFileSync('app/'+m[1],'utf8')).join('\n;');
const live=js.replace("const roomServer=''","const roomServer='https://rooms.test'");
assert.notEqual(live,js);
const film='5738478',show='20922';
const seriesPage='<script>var STREAM={"main":{"1":{"1":{"id":1},"2":{"id":2},"3":{"id":3}}}};</script>'+[1,2,3].map(n=>'/stream/'+n+'/'+show+'/').join(' ');
const wait=(n=15)=>new Promise(r=>setTimeout(r,n));
async function server(){
 const {Room}=await import('../server/room.js'),hub={rooms:{},made:0};
 hub.open=(title,at)=>{const code='ABC23'+'456789'[hub.made++];hub.rooms[code]={room:Room.create(code,title,at,Date.now()),sockets:new Map()};return code};
 hub.tell=(it,event)=>{for(const [ws,id] of it.sockets)ws.push({type:'room',you:id,room:it.room.view(Date.now()),event})};
 hub.receive=(ws,m)=>{
  const it=hub.rooms[ws.code],now=Date.now();
  if(m.type==='ping')return ws.push({type:'pong',sent:m.sent,now});
  const id=it.sockets.get(ws);
  if(!id){const {member,event,error}=it.room.join(m.token,m.name,now);if(error)return ws.push({type:error});it.sockets.set(ws,member.id);return hub.tell(it,event)}
  if(m.type==='end'){const name=it.room.find(id).name;delete hub.rooms[ws.code];for(const [s] of it.sockets)s.push({type:'ended',by:id,name,finished:m.finished});return}
  const event=it.room.act(id,m,now);if(!event)return;if(m.type==='leave')it.sockets.delete(ws);hub.tell(it,event)
 };
 hub.drop=ws=>{const it=hub.rooms[ws.code],id=it?.sockets.get(ws);if(!id)return;it.sockets.delete(ws);hub.tell(it,it.room.drop(id,Date.now()))};
 return hub
}
function open(t,hub,name,code=live){
 const w=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test'}).window;
 t.after(()=>w.close());
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 const media=w.HTMLMediaElement.prototype,held=new WeakMap(),of=v=>{if(!held.has(v))held.set(v,{paused:true,at:0,rate:1,state:4,duration:6000});return held.get(v)};
 media.load=()=>{};media.pause=function(){of(this).paused=true};media.play=async function(){of(this).paused=false;setTimeout(()=>this.onplaying?.())};
 for(const [key,field] of Object.entries({paused:'paused',currentTime:'at',playbackRate:'rate',readyState:'state',duration:'duration'}))
  Object.defineProperty(media,key,{configurable:true,get(){return of(this)[field]},set(v){of(this)[field]=v}});
 Object.defineProperty(media,'seeking',{get:()=>false});
 Object.defineProperty(media,'buffered',{get(){const s=of(this);return {length:s.state>2?1:0,start:()=>0,end:()=>s.duration}}});
 w.fetch=async(url,o)=>({json:async()=>o?.method==='POST'?{code:hub.open(...(b=>[b.title,b.at])(JSON.parse(o.body)))}:{open:!!hub.rooms[url.split('/').at(-1)]}});
 w.TextEncoder=TextEncoder;
 w.WebSocket=class{
  constructor(url){this.code=url.split('/').at(-1);this.readyState=0;w.sockets=[...(w.sockets||[]),this];setTimeout(()=>{if(!hub.rooms[this.code]){this.push({type:'ended'});return}this.readyState=1;this.onopen?.()})}
  push(m){setTimeout(()=>this.onmessage?.({data:JSON.stringify(m)}))}
  send(text){hub.receive(this,JSON.parse(text))}
  close(){this.readyState=3}
  cut(){this.readyState=3;hub.drop(this);this.onclose?.()}
 };
 w.eval(code+';window.run=code=>eval(code)');
 w.seriesPage=seriesPage;w.person=name;
 w.run("save('introducedLists',true);profiles=[{id:'0',name:person}];loadTitles=async()=>{};memberPage=async path=>path.startsWith('/stream/')?'<video src=\"/e.mp4\"></video>':path.includes('"+show+"')?seriesPage:'/stream/11/"+film+"/?h=1080 /stream/12/"+film+"/?h=720'");
 const d=w.document;
 return {w,run:w.run,d,of:()=>of(w.run('movie')),text:s=>d.querySelector(s)?.textContent||'',
  keys:(...ks)=>ks.forEach(keyCode=>d.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode}))),
  playing:()=>!!w.run('movie')&&!w.run('movie.paused'),press:act=>d.querySelector('#together [data-act="room:'+act+'"]').click()}
}
async function together(t,id=film,names=['Amir','Sara']){
 const hub=await server(),[a,b]=names.map(n=>open(t,hub,n));
 a.run(`details('${id}')`);a.d.querySelector('[data-act="room:start"]').click();await wait();
 if(id===show){a.run("showEpisodes(0);action('episode:0')")}
 await wait(40);
 const code=a.run('room.code');b.run(`joinCode('${code}')`);await wait(60);a.run('followRoom()');b.run('followRoom()');await wait(30);
 return {hub,a,b,code}
}

test('Hidden until a server address is set',async t=>{
 const a=open(t,null,'Amir',js);a.run(`details('${film}')`);
 assert(!a.d.querySelector('[data-act^="room:"]'));a.run("joinCode('ABC234')");assert.equal(a.run('room'),null)
});
test('A code brings a friend to the same film and both start together',async t=>{
 const hub=await server(),a=open(t,hub,'Amir'),b=open(t,hub,'Sara');
 a.run(`save(pointKey('${film}','12'),{at:1450,duration:6000,episode:'12'});progress['${film}']={at:1450,duration:6000,episode:'12'};details('${film}')`);
 a.d.querySelector('[data-act="room:start"]').click();await wait(60);
 assert.equal(a.run('roomCard'),'invite');assert(a.d.querySelector('.qr'));assert.match(a.text('.roomCode'),/^ABC 23/);
 assert(!a.playing(),'the host waits for a friend');
 b.run("action('room:join')");for(const c of a.run('room.code'))b.d.dispatchEvent(new b.w.KeyboardEvent('keydown',{key:c,bubbles:true}));
 await wait(60);a.run('followRoom()');b.run('followRoom()');await wait(30);
 assert.equal(b.run('currentFilm+":"+currentEpisode'),film+':12','the same version, not the friend’s usual one');
 assert(a.playing()&&b.playing());assert(Math.abs(b.of().at-1450)<2,'the friend starts at the host’s position');
 assert.equal(a.run('roomCard'),'');assert.equal(b.run('roomCard'),'')
});
test('Pause, play and skip reach the other screen with a name',async t=>{
 const {a,b}=await together(t);assert(a.playing()&&b.playing());
 b.keys(13);await wait();assert(!a.playing()&&!b.playing());assert.equal(a.text('#toast'),'Paused by Sara');
 a.keys(13);await wait(30);assert(a.playing()&&b.playing());assert.equal(b.text('#toast'),'Resumed by Amir');
 a.keys(39);a.d.dispatchEvent(new a.w.KeyboardEvent('keyup',{bubbles:true,keyCode:39}));await wait(30);
 assert(a.of().at>=10);assert(Math.abs(a.of().at-b.of().at)<1.5);assert.match(b.text('#toast'),/Skipped to .* by Amir/)
});
test('Opening subtitles does not pause the room',async t=>{
 const {a,b}=await together(t);a.run('openOptions(0)');await wait();assert(a.playing()&&b.playing());a.run('closeOptions()');assert(a.playing())
});
test('Small differences change the speed and large ones jump',async t=>{
 const {b}=await together(t);
 b.of().at=b.run('roomPosition()')-2;b.run('followRoom()');assert.equal(b.of().rate,1.05);
 b.of().at=b.run('roomPosition()')+2;b.run('followRoom()');assert.equal(b.of().rate,.95);
 b.of().at=b.run('roomPosition()');b.run('followRoom()');assert.equal(b.of().rate,1);
 b.of().at=900;b.run('followRoom()');assert(b.of().at<5)
});
test('A slow connection pauses both and says why',async t=>{
 const {a,b}=await together(t);
 b.of().state=2;b.run('followRoom();followRoom()');await wait(30);
 assert(!a.playing());assert.equal(a.text('#wait'),'Waiting for Sara  ·  slow connection');assert(!a.d.querySelector('#wait').hidden);
 a.run('room.offset+=21000;followRoom()');assert.equal(a.run('roomCard'),'slow');assert.match(a.text('#together'),/Keep waiting.*Continue alone/s);
 a.press('wait');assert.equal(a.run('roomCard'),'');a.run('followRoom()');assert.equal(a.run('roomCard'),'','it does not ask again at once');
 b.of().state=4;b.run('followRoom()');await wait(30);a.run('followRoom()');assert(a.playing()&&b.playing());assert(a.d.querySelector('#wait').hidden)
});
test('Leaving asks the other person, and Back means wait',async t=>{
 const {a,b,code}=await together(t);
 b.keys(10009);await wait(30);assert.equal(b.run('modal'),'detail');assert.match(b.text('[data-act="room:return"]'),/Return to room/);
 assert(!a.playing());assert.equal(a.run('roomCard'),'left');assert.match(a.text('#together'),/Sara left.*Paused at .*Wait for Sara.*Continue alone/s);
 a.keys(10009);assert.equal(a.run('roomCard'),'');assert.equal(a.run('modal'),'player');assert.equal(a.text('#wait'),'Waiting for Sara');
 a.keys(13);assert.equal(a.run('roomCard'),'left','OK shows the choice again');
 b.d.querySelector('[data-act="room:return"]').click();await wait(80);b.run('followRoom()');await wait(30);
 assert.equal(b.run('room.code'),code);assert.equal(a.run('roomCard'),'');assert(a.playing()&&b.playing())
});
test('Continue alone ends the room and the code',async t=>{
 const {hub,a,b,code}=await together(t);
 b.keys(10009);await wait(30);a.press('alone');await wait(30);
 assert.equal(a.run('room'),null);assert(a.playing());assert(!hub.rooms[code]);
 b.run(`details('${film}')`);await wait(30);assert(b.d.querySelector('[data-act="room:start"]'),'the return button goes away');
 b.run(`joinCode('${code}')`);await wait(40);assert.equal(b.text('#toast'),'No open room has this code');assert.equal(b.run('room'),null)
});
test('A dropped connection pauses, then the same person comes back',async t=>{
 const {a,b}=await together(t);
 b.w.sockets.at(-1).cut();await wait(30);b.run('followRoom()');
 assert(!a.playing()&&!b.playing());assert.equal(a.text('#wait'),'Sara lost connection. Waiting…');assert.match(b.text('#wait'),/Reconnecting/);
 await wait(560);b.run('followRoom()');await wait(40);assert(a.playing()&&b.playing());assert.equal(a.run('room.state.members.length'),2)
});
test('Choosing another episode opens it on both screens',async t=>{
 const {a,b}=await together(t,show);
 assert.equal(b.run('currentEpisode'),'1');assert(a.playing()&&b.playing());
 b.run('playUpcoming()');await wait(60);a.run('followRoom()');b.run('followRoom()');await wait(40);
 assert.equal(a.run('currentEpisode'),'2');assert.equal(b.run('currentEpisode'),'2');assert(a.playing()&&b.playing());
 assert.equal(a.text('#toast'),'Changed by Sara');assert.equal(a.run('room.state.cut'),2)
});
test('The end of a film closes the room without an alert',async t=>{
 const {hub,a,b}=await together(t);a.run('movie.onended()');await wait(30);
 assert.equal(b.run('room'),null);assert.equal(b.run('roomCard'),'');assert(b.playing(),'the last seconds still play');assert.equal(Object.keys(hub.rooms).length,0)
});
test('The end of an episode lets either person start the next one',async t=>{
 const {a,b}=await together(t,show);a.run('movie.onended()');await wait(30);assert(b.playing());b.run('movie.onended()');
 assert.equal(a.run('modal'),'upNext');a.run("watchAction('nextPlay')");await wait(60);a.run('followRoom()');b.run('followRoom()');await wait(40);
 assert.equal(b.run('currentEpisode'),'2');assert(a.playing()&&b.playing())
});
test('A title from a friend cannot open other pages',async t=>{
 const {b}=await together(t);
 b.run("room.state.title={id:'9',kind:'film',key:'7',path:'/logout',name:'x'};room.state.cut=9;window.asked=[];memberPage=async p=>{asked.push(p);return ''};followRoom()");
 assert.deepEqual([...b.w.asked],[]);assert.equal(b.run('room'),null)
});
test('An invitation link opens the room, also before the app is ready',t=>{
 const w=new JSDOM('',{runScripts:'outside-only'}).window;t.after(()=>w.close());
 w.eval(fs.readFileSync('app/platform.js','utf8')+";window.got=[];let say;const p=createTVPlatform({connect(r){say=r;return {}}});say('{\"join\":\"ABC234\"}');p.onLink(c=>got.push(c));say('{\"join\":\"XYZ789\"}')");
 assert.deepEqual([...w.got],['ABC234','XYZ789'])
});
test('A group carries on without the slow person, who catches up',async t=>{
 const {hub,a,b,code}=await together(t),c=open(t,hub,'Reza');
 c.run(`joinCode('${code}')`);await wait(60);for(const v of [a,b,c])v.run('followRoom()');await wait(30);
 assert(a.playing()&&b.playing()&&c.playing());
 c.of().state=2;c.run('followRoom();followRoom()');await wait(30);assert(!a.playing());
 const it=hub.rooms[code],later=Date.now()+20001;for(const e of it.room.expire(later))hub.tell(it,e);
 await wait(30);assert(a.playing()&&b.playing());assert(!c.playing());assert.equal(a.text('#toast'),'Reza will catch up');assert.equal(a.run('roomCard'),'');
 c.of().state=4;c.run('followRoom()');await wait(30);c.run('followRoom()');assert(c.playing());
 c.keys(10009);await wait(30);assert(a.playing()&&b.playing());assert.equal(a.text('#toast'),'Reza left');assert.equal(a.run('roomCard'),'')
});
