const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only'});
let w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};const js=['library.js','vault.js','platform.js','adapter.js','core.js','playback.js','options.js','catalog.js','sync.js','titles.js','artwork.js','series.js','feeds.js','people.js','stars.js','actors.js','franchises.js','collection-index.js','collections.js','discovery.js','search-index.js','viewers.js','watching.js','screens.js','qr.js','together.js','launch.js'].map(read).join('\n');
w.HTMLElement.prototype.scrollIntoView=()=>{};
const make=(id,name,rating,fa='')=>({id:String(id),name,rating,kind:'film',fa,remote:true,path:'/post/film/'+id+'/series/'});
const entries=[make(901401,'The Quorb Story',8.9,'مدار آبی'),make(901402,'Quorb Two',8.9,'مدار دوم'),make(901403,'Quorb',6.2,'مدار'),make(901404,'Quorb Five',undefined,'مدار پنج')];
w.localStorage.setItem('FN2topChart',JSON.stringify({entries,pages:32}));
w.eval(js+`
window.test={changePage,action,go,searchFilters,run:async (items,next='')=>{
 clearTimeout(lookupTimer);
 fetchCatalog=async ()=>({items,next});
 await runLookup(searchSeq,q.trim(),nextSearch);
},get ids(){return Array.from(result,String)},get rates(){return result.map(id=>Number(films[id].rating)||0)},get focus(){return result[x]}};
`);
let a=w.test;
const verify=()=>{
 const rates=Array.from(a.rates);assert.deepEqual(rates,[...rates].sort((a,b)=>b-a));
 assert.match(d.querySelector('.gridTitle').textContent,/Relevance \+ IMDb/);
};
(async()=>{
 a.changePage(0);
 for(const ch of 'QUORB'){a.action('key:'+ch);verify()}
 assert.deepEqual(Array.from(a.ids),entries.map(f=>f.id));
 await a.run([make(901405,'Quorb series',7.9),make(901406,'Quorb 3',9.4),entries[2]],'/search/page2/');verify();
 assert.deepEqual(Array.from(a.ids),['901406','901401','901402','901405','901403','901404']);
 a.go('grid',1);const focused=a.focus;
 await a.run([make(901407,'A quorb in space',9.9),entries[1]]);verify();
 assert.equal(a.focus,focused);assert(d.activeElement.dataset.act.endsWith(':'+focused));assert.equal(a.ids[0],'901407');
 a.action('key:delete');verify();a.action('key:clear');assert(!d.querySelector('.gridTitle').textContent.includes('Relevance + IMDb'));
 a.searchFilters.rating=8;for(const key of 'مدار'){d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true,keyCode:0}));verify()}
 assert.deepEqual(Array.from(a.ids),['901401','901402']);
 a.searchFilters.rating=0;
 a.action('key:clear');for(const ch of 'QQQQQ')a.action('key:'+ch);
 await a.run(Array.from({length:10},(_,i)=>make(905000+i,'Fallback '+i,i+1)));verify();
 assert.deepEqual(Array.from(a.rates),[10,9,8,7,6,5,4,3]);
 console.log('Passed IMDb ordering per keystroke, new pages, Top 250 tie-break, focus retention, unrated last, duplicates, backspace, Persian, filters and fallback.');
})().catch(err=>{process.exitCode=1;console.error(err)}).finally(()=>w.close());
