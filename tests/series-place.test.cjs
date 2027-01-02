// Run: node tests/series-place.test.cjs
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync('app/'+f,'utf8'),tick=()=>new Promise(resolve=>setTimeout(resolve,5)),show='20922';
// Two seasons of three episodes. Original streams are 11-13 and 21-23, dubbed 111-113 and 121-122.
const list=(from,n)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{id:from+i+1}]));
const streams={main:{1:list(10,3),2:list(20,3)},dub:{1:list(110,3),2:list(120,2)}};
const keys=Object.values(streams).flatMap(c=>Object.values(c).flatMap(s=>Object.values(s).map(e=>e.id)));
const page='var STREAM = '+JSON.stringify(streams)+'; '+keys.map(k=>'/stream/'+k+'/'+show+'/').join(' ');
function open(t,stored={}){
 const w=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true}).window;t.after(()=>w.close());
 Object.assign(w,{TextEncoder,TextDecoder});
 Object.assign(w.HTMLMediaElement.prototype,{play:async()=>{},pause(){},load(){}});
 Object.defineProperty(w.HTMLMediaElement.prototype,'duration',{get(){return 1800}});
 for(const [k,v] of Object.entries({introducedLists:true,...stored}))w.localStorage.setItem('FN2'+k,JSON.stringify(v));
 w.eval([...w.document.scripts].map(s=>s.getAttribute('src')).filter(x=>!x.includes('.min.')).map(read).join('\n')+'\nwindow.run=code=>eval(code)');
 w.siteHtml=page;w.run("loadTitles=async()=>{};memberPage=async path=>path.startsWith('/stream/')?'<video src=\"/e.mp4\"></video>':siteHtml");
 const run=w.run;
 return {run,
  place:()=>run(`(()=>{const m=seriesModel(siteHtml,'${show}',findViewers(siteHtml,'${show}')),s=m.seasons[m.index],e=s.episodes[s.index];return 'S'+s.number+' E'+e.number+' '+e.versions[e.selected].label})()`),
  async play(season,episode,version=0){run(`action('play:${show}')`);await tick();run(`showEpisodes(${season-1});seriesView.seasons[${season-1}].episodes[${episode-1}].selected=${version};action('episode:${episode-1}')`);await tick()},
  async finish(){run('movie.currentTime=900;movie.ontimeupdate();movie.currentTime=1800;movie.onended()');await tick()}}
}
test('A finished episode leaves the series on Home at the next one, also after a restart',async t=>{
 const a=open(t);await a.play(1,2);await a.finish();
 assert.equal(a.run('modal'),'upNext');a.run("action('stopNext')");
 assert(a.run(`seen('${show}','12')`));
 a.run('restoreWatching();home()');
 assert.equal(a.run('rows[0].name'),'Continue watching');assert.equal(a.run('last[0]'),show);
 assert.equal(a.run(`resumeLabel(progress['${show}'])`),'S1 E3');assert.match(a.place(),/^S1 E3/);
 a.run(`action('resume:${show}')`);await tick();assert.equal(a.run('modal'),'player');
 a.run('movie.onloadedmetadata()');assert.equal(a.run('movie.currentTime'),0);
 // A short look at it changes nothing. Watching on saves the time as before.
 a.run('movie.currentTime=3;cancelPlayback()');assert.equal(a.run(`progress['${show}'].at`),0);
 await a.play(1,3);a.run('movie.currentTime=300;cancelPlayback()');assert.equal(a.run(`resumeLabel(progress['${show}'])`),'S1 E3  ·  05:00')
});
test('The place moves into the next season, keeps the version and keeps a saved time',async t=>{
 const a=open(t,{['point/'+show+'/121']:{at:420,duration:1800,episode:'121',season:2,number:1}});
 await a.play(1,3,1);assert.equal(a.run('currentEpisode'),'113');await a.finish();
 assert.equal(a.run(`progress['${show}'].episode`),'121');assert.equal(a.run(`progress['${show}'].at`),420);assert.match(a.place(),/^S2 E1 Dubbed/)
});
test('Marking the current episode watched in the list moves on and never fills the row by itself',async t=>{
 const a=open(t);await a.play(1,1);a.run("movie.currentTime=200;cancelPlayback();last=[];showEpisodes(0);action('markEpisode')");
 assert.equal(a.run(`progress['${show}'].number`),2);assert.equal(a.run('last.length'),0)
});
test('Without a next episode the card leaves and the series opens where it stopped',async t=>{
 const a=open(t);await a.play(2,3);await a.finish();
 assert.equal(a.run(`progress['${show}']`),undefined);assert.equal(a.run('last.length'),0);assert.match(a.place(),/^S2 E3/);
 // The dubbed version stops after season 2, episode 2. Offer the next episode without choosing it.
 const b=open(t);await b.play(2,2,1);assert.equal(b.run('currentEpisode'),'122');await b.finish();
 assert.equal(b.run(`progress['${show}']`),undefined);assert.equal(b.place(),'S2 E3 Original')
});
test('Marks saved by an earlier version are enough to find the place',t=>{
 const a=open(t,{['seen/'+show+'/11']:true,['seen/'+show+'/12']:true});assert.equal(a.place(),'S1 E3 Original');
 const b=open(t);assert.match(b.place(),/^S1 E1/);
 b.run("viewer='guest'");assert.match(b.place(),/^S1 E1/)
});
