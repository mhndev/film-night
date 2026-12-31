// Run: node tests/room.test.cjs
const assert=require('node:assert/strict'),{test}=require('node:test');
const film={id:'5738478',kind:'film',key:'11',path:'/post/film/5738478/the-odyssey/',name:'The Odyssey',year:'2026'};
const rules=import('../server/room.js');
async function room(...names){
 const {Room}=await rules,r=Room.create('ABC234',film,100,0);
 const ids=names.map(n=>r.join('token-'+n,n,0).member.id);
 return {r,ids,ready:(i,now,on=true,at)=>r.act(ids[i],{type:'ready',ready:on,cut:r.data.cut,at},now)}
}
test('Playback starts when everyone is ready and keeps the server clock',async()=>{
 const {r,ready}=await room('Amir','Sara');
 ready(0,1000);assert.equal(r.running(),false);assert.equal(r.position(5000),100);
 ready(1,5000);assert(r.running());assert.equal(r.position(15000),110)
});
test('One person alone waits for a friend',async()=>{
 const {r,ready}=await room('Amir');ready(0,0);
 assert(!r.running());assert.equal(r.view(0).met,false)
});
test('Anyone can pause, play and skip',async()=>{
 const {r,ids,ready}=await room('Amir','Sara');ready(0,0);ready(1,0);
 assert.deepEqual(r.act(ids[1],{type:'pause',at:109.8},10000),{type:'pause',by:ids[1],name:'Sara'});
 assert.equal(r.position(99000),109.8);
 r.act(ids[0],{type:'pause',at:110},10050);assert(Math.abs(r.position(99000)-110)<1,'two pauses at once stay paused');
 r.act(ids[0],{type:'play'},20000);assert.equal(r.position(21000),111);
 r.act(ids[0],{type:'seek',at:500,cut:1},21000);assert.equal(r.position(22000),501);
 assert.equal(r.act(ids[0],{type:'seek',at:1,cut:9},22000),null);
 assert.equal(r.act(ids[0],{type:'seek',at:NaN,cut:1},22000),null)
});
test('A slow connection pauses everyone at that moment',async()=>{
 const {r,ready}=await room('Amir','Sara');ready(0,0);ready(1,0);
 ready(1,10000,false,109);assert(!r.running());assert.equal(r.position(15000),109);
 assert.equal(r.view(15000).members.find(m=>m.held).name,'Sara');
 assert.deepEqual(r.expire(40000),[],'two people decide themselves');
 ready(1,41000);assert(r.running());assert.equal(r.position(42000),110)
});
test('A group moves on after 20 seconds',async()=>{
 const {r,ready}=await room('A','B','C');[0,1,2].forEach(i=>ready(i,0));
 ready(2,10000,false,110);assert.equal(r.deadline(),30000);
 assert.equal(r.expire(29000).length,0);assert.equal(r.expire(30000)[0].type,'behind');
 assert(r.running());assert.equal(r.position(31000),111);
 ready(2,40000);assert(r.running());assert.equal(r.position(40000),120,'the slow person catches up, nobody else moves')
});
test('Leaving pauses the last person and the same person can return',async()=>{
 const {r,ids,ready}=await room('Amir','Sara');ready(0,0);ready(1,0);
 assert.equal(r.act(ids[1],{type:'leave'},10000).type,'left');
 assert(!r.running());assert.equal(r.position(900000),110);assert.equal(r.view(0).members.length,1);assert(r.view(0).met);
 const again=r.join('token-Sara','Sara',900000);assert.equal(again.event.type,'returned');assert.equal(again.member.id,ids[1]);
 assert(!r.running());ready(1,905000);assert(r.running());assert.equal(r.position(906000),111)
});
test('Leaving a group keeps the video playing',async()=>{
 const {r,ids,ready}=await room('A','B','C');[0,1,2].forEach(i=>ready(i,0));
 r.act(ids[2],{type:'leave'},5000);assert(r.running());assert.equal(r.position(6000),106)
});
test('A lost connection has 20 seconds to come back',async()=>{
 const {r,ids,ready}=await room('Amir','Sara');ready(0,0);ready(1,0);
 r.drop(ids[1],10000);assert(!r.running());assert.equal(r.view(10000).members.length,2);
 r.join('token-Sara','Sara',15000);ready(1,16000);assert(r.running());
 r.drop(ids[1],20000);assert.equal(r.expire(40000)[0].type,'left');assert.equal(r.view(40000).members.length,1)
});
test('Changing the episode waits for everyone again',async()=>{
 const {r,ids,ready}=await room('Amir','Sara');ready(0,0);ready(1,0);
 r.act(ids[0],{type:'title',title:{...film,key:'12'},at:0},10000);
 assert.equal(r.data.cut,2);assert(!r.running());assert.equal(r.position(20000),0);
 assert.equal(r.act(ids[1],{type:'ready',ready:true,cut:1},11000),null,'a late reply about the old video is ignored');
 assert.equal(r.act(ids[1],{type:'title',title:{...film,key:'12'},at:0},11000),null,'both apps can offer the same next episode')
});
test('Rooms hold six people and forget those who left',async()=>{
 const {r,ids}=await room('A','B','C','D','E','F');
 assert.equal(r.join('x','G',0).error,'full');r.act(ids[0],{type:'leave'},0);
 assert(r.join('x','G',0).member);assert.equal(r.join('token-A','A',0).error,'full')
});
test('An empty room ends after three hours',async()=>{
 const {r,ids}=await room('Amir');const {EXPIRY}=await rules;
 assert(!r.over(EXPIRY*2));r.act(ids[0],{type:'leave'},1000);
 assert.equal(r.deadline(),1000+EXPIRY);assert(!r.over(EXPIRY));assert(r.over(1000+EXPIRY))
});
test('Titles, names and codes from other people are checked',async()=>{
 const {cleanTitle,cleanName,validCode}=await rules;
 assert(cleanTitle(film));
 for(const bad of [{path:'/logout'},{path:'/post/film/5738478/../../logout'},{path:'/post/film/1/x/'},{path:'https://evil.test/'},{key:'1/../..'},{id:'x'},{kind:'user'},{name:''},{path:'/post/film/5738478/x/?a=1'}])
  assert.equal(cleanTitle({...film,...bad}),null,JSON.stringify(bad));
 assert.equal(cleanTitle(null),null);
 assert.equal(cleanName('  <b>Sara\u202e</b> '),'bSara/b');assert.equal(cleanName(''),'Friend');assert.equal(cleanName('x'.repeat(90)).length,24);
 assert(validCode('ABC234'));for(const c of ['ABC23','ABC10O','abc234','ABC2345',null])assert(!validCode(c))
});
test('Private tokens are not shown to others',async()=>{
 const {r}=await room('Amir','Sara');assert.doesNotMatch(JSON.stringify(r.view(0)),/token/)
});
