const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={films,shelves,practiceTips,go,move,back,action,pullChart,charts,changePage,
 get rows(){return rows},get ids(){return result.join()},get next(){return chartMore},
 search(term){q=term;return rankedIDs()},mock(fn){fetchCatalog=fn}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const item=(id,kind='series')=>({id,kind,remote:true,path:'/post/'+kind+'/'+id+'/sample/',name:'Sample '+id});
(async()=>{
 for(const lang of ['English','German']){
  const name=lang+' practice',j=a.rows.findIndex(r=>r.name===name);
  assert(j>0);
  const picks=a.rows[j].ids;
  assert.equal(new Set(picks).size,picks.length);
  for(const id of picks){
   const f=a.films[id];assert.equal(f.kind,'series');assert(f.path.startsWith('/post/series/'+id+'/'));
   assert(a.practiceTips[id].hint);if(f.remote)assert.match(f.image,/^https:\/\/lisa\.andrei-tarkovsky\.net\/img\/762-1142\/[a-f0-9]{32}\.jpg\.webp$/)
  }
  a.go('rail',0,j);const first=act();
  assert(first.endsWith(':'+picks[0]));a.action(first);
  assert.equal(d.querySelector('#overlay .synopsis').textContent,a.practiceTips[picks[0]].hint);
  assert.equal(act(),'play:'+picks[0]);a.back();assert.equal(act(),first);
  const base='/archive/series/language/'+lang.toLowerCase()+'/';
  const i=a.charts.findIndex(c=>c[1]===base);
  a.changePage(5,i);assert.equal(act(),'chart:'+i);assert.equal(a.next,base);
  a.mock(async url=>{
   if(url===base)return {items:[item('800001'),item('800002','film')],next:base+'2/'};
   assert.equal(url,base+'2/');
   return {items:[item('800001'),item('800003')],next:'/archive/series/3/'}
  });
  await a.pullChart();assert.equal(a.ids,'800001');assert.equal(a.next,base+'2/');
  await a.pullChart();assert.equal(a.ids,'800001,800003');assert.equal(a.next,'');
  a.move(39);assert(act().endsWith(':800001'));a.back();assert.equal(act(),'chart:'+i);
  a.back();assert(act().startsWith('card:0-0:'))
 }
 for(const term of ['Extra English','آموزش زبان انگلیسی'])assert(a.search(term).includes('5663109'));
 assert(a.search('call my agent berlin').includes('5736297'));
 a.changePage(5);assert.equal(act(),'chart:0');a.back();assert(act().startsWith('card:0-0:'));
 console.log('Verified both practice rows, tip text, bilingual search, language paging, duplicate and type handling and Back');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
