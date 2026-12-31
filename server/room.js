// The rules of a room. No network or storage here, so the tests can set the clock.
export const LIMIT=6,GRACE=20000,EXPIRY=3*3600*1000;
export const ALPHABET='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const validCode=code=>typeof code==='string'&&/^[2-9A-HJKMNP-Z]{6}$/.test(code);
const seconds=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<200000?n:null;
export function cleanName(name){
 const text=String(name??'').replace(/[\p{Cc}\p{Cf}<>]/gu,'').replace(/\s+/g,' ').trim();
 return [...text].slice(0,24).join('')||'Friend'
}
// The app opens this page path with the viewer's own session, so accept only the site's title pages.
export function cleanTitle(t){
 if(!t||typeof t!=='object')return null;
 const {id,kind,key,path,name,year}=t;
 if(!/^\d{1,12}$/.test(id)||!/^\d{1,12}$/.test(key)||!['film','series'].includes(kind))return null;
 if(typeof path!=='string'||path.length>300||!path.startsWith('/post/'+kind+'/'+id+'/')||/[\s?#\\<>"']|\.\./.test(path))return null;
 if(typeof name!=='string'||!name.trim())return null;
 return {id:String(id),kind,key:String(key),path,name:name.replace(/[\p{Cc}<>]/gu,'').slice(0,160),year:/^\d{4}$/.test(year)?String(year):''}
}
const fresh=now=>({ready:false,started:false,behind:false,since:now});

export class Room{
 constructor(data){this.data=data}
 static create(code,title,at,now){
  return new Room({code,title:cleanTitle(title),cut:1,at:seconds(at)??0,stamp:now,moving:false,playing:true,met:false,next:1,members:[],emptyAt:now})
 }
 get active(){return this.data.members.filter(m=>!m.left)}
 find(id){return this.data.members.find(m=>m.id===id)}
 // Everyone the others are waiting for. If nobody is keeping up, wait for all of them.
 holding(){
  const people=this.active,slow=people.filter(m=>!m.ready||!m.online);
  const waited=slow.filter(m=>!m.behind);
  return waited.length||slow.length<people.length?waited:slow
 }
 running(){return this.data.playing&&this.active.length>1&&!this.holding().length}
 position(now){const d=this.data;return d.at+(d.moving?Math.max(0,now-d.stamp)/1000:0)}
 settle(now){const d=this.data;d.at=this.position(now);d.stamp=now;d.moving=this.running();d.emptyAt=d.members.some(m=>m.online)?0:d.emptyAt||now}
 // Hold the position reached so far before a change alters who is ready.
 change(now,edit){const d=this.data;d.at=this.position(now);d.stamp=now;d.moving=false;edit();this.settle(now)}
 near(at,now){const here=this.position(now),said=seconds(at);return said!==null&&Math.abs(said-here)<5?said:here}

 join(token,name,now){
  let m=token&&this.data.members.find(v=>v.token===token);
  const back=!!m;
  if((!m||m.left)&&this.active.length>=LIMIT)return {error:'full'};
  this.change(now,()=>{
   if(!m){
    // Forget people who left, so a long evening cannot fill the room.
    this.data.members=this.data.members.filter(v=>!v.left);
    m={id:this.data.next++,token};this.data.members.push(m)
   }
   Object.assign(m,{name:cleanName(name),online:true,left:false},fresh(now));
   if(this.active.length>1)this.data.met=true
  });
  return {member:m,event:{type:back?'returned':'joined',by:m.id,name:m.name}}
 }
 act(id,msg,now){
  const m=this.find(id),d=this.data;
  if(!m||m.left||!msg||typeof msg!=='object')return null;
  const event=(type,more)=>({type,by:id,name:m.name,...more});
  if(msg.type==='ready'){
   if(msg.cut!==d.cut||m.ready===!!msg.ready)return null;
   const at=this.near(msg.at,now),was=this.position(now);
   this.change(now,()=>{
    m.ready=!!msg.ready;m.since=now;
    if(m.ready){m.started=true;m.behind=false}
    // Go back to the moment where the slow viewer stopped.
    else if(at<was&&!m.behind)d.at=at
   });
   return event('state')
  }
  if(msg.type==='play'){this.change(now,()=>{d.playing=true});return event('play')}
  if(msg.type==='pause'){const at=this.near(msg.at,now);this.change(now,()=>{d.playing=false;d.at=at});return event('pause')}
  if(msg.type==='seek'){
   const at=seconds(msg.at);
   if(at===null||msg.cut!==d.cut)return null;
   this.change(now,()=>{d.at=at});return event('seek',{at})
  }
  if(msg.type==='title'){
   const title=cleanTitle(msg.title);
   if(!title)return null;
   if(title.id===d.title.id&&title.key===d.title.key)return null;
   this.change(now,()=>{d.title=title;d.cut++;d.at=seconds(msg.at)??0;d.playing=true;for(const v of d.members)Object.assign(v,fresh(now))});
   return event('title')
  }
  if(msg.type==='leave'){this.leave(m,now);return event('left')}
  return null
 }
 leave(m,now){this.change(now,()=>{m.left=true;m.online=false;m.ready=false;m.since=now})}
 drop(id,now){
  const m=this.find(id);
  if(!m||m.left||!m.online)return null;
  this.change(now,()=>{m.online=false;m.ready=false;m.behind=false;m.since=now});
  return {type:'dropped',by:id,name:m.name}
 }
 // Called when a deadline passes. Two people are asked what to do, a group moves on.
 expire(now){
  const events=[];
  for(const m of this.active){
   if(now-m.since<GRACE)continue;
   if(!m.online){this.leave(m,now);events.push({type:'left',by:m.id,name:m.name})}
   else if(!m.ready&&!m.behind&&this.active.length>2){this.change(now,()=>{m.behind=true});events.push({type:'behind',by:m.id,name:m.name})}
  }
  return events
 }
 over(now){return !!this.data.emptyAt&&now-this.data.emptyAt>=EXPIRY}
 deadline(){
  const times=this.active.filter(m=>!m.online||!m.ready&&!m.behind&&this.active.length>2).map(m=>m.since+GRACE);
  if(this.data.emptyAt)times.push(this.data.emptyAt+EXPIRY);
  return times.length?Math.min(...times):null
 }
 // Tokens stay on the server. They let a person return as themselves.
 view(now){
  const d=this.data,waited=this.holding();
  return {code:d.code,title:d.title,cut:d.cut,at:this.position(now),now,running:d.moving,playing:d.playing,met:d.met,
   members:this.active.map(m=>({id:m.id,name:m.name,online:m.online,ready:m.ready,started:m.started,behind:m.behind,held:waited.includes(m),since:m.since}))}
 }
}
