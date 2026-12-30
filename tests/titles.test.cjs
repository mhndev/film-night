const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
request=async()=>''; // No cover network traffic.
window.api={action,details,matchedShow,episodeSuffix,get view(){return seriesView},
 mock(html){memberPage=async path=>path.startsWith('/stream/')?'<video src="/episode.mp4"></video>':html}}
`);
Object.assign(w.HTMLMediaElement.prototype,{play:async()=>{},pause(){},load(){}});
const a=w.api,id='20922',tick=()=>new Promise(resolve=>setImmediate(resolve));
const keys=(...keys)=>keys.forEach(keyCode=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode})));
const pages=(data,markup='')=>'https://www.imdb.com/title/tt0903747/ var STREAM='+JSON.stringify({main:data})+'; '+markup+
 [1,2,3,4,5].map(k=>'/stream/'+k+'/'+id+'/?h=1080').join(' ');
const open=async html=>{a.mock(html);a.details(id);await a.action('play:'+id);await tick()};
const result=json=>({ok:true,json:async()=>json});
(async()=>{
 const requests=[];
 let finish;
 w.fetch=async (url,options)=>{
  requests.push([url,options.credentials,options.referrerPolicy]);
  if(url.includes('lookup/shows'))return result({id:42,externals:{imdb:'tt0903747'}});
  if(url.endsWith('/shows/42/seasons'))return result([{number:1,id:77,name:'Other season name'},{number:2,id:88,name:'Book Two'}]);
  return new Promise(resolve=>finish=resolve)
 };
 const html=pages({1:{name:'First Light',1:{id:1,title:'Pilot'},2:{id:2}},2:{1:{id:3},2:{id:4},4:{id:5}}},
  '<div onclick="go(\'/stream/2/20922/\')"><span>قسمت ۰۲ - بازگشت</span></div><div data-season="2" data-episode="1" data-episode-title="Home &amp; Away"></div>');
 await open(html);
 const seasons=a.view.seasons;
 assert.equal(seasons[0].title,'First Light');assert.equal(seasons[0].episodes[0].title,'Pilot');
 assert.equal(seasons[0].episodes[1].title,'بازگشت');assert.equal(seasons[1].episodes[0].title,'Home & Away');
 assert.equal(seasons[1].title,'Book Two');
 assert.equal(requests.length,2);
 keys(39,13,39);await tick();
 const selected=d.activeElement;assert.equal(selected.dataset.act,'episode:1');
 assert(requests[2][0].endsWith('/seasons/88/episodes'));
 finish(result([{season:2,number:1,name:'Do not overwrite'}, {season:2,number:2,type:'regular',name:'Book Two - Long Road',runtime:47,airdate:'2009-03-15',summary:'<p>A <b>quiet</b> drive.<script>window.oops=1</script></p>',
   image:{original:'https://static.tvmaze.com/uploads/images/original_untouched/1/2.jpg',medium:'https://static.tvmaze.com/uploads/images/medium_landscape/1/2.jpg'}},
  {season:1,number:4,name:'Wrong season'}, {season:2,number:4,type:'significant_special',name:'Wrong type'},
  {season:2,number:4,name:'<img onerror=alert(1)>'}]));
 await tick();
 assert.equal(d.activeElement,selected);assert.equal(seasons[1].episodes[0].title,'Home & Away');
 assert.equal(d.querySelector('#episodeFocus').textContent,'Long Road');
 assert.match(selected.textContent,/Episode 02Long Road/);
 assert.match(d.querySelector('.titleInfo .meta').textContent,/47 min.*15 March 2009/);assert.match(d.querySelector('.titleInfo .synopsis').textContent,/A quiet drive\./);assert.equal(w.oops,undefined);
 assert.equal(selected.querySelector('img').getAttribute('src'),'https://static.tvmaze.com/uploads/images/medium_landscape/1/2.jpg');
 assert(!seasons[1].episodes[2].title);
 assert(requests.every(([url,c,r])=>url.startsWith('https://api.tvmaze.com/')&&c==='omit'&&r==='no-referrer'));
 keys(13);await tick();
 assert.equal(d.querySelector('#hud h2').textContent,'Long Road');assert.equal(d.querySelector('#hud .over').textContent,'Breaking Bad  ·  Season 2, episode 2');
 const season={number:1,title:"Harry Potter and the Philosopher’s Stone"};
 assert.equal(a.episodeSuffix(season,{number:1,title:season.title+' — The Boy Who Lived'}),'S1 E1  ·  The Boy Who Lived');
 assert.equal(a.episodeSuffix(season,{number:1,title:season.title}),'S1 E1');
 assert.equal(a.episodeSuffix(season,{number:2}),'S1 E2');
 keys(10009,10009,37,13);await tick();
 // Season one has its titles, but still needs one request for stills and summaries.
 assert.equal(requests.length,4);assert.match(d.activeElement.textContent,/Pilot/);
 keys(10009,10009);
 const full=pages({1:{title:'Title',1:{id:1,name:'One'},2:{id:2,name:'Two'},3:{id:3,name:'Three'},4:{id:4,name:'Four'},5:{id:5,name:'Five'}}});
 await open(full);keys(13);await tick();assert.equal(requests.length,7);
 keys(10009,10009);
 w.fetch=async()=>result({id:1,externals:{imdb:'tt9999999'}});
 assert.equal(await a.matchedShow({id,imdb:'tt0903747'}),null);
 const match={show:{name:'Breaking Bad',premiered:'2008-01-20',id:7}};
 w.fetch=async()=>result([match,match]);assert.equal(await a.matchedShow({id}),null);
 w.fetch=async()=>result([match]);assert.equal(await a.matchedShow({id}),7);
 w.fetch=async()=>{throw Error('offline')};await open(html);keys(39,13,39);await tick();
 assert.match(d.activeElement.textContent,/Episode 02/);assert.equal(d.querySelector('#episodeFocus').textContent,'Episode 02');
 keys(10009,10009);
 let delayed;
 w.fetch=async url=>{
  if(url.includes('lookup/shows'))return result({id:42,externals:{imdb:'tt0903747'}});
  if(url.endsWith('/shows/42/seasons'))return result([{number:2,id:88,name:'Season 2'}]);
  return new Promise(resolve=>delayed=resolve)
 };
 await open(html);keys(39,13,39,13);await tick();
 delayed(result([{season:2,number:2,name:'Night Train'}]));await tick();
 assert.match(d.querySelector('#hud').textContent,/episode 2.*Night Train/);
 keys(10009,10009,10009);
 await open(html);keys(39,13);await tick();keys(10009,10009);
 await open(full);const before=d.querySelector('#overlay').textContent;
 delayed(result([{season:2,number:2,name:'Old title'}]));await tick();
 assert.equal(d.querySelector('#overlay').textContent,before);
 console.log('Passed primary site titles, TVmaze exact matches, credentials omission, stale and ambiguous names, player labels, focus and offline fallback')
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
