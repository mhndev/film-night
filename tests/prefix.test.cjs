const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const local=fs.existsSync('search-index.local.js');
const read=f=>fs.readFileSync(local&&f==='search-index.js'?'search-index.local.js':'app/'+f,'utf8');
const {window:w}=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={changePage,action,back,films,actorCatalog,featuredActors,searchHints,popularTitles,norm,searchFilters,
 type(term){q=term;rescan();clearTimeout(lookupTimer);grid();position();return result.slice()},
 prefix(term){return mergePrefixes(term,[])},get modal(){return modal},
 mock(fn){fetchCatalog=fn},get ids(){return result},poster(id){return moviePoster(films[id]||actorCatalog[id])}};
`);
const a=w.api,focus=()=>d.activeElement.dataset.act;
(async()=>{
 const buckets=new Map();
 for(const [kind,rows] of Object.entries(a.popularTitles)){
  if(local)assert.equal(rows.length,2000);else assert(rows.length>0);
  for(const [imdb,name,year,,,,site] of rows){
   const id=site||imdb,f=a.searchHints.get(id),key=a.norm(name).slice(0,3);
   assert.equal(f.name,name);assert.equal(f.year,String(year));assert.equal(f.kind,kind);
   if(site)assert(f.path.startsWith('/post/'+kind+'/'+site+'/'));
   else assert(!a.films[imdb]&&!f.path);
   if(!buckets.has(key))buckets.set(key,new Set(a.prefix(key)));
   assert(buckets.get(key).has(id),name)
  }
 }
 const ids=new Set(a.featuredActors.flatMap(p=>p.ids));
 for(const id of ids)assert.match(a.poster(id),/^(art\/|https:\/\/)/,id);
 assert(a.featuredActors[8].ids.includes('24653'));
 assert(a.featuredActors[2].ids.includes('5714894')&&a.featuredActors[2].ids.length>=46);
 a.changePage(0);
 for(const term of ['constan','constanine','کنستانتین']){
  assert.equal(a.type(term)[0],'24653',term)
 }
 assert.equal(a.type('constantine 2005')[0],'24653');
 assert(a.type('the').includes('9217'));assert(a.type('sha').includes('9217'));
 assert(a.type('inc').includes('19875'));assert(a.type('con').indexOf('24653')<8);
 a.searchFilters.kind='series';
 const hint='tt3489184';
 assert.deepEqual([...a.type('constantine')],[hint]);
 const card=()=>d.querySelector('.grid button').dataset.act;
 assert.match(card(),/^findTitle:/);
 const movie=(id,kind='series',year='2014')=>({id,kind,year,name:'Constantine',remote:true,path:'/post/'+kind+'/'+id+'/constantine/'});
 let finish;
 a.mock(()=>new Promise(resolve=>{finish=resolve}));
 const pending=a.action(card());a.back();finish({items:[movie('900100')]});await pending;
 assert(!a.modal&&!a.films['900100']);
 for(const items of [[movie('900101','film'),movie('900102','series','2005')],[movie('900103'),movie('900104')]]){
  a.mock(async()=>({items}));await a.action(card());assert.equal(a.modal,'titleLookup');
  assert(d.querySelector('[data-act^="retryTitle:"]'));a.back();
  for(const f of items)assert(!a.films[f.id])
 }
 a.mock(async()=>({items:[movie('900105')]}));
 await a.action(card());assert.equal(focus(),'play:900105');a.back();
 assert.deepEqual([...a.ids],['900105']);assert.equal(focus(),'card:0:900105');
 a.searchFilters.kind='both';a.type('constan');
 await a.action(d.querySelector('[data-act$=":24653"]').dataset.act);
 assert.equal(focus(),'play:24653');assert.equal(a.films['24653'].path,'/post/film/24653/constantine/');
 console.log('Checked '+a.searchHints.size+' indexed titles, '+ids.size+' actor posters, short names, direct links, filters, ambiguity, Back and stale responses')
})().catch(err=>{process.exitCode=1;console.error(err)}).finally(()=>w.close());
