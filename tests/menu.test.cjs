const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only'});
let w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};w.requestAnimationFrame=()=>1;w.HTMLElement.prototype.scrollIntoView=()=>{};
const js=['library.js','vault.js','platform.js','adapter.js','core.js','playback.js','options.js','catalog.js','sync.js','titles.js','artwork.js','series.js','feeds.js','people.js','stars.js','actors.js','franchises.js','collection-index.js','collections.js','discovery.js','search-index.js','viewers.js','watching.js','screens.js','qr.js','together.js','launch.js'].map(read).join('\n');
w.eval(js+`
popup('player','<div id="viewMenu"></div><div id="caption"><span></span></div><div id="hud"><span id="elapsed"></span><span id="duration"></span><span id="toggle"></span><div id="buffer"></div><div id="sound"></div></div>');
movie={currentTime:42,duration:3200,paused:false,pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
currentFilm='mock';
stream={levels:[{width:854,height:428},{width:1280,height:640},{width:1920,height:960}],audioTracks:[{name:'One'},{name:'Two'}],currentLevel:0,audioTrack:0,subtitleTracks:[],subtitleTrack:-1};
window.test={movie,stream,setFiles:s=>captionFiles=captionsFromPage(s,site+'/'),mock:data=>{request=async()=>data},cueAt,menuOptions,drawCaptions};
`);
let a=w.test,keys=(...ks)=>ks.forEach(keyCode=>d.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode})));
let files=a.setFiles("tracks:[{kind:'captions',file:'/subtitle/sub.srt?key=test',label:'Farsi'}]");
assert.equal(files.length,1);a.mock('1\n00:00:41,100 --> 00:00:44,010\nسلام\n\n2\n00:01:00,000 --> 00:01:05,100\nTest');
keys(40);assert(!a.movie.paused,'the buttons leave the film playing');keys(13);assert(a.movie.paused);keys(40,13);
setImmediate(()=>{
assert.equal(a.cueAt(42),'سلام');assert.equal(a.cueAt(53),'');assert.equal(d.querySelector('#caption span').textContent,'سلام');
assert(!a.movie.paused);keys(40,39,39,13,40,40,13);assert.equal(a.stream.nextLevel,1);assert.equal(a.movie.currentTime,42);
keys(38,39,13,40,13);assert.equal(a.stream.audioTrack,1);
keys(40,13,38,13);assert.equal(a.cueAt(42),'');keys(40,13,39,10009,10009);assert(!a.movie.paused);
console.log('Passed Farsi SRT parsing, cue display, remote menu, switching 720p, audio, subtitles Off, Back and resume');
w.close();
});
