// Run: node tests/feed-refresh.test.cjs
// Refreshes yesterday's rows at the real pace of one page a minute, on a virtual clock.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync('app/'+f,'utf8'),minute=60000,day=24*60*minute;
const flush=async()=>{for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve))};
function app(t){
 const w=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true}).window;t.after(()=>w.close());
 Object.assign(w,{TextEncoder,TextDecoder,cancelAnimationFrame(){}});
 w.eval(`window.T=1.8e12;Date.now=()=>T;window.Q=[];window.turn=0;
  window.setTimeout=(f,ms=0)=>{Q.push({id:++turn,at:T+(ms||0),f});return turn};window.clearTimeout=window.clearInterval=id=>{Q=Q.filter(q=>q.id!==id)};window.setInterval=()=>0`);
 w.eval([...w.document.scripts].map(s=>s.getAttribute('src')).filter(f=>!f.includes('.min.')).map(read).join('\n')+'\nwindow.run=code=>eval(code)');
 // Every listing has 30 pages of eight titles. Page one of each holds titles that are not saved yet.
 w.run(`window.served=[];window.from={};let uid=8e6;
  for(const [name,f] of Object.entries(liveFeeds)){
   const paths=[...(f.sources||[]),...(f.archive?[f.archive]:[]),...(f.base?[n=>feedPath(f,n)]:[])];
   for(const path of paths)for(let n=1;n<=30;n++)from[path(n)]={name,kind:f.kind||'series',n,start:uid+=8,next:n<30?path(n+1):''};
   Object.assign(f,{at:T-${day}-60000,pages:f.sources?40:20,archivePages:f.archive?(f.base?7:20):0,more:!f.sources,lifetime:f.sources?${7*day}:f.lifetime})
  }
  needsLogin=()=>false;memberPage=async url=>{served.push(from[url].name+' '+from[url].n);return url};
  parseCatalog=(_,url)=>({next:from[url].next,items:Array.from({length:8},(_,i)=>{const id=String(from[url].start+i);return {id,kind:from[url].kind,name:'Title '+id,path:'/post/'+from[url].kind+'/'+id+'/x/',year:'2026',rating:7,votes:1}})});
  window.tizen={};0`);
 const until=async at=>{for(;;){await flush();w.Q.sort((a,b)=>a.at-b.at||a.id-b.id);if(!w.Q.length||w.Q[0].at>at){w.T=at;return}const q=w.Q.shift();w.T=Math.max(w.T,q.at);q.f()}};
 return {w,run:w.run,wait:minutes=>until(w.T+minutes*minute)}
}
const due=['Popular series','New series','New releases','Movie classics','Animation','Drama'];
test('Every row that is due gets its newest titles first, then one row at a time is finished',async t=>{
 const a=app(t),old=a.run("shelves['New releases'].slice()");
 a.run('startFeeds()');await a.wait(5.5);
 assert.equal([...a.w.served].sort().join(),due.map(name=>name+' 1').sort().join());
 for(const name of due){
  const first=a.run(`String(Object.values(from).find(p=>p.name==='${name}'&&p.n===1&&shelves['${name}'].includes(String(p.start)))?.start||'')`);
  assert(first,name+' shows its newest page');
  assert(a.run(`read(feedKey('${name}'),null).entries.some(f=>f.id==='${first}')`),name+' keeps it for the next start');
  assert(a.run(`T-liveFeeds['${name}'].at>${day}`),name+' is still due')
 }
 assert(old.every(id=>a.run("shelves['New releases']").includes(id)),'nothing disappears before the refresh is complete');
 a.w.served.length=0;await a.wait(10);assert.equal(new Set(a.w.served.map(p=>p.replace(/ \d+$/,''))).size,1);a.run('pauseFeeds()')
});
test('A movie interrupts a refresh without starting it over, so an evening completes a row',async t=>{
 const a=app(t);a.run('startFeeds()');await a.wait(15);
 const before=a.w.served.slice();a.run('pauseFeeds();movie={}');await a.wait(120);assert.equal(a.w.served.length,before.length);
 a.run('movie=null;resumeFeeds()');await a.wait(12);
 assert.equal(new Set(a.w.served).size,a.w.served.length,'no page is read twice');
 assert(due.some(name=>a.run(`T-liveFeeds['${name}'].at<${30*minute}`)));a.run('pauseFeeds()')
});
test('A row that fails starts over and the others go on',async t=>{
 const a=app(t);
 a.run("const normal=memberPage;memberPage=async url=>{if(from[url].name==='Popular series'&&from[url].n===3)throw Error('HTTP 500');return normal(url)};startFeeds()");
 await a.wait(40);
 assert(a.run("liveFeeds['Popular series'].error"));assert.equal(a.run("liveFeeds['Popular series'].draft"),null);
 assert(due.slice(1).some(name=>a.run(`T-liveFeeds['${name}'].at<${40*minute}`)));a.run('pauseFeeds()')
});
test('The pace returns to one page a minute after a request limit',async t=>{
 const a=app(t);
 a.run("let limited=true;const normal=memberPage;memberPage=async url=>{if(limited){limited=false;throw Object.assign(Error('Slow down'),{limited:true})}return normal(url)};startFeeds()");
 await flush();assert.equal(a.run('feedGap'),120000);
 await a.wait(2.5);assert.equal(a.run('feedGap'),105000);
 await a.wait(10);assert.equal(a.run('feedGap'),60000);a.run('pauseFeeds()')
});
