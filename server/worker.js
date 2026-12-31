// Watch together. Passes play, pause and position between friends. It never carries video or sign-ins.
import {DurableObject} from 'cloudflare:workers';
import {Room,ALPHABET,cleanTitle,validCode} from './room.js';

const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET, POST'};
const json=(value,status=200)=>Response.json(value,{status,headers:{...cors,'Cache-Control':'no-store'}});
function newCode(){
 let code='';
 while(code.length<6)for(const byte of crypto.getRandomValues(new Uint8Array(12)))
  if(byte<248&&code.length<6)code+=ALPHABET[byte%31];
 return code
}

export default {
 async fetch(request,env){
  const url=new URL(request.url),[,first='',second='']=url.pathname.split('/');
  if(request.method==='OPTIONS')return new Response(null,{headers:cors});
  const code=first.toUpperCase();
  if(request.method==='GET'&&validCode(code)&&!second)return landing(code);
  if(first!=='rooms')return new Response('Film Night rooms',{status:url.pathname==='/'?200:404});
  // The address is only a counter key here. It is not stored or logged.
  const {success}=await env.TRIES.limit({key:request.headers.get('CF-Connecting-IP')||'local'});
  if(!success)return json({error:'busy'},429);
  if(request.method==='POST'&&!second){
   const text=await request.text();
   if(text.length>4000)return json({error:'invalid'},400);
   let body;try{body=JSON.parse(text)}catch(_){return json({error:'invalid'},400)}
   if(!cleanTitle(body?.title))return json({error:'invalid'},400);
   for(let i=0;i<5;i++){
    const next=newCode();
    if(await env.ROOMS.get(env.ROOMS.idFromName(next)).open(next,body.title,body.at))return json({code:next})
   }
   return json({error:'busy'},503)
  }
  const wanted=second.toUpperCase();
  if(request.method!=='GET'||!validCode(wanted))return json({error:'unknown'},404);
  const room=env.ROOMS.get(env.ROOMS.idFromName(wanted));
  if(request.headers.get('Upgrade')==='websocket')return room.fetch(request);
  return json({open:await room.isOpen()})
 }
};

export class RoomObject extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.recent=new WeakMap();
  ctx.blockConcurrencyWhile(async()=>{const data=await ctx.storage.get('room');this.room=data?new Room(data):null})
 }
 async open(code,title,at){
  if(this.room)return false;
  this.room=Room.create(code,title,at,Date.now());await this.keep();return true
 }
 isOpen(){return !!this.room}
 async keep(){
  await this.ctx.storage.put('room',this.room.data);
  const next=this.room.deadline();
  if(next)await this.ctx.storage.setAlarm(Math.max(next,Date.now()+50));else await this.ctx.storage.deleteAlarm()
 }
 tell(event){
  const room=this.room.view(Date.now());
  for(const ws of this.ctx.getWebSockets()){
   const id=ws.deserializeAttachment()?.id;
   if(id)try{ws.send(JSON.stringify({type:'room',you:id,room,event}))}catch(_){}
  }
 }
 async close(event){
  this.room=null;
  for(const ws of this.ctx.getWebSockets())try{ws.send(JSON.stringify({type:'ended',...event}));ws.close(4004,'ended')}catch(_){}
  await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll()
 }
 async fetch(){
  const {0:client,1:server}=new WebSocketPair();
  if(this.room)this.ctx.acceptWebSocket(server);
  else{server.accept();server.send('{"type":"ended"}');server.close(4004,'ended')}
  return new Response(null,{status:101,webSocket:client})
 }
 // A normal evening needs a few messages a minute.
 flooding(ws){
  const now=Date.now(),times=(this.recent.get(ws)||[]).filter(t=>now-t<5000);
  times.push(now);this.recent.set(ws,times);return times.length>40
 }
 async webSocketMessage(ws,text){
  if(typeof text!=='string'||text.length>4000||this.flooding(ws))return ws.close(4008,'limit');
  let msg;try{msg=JSON.parse(text)}catch(_){return}
  if(!msg||typeof msg!=='object')return;
  const now=Date.now();
  if(msg.type==='ping')return ws.send(JSON.stringify({type:'pong',sent:msg.sent,now}));
  if(!this.room)return ws.close(4004,'ended');
  const id=ws.deserializeAttachment()?.id;
  if(!id){
   if(msg.type!=='hello'||typeof msg.token!=='string'||!/^[\w-]{16,64}$/.test(msg.token))return;
   const {member,event,error}=this.room.join(msg.token,msg.name,now);
   if(error){ws.send(JSON.stringify({type:error}));return ws.close(4003,error)}
   for(const old of this.ctx.getWebSockets())if(old!==ws&&old.deserializeAttachment()?.id===member.id){old.serializeAttachment(null);old.close(4009,'replaced')}
   ws.serializeAttachment({id:member.id});
   await this.keep();return this.tell(event)
  }
  if(msg.type==='end'){
   const m=this.room.find(id);
   return this.close({by:id,name:m?.name,finished:!!msg.finished})
  }
  const event=this.room.act(id,msg,now);
  if(!event)return;
  if(event.type==='left'){ws.serializeAttachment(null);ws.close(1000,'left')}
  await this.keep();this.tell(event)
 }
 async gone(ws){
  const id=ws.deserializeAttachment()?.id;
  if(!id||!this.room)return;
  ws.serializeAttachment(null);
  const event=this.room.drop(id,Date.now());
  if(event){await this.keep();this.tell(event)}
 }
 async webSocketClose(ws){await this.gone(ws)}
 async webSocketError(ws){await this.gone(ws)}
 async alarm(){
  if(!this.room)return;
  const now=Date.now();
  if(this.room.over(now))return this.close({});
  const events=this.room.expire(now);await this.keep();
  for(const event of events)this.tell(event)
 }
}

function landing(code){
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Watch together on Film Night</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0d;color:#fff;font:17px/1.5 system-ui,sans-serif;text-align:center}main{padding:24px}h1{font-size:26px;margin:0 0 8px}p{color:#bfc1cb;margin:0 0 24px}strong{display:block;font-size:40px;letter-spacing:.18em;margin:0 0 24px;padding-left:.18em}a{display:inline-block;padding:14px 28px;border-radius:12px;background:#fff;color:#111;font-weight:650;text-decoration:none}small{display:block;margin-top:24px;color:#bfc1cb}</style><main><h1>Watch together</h1><p>A friend is waiting for you in Film Night.</p><strong>'+code+'</strong><a href="filmnight://join/'+code+'">Open Film Night</a><small>On a TV, open the menu, choose Join a friend and enter this code.</small></main></html>';
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}})
}
