'use strict';
const {app,BaseWindow,WebContentsView,Menu,ipcMain,net,protocol,screen,session}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path');
const {ORIGIN,Refused,createSite}=require('./site.js');
const HOME='filmnight://app/index.html',FOLDER=path.join(__dirname,'site');
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',png:'image/png',mp4:'video/mp4',txt:'text/plain; charset=utf-8'};
protocol.registerSchemesAsPrivileged([{scheme:'filmnight',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);

// The screens are drawn for 16:9. A wider display gets black sides, except for playback.
function frame(width,height,watching){
 const fit=watching?width:Math.min(width,Math.round(height*16/9));
 return {x:Math.round((width-fit)/2),y:0,width:fit,height}
}
async function asset(request,site){
 const url=new URL(request.url),name=decodeURIComponent(url.pathname).slice(1);
 const missing=()=>new Response('Not found',{status:404});
 if(url.host!=='app'||request.method!=='GET')return missing();
 try{
  if(name.startsWith('site-img/')){
   const {bytes,type}=await site.poster('/img/'+name.slice(9));
   return new Response(bytes,{headers:{'Content-Type':type,'Cache-Control':'private, max-age=2592000'}})
  }
  if(!/^(art\/)?[a-zA-Z0-9._-]+$/.test(name)||name.includes('..'))return missing();
  const bytes=await fs.readFile(path.join(FOLDER,name));
  const headers={'Content-Type':TYPES[name.split('.').pop()]||'application/octet-stream','Content-Length':String(bytes.length),'Accept-Ranges':'bytes'};
  const range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range')||'');
  if(!range)return new Response(bytes,{headers});
  const first=+range[1],last=Math.min(bytes.length-1,range[2]?+range[2]:Infinity);
  if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}});
  return new Response(bytes.subarray(first,last+1),{status:206,headers:{...headers,'Content-Length':String(last-first+1),'Content-Range':`bytes ${first}-${last}/${bytes.length}`}})
 }catch(_){return missing()}
}
let win,view,watching=false;
function layout(){
 if(!win||win.isDestroyed())return;
 const {width,height}=win.getContentBounds();
 view.setBounds(frame(width,height,watching))
}
function open(){
 win=new BaseWindow({width:1280,height:720,useContentSize:true,minWidth:800,minHeight:450,title:'Film Night',backgroundColor:'#0c0c0f',icon:path.join(__dirname,'icon.png')});
 view=new WebContentsView({webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,autoplayPolicy:'no-user-gesture-required'}});
 view.setBackgroundColor('#0c0c0f');
 win.contentView.addChildView(view);
 const page=view.webContents;
 page.setWindowOpenHandler(()=>({action:'deny'}));
 page.on('will-navigate',event=>event.preventDefault());
 win.on('resize',layout);win.on('focus',()=>page.focus());
 win.on('closed',()=>{page.close();win=null});
 watching=false;layout();page.loadURL(HOME);page.focus()
}
function menu(){
 const full={label:'Toggle Full Screen',accelerator:process.platform==='darwin'?'Ctrl+Command+F':'F11',click:()=>win?.setFullScreen(!win.isFullScreen())};
 Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(process.platform==='darwin'?[{role:'appMenu'}]:[{label:'File',submenu:[{role:'quit'}]}]),
  {role:'editMenu'},
  {label:'View',submenu:[full,{label:'Reload',accelerator:'CmdOrCtrl+R',click:()=>view?.webContents.reload()},{label:'Developer Tools',click:()=>view?.webContents.toggleDevTools()}]},
  {role:'windowMenu'}
 ]))
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
 app.on('activate',()=>{if(!win&&app.isReady())open()});
 app.whenReady().then(async()=>{
  const store=session.defaultSession,site=createSite({net,session:store});
  protocol.handle('filmnight',request=>asset(request,site));
  // These need the session. adapter.js asks for them again through the scheme above.
  // Requests from this process carry no page id and are let through.
  store.webRequest.onBeforeRequest({urls:[ORIGIN+'/img/*']},(details,done)=>done({cancel:!!details.webContentsId}));
  store.setPermissionRequestHandler((_,permission,done)=>done(false));
  store.setPermissionCheckHandler(()=>false);
  ipcMain.handle('film-night',async(event,message)=>{
   if(event.senderFrame!==view?.webContents.mainFrame||event.senderFrame.url!==HOME||!message||typeof message!=='object')return null;
   if(message.exit){app.quit();return null}
   if(typeof message.watching==='boolean'){watching=message.watching;layout();return null}
   const {id}=message;
   if(!Number.isInteger(id))return null;
   try{return {id,returnValue:true,text:await site.page(message.path,message.body)}}
   catch(error){return {id,reason:error instanceof Refused?error.message:'Connection failed'}} // No request data in logs.
  });
  await site.rememberDisplay(screen.getPrimaryDisplay().scaleFactor).catch(()=>{});
  menu();open()
 })
}
