const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={action,changePage,move,back,personLists,openPerson,choosePerson,editName,personMatches,parseCatalog,credits,searchFilters,
 get items(){return personPicker.items},get ids(){return Array.from(result)},get state(){return modal},
 mock(fn){memberPage=fn},async load(){clearTimeout(lookupTimer);await loadCredits(searchSeq)}};
`);
const a=w.api,focus=()=>d.activeElement.dataset.act;
const card=(id,credit,rating,kind='film')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/sample/">Demo '+id+' (2019)</a></h3><div>کارگردان Christopher Nolan</div><div class="text-center bg-light"><span class="rtl">'+credit+'</span></div> '+rating+' از ۱۰</div>';
const two=card(70001,'کارگردان',8.4)+card(70002,'تهیه‌کننده',9.8)+card(70003,'کارگردان، نویسنده',9.3,'series');
const producer=card(70001,'تهیه کننده',8.4)+card(70004,'Producer',6.9)+card(70003,'Director',9.3,'series');
const people='<a href="/archive/person/22/demo-person/">Demo Person</a><a href="/archive/person/22/demo-person/">Demo Person</a><a href="https://invalid.test/archive/person/3/bad/">Wrong</a><a href="/archive/person/22/demo-person/2/">Next</a>';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 for(const group of a.personLists){
  assert.equal(group.length,100);assert.equal(new Set(group.map(row=>row[0])).size,100)
 }
 assert.equal(a.personMatches(people).length,1);
 assert.equal(a.parseCatalog(two,'',0).items.length,2);
 assert.equal(a.parseCatalog(two,'',1).items.length,1);
 a.mock(async path=>path.startsWith('/search/')?people:path.includes('nolan')?two:producer);
 a.changePage(0);a.move(38);for(let n=0;n<4;n++)a.move(39);
 assert.equal(focus(),'choose:4');a.action(focus());assert.equal(a.state,'person');
 assert.equal(d.querySelectorAll('.personChoice').length,101);
 a.move(39);assert.equal(focus(),'pickPerson:11');a.move(37);assert.equal(focus(),'personKey:0');
 a.editName('Nolan');assert.equal(a.items.length,1);assert.equal(a.items[0][0],'Christopher Nolan');
 await a.choosePerson(1);await a.load();
 assert.deepEqual([...a.ids],['70003','70001']);
 a.move(39);a.action(focus());assert.equal(a.items[0][0],'Emma Thomas');
 await a.choosePerson(1);await a.load();
 assert.deepEqual([...a.ids],['70001']);
 a.openPerson(0);await a.choosePerson(0);await a.load();
 assert.deepEqual([...a.ids],['70001','70004']);
 a.openPerson(1);a.editName('Demo');await wait(550);
 assert.equal(a.items[0][0],'Demo Person');await a.choosePerson(1);await a.load();
 assert.equal(a.credits[1].path,'/archive/person/22/demo-person/');
 a.openPerson(0);a.back();assert.equal(a.state,'');
 a.action('choose:6');assert(!a.credits.some(Boolean));
 console.log('Passed both 100-name menus, keyboard, role-specific film/series matches, profile lookup, intersection and reset');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
