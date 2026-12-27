const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(t,initial={}){
 const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
 const w=env.window;t.after(()=>w.close());
 Object.assign(w,{TextEncoder,TextDecoder});
 Object.defineProperty(w,'crypto',{value:require('node:crypto').webcrypto});
 Object.assign(w.HTMLMediaElement.prototype,{play:async()=>{},pause(){},load(){}});
 Object.defineProperty(w.HTMLMediaElement.prototype,'duration',{get(){return 1800}});
 for(const [k,v] of Object.entries({introducedLists:true,...initial}))w.localStorage.setItem('FN2'+k,JSON.stringify(v));
 const js=[...w.document.scripts].map(s=>s.getAttribute('src')).filter(x=>!x.includes('.min.')).map(read).join('\n');
 w.eval(js+'\nwindow.run=code=>eval(code)');
 return w.run
}
const original={at:371,duration:1800,episode:'93'},seed={last:['20922'],progress:{20922:original}};
test('Migration, preview, deliberate seek, one changed record, watched and undo',t=>{
 const run=fixture(t,seed);
 assert.equal(run("read('progress',null)"),null);
 assert.equal(run("read('point/20922/93').at"),371);
 run("startVideo('test.mp4','Test','20922','94');movie.currentTime=2;remember();cancelPlayback();restoreWatching()");
 assert.equal(run('progress[20922].episode'),'93');
 run("startVideo('test.mp4','Test','20922','94');movie.userSeek=true;movie.currentTime=4;remember();home()");
 assert.equal(run('rows[0].name'),'Continue watching');
 assert.equal(run('progress[20922].at'),4);
 run("window.writes=[];const put=rawSave;rawSave=(k,v)=>{writes.push(k);return put(k,v)};movie.currentTime=101;remember()");
 assert.equal(run("writes.join()"),'point/20922/94');
 run("cancelPlayback();restoreWatching();closePanel();go('rail');move(38)");
 assert.equal(run('modal'),'moreCard');
 run("action('removeCard:20922')");
 assert.equal(run('last.length'),0);
 assert.equal(run("bookmark('20922','94').at"),101);
 run("action('undoRemove')");
 assert.equal(run('last[0]'),'20922');
 run("markSeen('20922','94');restoreWatching()");
 assert.equal(run("seen('20922','94')"),true);
 assert.equal(run("bookmark('20922','93').at"),371);
 assert.equal(run('last.length'),0);
 run("markSeen('20922','94',false)");
 assert.equal(run("seen('20922','94')"),false);
});
test('Separate profiles, PIN, Guest, sign-out verification and clear history',async t=>{
 const run=fixture(t,seed);
 run("action('setPin')");
 const enter=async digit=>{for(let i=0;i<4;i++)await run("enterDigit('"+digit+"')")};
 await enter(1);await enter(1);
 assert.equal(run('!!profiles[0].pin?.hash'),true);
 run("lockScreen();action('pickView:0')");
 await enter(2);assert.equal(run('locked'),true);
 await enter(1);assert.equal(run('locked'),false);
 run("save('autoplay',true);action('addView');$('.viewerName').value='Second';action('createView')");
 assert.equal(run('last.length'),0);
 assert.equal(run("read('autoplay',false)"),false);
 run("startVideo('test.mp4','Test','20922','95');movie.currentTime=124;cancelPlayback();activateViewer('guest');save('autoplay',true);login()");
 assert.equal(run('modal'),'problem');
 run("startVideo('test.mp4','Test','20922','91');movie.currentTime=90;cancelPlayback()");
 assert.equal(run('last.length'),0);
 assert.equal(run("Object.keys(localStorage).some(k=>k.includes('guest'))"),false);
 run("activateViewer('1')");
 assert.equal(run('progress[20922].at'),124);
 run("clearWatching();restoreWatching()");
 assert.equal(run('last.length'),0);
 run("activateViewer('0');vault.clear=async()=>{};saved=['20922'];logoutPath='/logout/';request=async()=>'<p>still connected</p>'");
 await run('signOut()');
 assert.equal(run("$('#overlay h2').textContent"),'Sign-out unconfirmed');
 assert.equal(run('saved.length'),1);
 await run(`logoutPath='/logout/';request=async()=>'<input name="password">';signOut()`);
 assert.equal(run('saved.length'),0);
 assert.equal(run('locked'),true);
 assert.equal(run('progress[20922].at'),371);
});
test('Up Next honors versions, consecutive numbering, visibility and remote cancellation',async t=>{
 const run=fixture(t);
 run(`window.s=[{number:1,episodes:[{number:1,selected:0,versions:[{label:'Original',key:'91'}]}],index:0},
  {number:2,episodes:[{number:1,versions:[{label:'Dubbed',key:'93'},{label:'Original',key:'92'}]}],index:0}]`);
 assert.equal(run('nextRegular(s,0,0).version'),1);
 for(const mutation of ['z[0].number=0','z[0].siteNumber=0','z[1].number=3','z[1].episodes[0].number=2','z[1].episodes[0].versions.pop()']){
  assert.equal(run('(()=>{let z=JSON.parse(JSON.stringify(s));'+mutation+';return nextRegular(z,0,0)})()'),null)
 }
 run(`detailId='20922';seriesView={id:'20922',index:0,seasons:s};save('autoplay',true);startVideo('test.mp4','Test','20922','91');movie.currentTime=1800;movie.onended()`);
 assert.equal(run('modal'),'upNext');assert(run('nextTimer'));
 run('move(40)');assert.equal(run('nextTimer'),0);
 run("memberPage=async()=>'<video src=\"/sample.mp4\"></video>';loadTitles=()=>{};s[1].episodes[0].versions[1].path='/stream/92/20922/';action('nextPlay')");
 await tick();assert.equal(run('currentEpisode'),'92');
 assert.equal(run("seen('20922','91')"),true);
 run('cancelPlayback()');
});
test('Slow adaptive mode, subtitle timing, paused frames and temporary captions',async t=>{
 const run=fixture(t);
 run(`startVideo('test.mp4','Test','20922','91',[{url:'/test.vtt',name:'English'}]);stream={levels:[{height:360},{height:720},{height:1080}],currentLevel:2,autoLevelEnabled:true,subtitleTrack:-1,destroy(){}};applyQuality(-2)`);
 assert.equal(run('stream.autoLevelCapping'),1);
 assert.equal(run('stream.nextAutoLevel'),1);
 assert.equal(run('applyQuality(-1);stream.autoLevelCapping'),-1);
 assert.equal(run('stream.levels.reverse();slowLevel()'),-1);
 run(`request=async()=> 'WEBVTT\\n\\n00:00:10.000 --> 00:00:12.000\\nLine';save('captions',{replay:true,delay:.5});captionDelay=.5;movie.currentTime=10;replayCaptions(20)`);
 await tick();assert.equal(run('captionFrame'),0);
 assert.equal(run("$('#caption').hidden"),true);
 assert.equal(run("movie.currentTime=11;drawCaptions();$('#caption span').textContent"),'Line');
 assert.equal(run("movie.currentTime=20;movie.ontimeupdate();currentCaption()"),'Off');
 assert.equal(run("read('sub20922',null)"),null);
 await run('setCaptions(0)');run('replayCaptions(30);endReplay()');
 assert.equal(run('currentCaption()'),'English');
 run('cancelPlayback()')
});
test('Long series lists have bounded poster windows and retain deep focus',t=>{
 const run=fixture(t);
 run(`shelves['Popular series']=Array.from({length:1000},(_,i)=>{let id=String(i+80000);films[id]={...films[20922],id};return id});render();go('rail',910,rows.findIndex(r=>r.name==='Popular series'))`);
 assert.equal(run("$$('.rail')[y].querySelectorAll('button.poster').length"),35);
 assert(run('document.activeElement.dataset.act.endsWith(":"+rows[y].ids[910])'));
 run("changePage(2);filter=1;render();go('grid',900)");
 assert.equal(run("$$('.grid .poster').length"),84);
 assert(run('document.activeElement.dataset.act.endsWith(":"+result[900])'));
});
test('Two active catalog pages, foreground priority and cancellation',async t=>{
 const run=fixture(t);
 run(`window.tasks=[];memberPage=(url,_,signal)=>new Promise((resolve,reject)=>{tasks.push({url,resolve});signal.addEventListener('abort',()=>reject(Error('Paused')))});window.done=Promise.allSettled(['a','b','c','d'].map(url=>feedPage(url,url==='d'?rows[y].name:'other')))`);
 await tick();assert.equal(run('tasks.length'),2);
 run('tasks[0].resolve("ok")');await tick();
 assert.equal(run('tasks[2].url'),'d');
 run('pauseFeeds()');await run('done');await tick();
 assert.equal(run('feedTransfers.size+feedQueue.length'),0);
});
test('The episode shortcut opens the saved season and skips only on request',async t=>{
 const run=fixture(t,seed);
 await run(`memberPage=async path=>path.startsWith('/stream/')?'<video src="/sample.mp4"></video>':'var STREAM = {"main":{"1":{"1":{"id":91}},"2":{"1":{"id":93},"2":{"id":94}}}}; /stream/91/20922/ /stream/93/20922/ /stream/94/20922/';action('browseEpisodes:20922')`);
 assert.equal(run('modal'),'episodes');
 assert.equal(run('seriesView.index'),1);
 run("episodeMenu();action('introTime');action('skipIntro')");
 await tick();
 assert.equal(run('movie.onloadedmetadata();movie.currentTime'),75);
 run("cancelPlayback();playEpisode(1)");await tick();
 assert.equal(run('movie.onloadedmetadata();movie.currentTime'),0);
 assert.equal(run("read('skipIntro/20922')"),75);
 run('cancelPlayback()');
});
