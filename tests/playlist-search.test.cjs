const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={adopt,films,charts,playlistKind,playlistFor,indexSiteDirectory,familyHits,filmFamilies,changePage,action,move,back,details,searchFilters,credits,go,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 get ids(){return result.slice()}, get term(){return q},
 async run(more=false){clearTimeout(lookupTimer);await runLookup(searchSeq,q.trim(),more?nextSearch:'')},
 mock(fn){memberPage=fn}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
const html=(type,id)=>'<div class="postMeta"><h3><a href="/post/'+type+'/'+id+'/test/">Item '+id+' (2018)</a></h3>7 از 10</div>';
const home=['22873','22923','22980','43392','25133','5689154'];
(async()=>{
 a.changePage(0);
 let url;
 a.mock(async path=>{url=path;return html('series','980001')});
 for(const input of ['HOME ALONE','home  alone','homealone','home alnoe',' Home-Alone ','HOME ALON']){
  a.action('key:clear');
  for(const letter of input.toUpperCase())if(letter!=='-')a.action('key:'+(letter===' '?'space':letter));
  assert.deepEqual([...a.ids].slice(0,6).sort(),home.slice().sort(),input);
  await a.run();assert.equal(url,'/search/?s=home%20alone');assert.equal(a.ids[0],'22873');
  a.action('key:done');a.action(act());assert.equal(d.querySelectorAll('.chapter').length,6);
  a.back();assert.equal(act(),'card:0:22873');a.go('keys')
 }
 a.searchFilters.rating=9;a.type('HOME ALONE');await a.run();assert.equal(a.ids.length,0);
 assert.equal(d.querySelector('[data-act="key:done"]').textContent,'Reset filters');
 a.action('key:done');assert.equal(a.term,'HOME ALONE');assert.equal(a.ids.length,6);
 a.searchFilters.kind='series';a.credits[0]={name:'Example',ids:new Set()};a.action('key:clear');
 assert.equal(a.searchFilters.kind,'both');assert(!a.credits[0]);assert.equal(a.term,'');
 for(const f of a.filmFamilies)for(const alias of [f.name,...f.aliases]){
  assert.deepEqual([...a.familyHits(alias.replaceAll(' ',''))],Array.from(f.ids),alias)
 }
 const timer=w.setTimeout;w.setTimeout=(fn,ms)=>ms===150?timer(fn,0):timer(fn,ms);
 const playlists=a.charts.filter(([,slug])=>!slug.startsWith('/'));
 assert.equal(playlists.length,23);
 assert.equal(a.charts[a.playlistFor('007')][0],'James Bond');
 assert.equal(a.charts[a.playlistFor('mcu')][0],'Marvel');
 assert.equal(a.charts[a.playlistFor('جنگ ستارگان')][0],'Star Wars');
 for(const [name,slug] of playlists){
  const i=a.playlistFor(name),kind=a.playlistKind(i),base='/archive/playlist/show/'+slug+'/';
  assert.equal(a.playlistFor(slug),i);
  a.mock(async path=>{
   assert(path.startsWith(base));
   const page=Number(path.slice(base.length).split('/')[0]||1);
   return Array.from({length:8},(_,j)=>html(kind,9000000+i*100+page*10+j)).join('')+html(kind==='film'?'series':'film',8000000)+
    (page<4?'<a rel="next" href="'+base+(page+1)+'/">Next</a>':'')
  });
  a.type(name);await a.run();assert.equal(a.ids.length,24,name);assert(a.ids.every(id=>a.films[id].kind===kind));
  await a.run(true);assert.equal(a.ids.length,32);a.go('grid',12);const before=act();a.action(before);
  assert.equal(d.querySelectorAll('.chapter').length,kind==='film'?8:0);
  a.back();assert.equal(act(),before);a.go('keys')
 }
 for(const slug of ['best-movie-directors-of-all-time','top-100-greatest-actors-of-all-time','top-50-greatest-actresses-of-all-time']){
  assert.equal(a.indexSiteDirectory('<a href="/archive/playlist/show/'+slug+'/">People</a>'),0)
 }
 assert.equal(a.indexSiteDirectory('<a href="/archive/playlist/show/extra-movies/">Extra movies</a><a href="https://invalid.test/archive/playlist/show/fake/">Fake</a>'),1);
 assert(a.playlistFor('extra movies')>=0);assert.equal(a.playlistFor('fake'),-1);
 console.log('Verified Home Alone spacing, filters, every family, 23 playlist routes, pagination, poster bounds, Back and directory discovery');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
