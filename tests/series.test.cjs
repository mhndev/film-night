const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={seriesModel,findViewers,action,details,progress,seasonArt,
 get view(){return seriesView},get screen(){return modal},
 get current(){return currentEpisode},mock(fn){memberPage=fn},
 mockPreview(fn,grab){request=fn;grabFrame=grab}
};`);
Object.assign(w.HTMLMediaElement.prototype,{play:async()=>{},pause(){},load(){}});
const a=w.api,id='20922',act=()=>d.activeElement.dataset.act;
const keys=(...keys)=>keys.forEach(keyCode=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode})));
function page(data,ids){
 return 'https://www.imdb.com/title/tt0903747/ var STREAM = '+JSON.stringify(data)+'; '+
 ids.map(k=>[720,1080].map(h=>'/stream/'+k+'/'+id+'/?lang=original&amp;h='+h).join(' ')).join(' ');
}
const model=s=>a.seriesModel(s,id,a.findViewers(s,id));
(async()=>{
 const html=page({dub:{2:{3:{id:5}}},main:{'۱':{'۲':{id:1}},'۲':{1:{id:2},3:{id:3}},10:{1:{id:4}}},subtitle:true},[5,4,3,2,1]);
 assert.equal(model(html).seasons.map(s=>s.name).join(),'Season 1,Season 2,Season 10');
 assert.equal(model(page({main:{0:{1:{id:1}}}},[1])).seasons[0].name,'Season 1');
 assert.equal(model(page({main:{0:{1:{id:1}},1:{1:{id:2}}}},[1,2])).seasons[0].name,'Specials');
 assert.equal(model(page({main:{1:{1:{id:1}}}},[1,2])).seasons[1].name,'Other streams');
 const bad=model('var STREAM={bad:window.oops=true}; /stream/1/20922/ /stream/2/88/');
 assert.equal(bad.seasons[0].episodes.length,1);assert.equal(w.oops,undefined);
 const requested=[],draws=[];
 const realRandom=w.Math.random;
 w.Math.random=()=>.9999;
 assert.equal(model(html).seasons[1].sample.key,'3');
 w.Math.random=()=>0;
 assert.equal(model(html).seasons[1].sample.key,'2');
 w.HTMLCanvasElement.prototype.getContext=()=>({drawImage:src=>draws.push(src)});
 w.api.mockPreview(async(path,body,independent,signal)=>{
  assert(independent&&signal&&!signal.aborted);requested.push(path);
  return '<video src="/preview.mp4"></video>'
 },async(src,job)=>{
  assert.equal(src,'https://lisa.andrei-tarkovsky.net/preview.mp4');
  if(job.season.number===1)throw Error('offline');
  return d.createElement('canvas')
 });
 a.progress[id]={at:42,duration:2800,episode:'5'};
 a.mock(async path=>path.startsWith('/stream/')?'<video src="/episode.mp4"></video>':html);
 a.details(id);await a.action('play:'+id);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(requested.length,3);assert.equal(act(),'season:1');
 assert.deepEqual(requested.map(v=>v.split('/')[2]),['2','1','4']);
 assert(requested.every(v=>v.endsWith('h=720')));
 assert.equal(a.view.seasons[0].frame,undefined);
 assert.equal(d.querySelectorAll('.seasonPoster canvas').length,2);
 assert(draws.includes(a.view.seasons[1].frame));
 assert.equal(a.progress[id].episode,'5');assert.equal(a.progress[id].at,42);
 w.Math.random=realRandom;
 keys(39,39);assert.equal(act(),'season:2');keys(37,13);
 assert.equal(act(),'episode:1');assert.equal(d.querySelectorAll('.episodeRow').length,2);
 assert.match(d.activeElement.textContent,/Episode 03.*Resume 00:42.*Dubbed/);
 keys(37);assert.match(d.activeElement.textContent,/Original/);
 keys(38,40,39);assert.match(d.activeElement.textContent,/Dubbed/);
 const ep=a.view.seasons[1].episodes[1];assert.equal(ep.versions.length,2);assert.equal(ep.versions[0].h,1080);
 keys(13);await new Promise(resolve=>setImmediate(resolve));
 assert.equal(a.current,'5');assert(d.querySelector('#hud h2').textContent.endsWith('S2 · E3'));
 keys(10009);assert.equal(act(),'episode:1');keys(10009);assert.equal(act(),'season:1');
 keys(13);assert.equal(act(),'episode:1');keys(10009,10009);assert.equal(act(),'play:'+id);assert.equal(a.view,null);
 assert.equal(requested.length,3);
 let pending,finish;
 a.mockPreview((path,b,independent,signal)=>new Promise(resolve=>{pending=signal;finish=resolve}),()=>assert.fail('stale preview'));
 a.mock(async()=>page({main:{0:{1:{id:8}}}},[8]));await a.action('play:'+id);
 assert.equal(act(),'season:0');keys(13);assert.equal(act(),'episode:0');
 assert.equal(d.querySelector('.seasonCover img').getAttribute('src'),'art/20922.webp');
 assert(!pending.aborted);keys(13);assert(pending.aborted);
 finish('<video src="/stale.mp4"></video>');
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(a.view.seasons[0].frame,undefined);
 console.log('Passed season grouping, artwork fallback, versions, episode playback, resume and remote Back');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
