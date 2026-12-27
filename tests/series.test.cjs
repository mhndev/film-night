const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={seriesModel,findViewers,action,details,progress,seasonArt,
 get view(){return seriesView},get screen(){return modal},
 get current(){return currentEpisode},mock(fn){memberPage=fn}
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
 let requests=0;
 w.fetch=async(url,options)=>{
  assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');requests++;
  return {ok:true,json:async()=>url.endsWith('tt0903747')?{id:10,externals:{imdb:'tt0903747'}}:
   [{number:1,image:{medium:'https://invalid.test/a.jpg'}},{number:2,image:{medium:'https://static.tvmaze.com/uploads/images/example/2.jpg'}}]}
 };
 a.progress[id]={at:42,duration:2800,episode:'5'};
 a.mock(async path=>path.startsWith('/stream/')?'<video src="/episode.mp4"></video>':html);
 a.details(id);await a.action('play:'+id);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(requests,2);assert.equal(act(),'season:1');assert.equal(a.view.seasons[0].image,undefined);
 assert(d.querySelectorAll('.seasonPoster')[1].src.endsWith('/2.jpg'));
 const img=d.querySelectorAll('.seasonPoster')[1];img.dispatchEvent(new w.Event('error'));assert(img.src.endsWith('/20922.webp'));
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
 w.fetch=async()=>{throw Error('offline')};
 a.mock(async()=>page({main:{0:{1:{id:8}}}},[8]));await a.action('play:'+id);
 assert.equal(act(),'season:0');keys(13);assert.equal(act(),'episode:0');
 assert.equal(d.querySelector('.seasonCover').getAttribute('src'),'art/20922.webp');
 console.log('Passed season grouping, artwork fallback, versions, episode playback, resume and remote Back');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
