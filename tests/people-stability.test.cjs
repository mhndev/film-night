const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={action,changePage,move,back,openPerson,editName,credits,rankPeople,
 get items(){return personPicker.items},mock(fn){memberPage=fn}};
`);
const a=w.api,focus=()=>d.activeElement.dataset.act;
const row=i=>d.querySelector('[data-act="pickPerson:'+i+'"]');
const press=keyCode=>d.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode}));
const pending=[],timers=new Map();
let next=1;
function runTimer(){
 assert.equal(timers.size,1);
 const task=[...timers.values()][0];timers.clear();return task()
}
const profile=(id,name)=>'<a href="/archive/person/'+id+'/person/">'+name+'</a>';
const crowded=Array.from({length:24},(_,i)=>profile(300+i,'Mia '+i)).join('')+
 profile(4718,'Hayao Miyazaki')+profile(425,'Miyuki Example');
(async()=>{
 a.changePage(0);a.openPerson(0);
 w.setTimeout=fn=>{timers.set(++next,fn);return next};
 w.clearTimeout=id=>timers.delete(id);
 a.mock(path=>new Promise(resolve=>pending.push({path,resolve})));
 press(39);press(39);press(37);press(40);press(40);press(13); // M
 press(38);press(39);press(39);press(13); // I
 assert.equal(focus(),'personKey:8');assert.equal(a.items[0][0],'Hayao Miyazaki');
 const first=row(1),visible=Array.from(a.items,m=>m[0]);
 assert.equal(first.parentNode.scrollTop,0);
 const mi=runTimer();assert.equal(pending[0].path,'/search/?s=mi');
 press(10252);assert.equal(d.activeElement,first);
 let focusedAgain=false;const original=first.focus.bind(first);
 first.focus=(options)=>{focusedAgain=true;original(options)};
 let blurred=false;first.addEventListener('blur',()=>blurred=true);
 pending[0].resolve(crowded);await mi;
 assert.equal(focusedAgain,false);assert.equal(blurred,false);assert.equal(d.activeElement,first);assert.equal(row(1),first);
 assert.equal(a.items.filter(m=>m[0]==='Hayao Miyazaki').length,1);
 assert.deepEqual(Array.from(a.items.slice(0,visible.length),m=>m[0]),visible);
 assert(a.items.length>24);press(37);assert.equal(focus(),'personKey:8');
 a.editName('miy');assert(a.items.some(m=>m[0]==='Miyuki Example'));
 const miy=runTimer();a.editName('miya');const miya=runTimer();
 pending[2].resolve(profile(650,'Miya Example'));await miya;
 pending[1].resolve(profile(651,'Miy Wrong'));await miy;
 assert(!a.items.some(m=>m[0]==='Miy Wrong'));
 assert.equal(a.items[0][0],'Hayao Miyazaki');
 a.editName('mi');assert.equal(timers.size,0);assert.equal(row(1),first);
 press(415);press(13);assert.equal(a.credits[0].path,'/archive/person/4718/hayao-miyazaki/');
 timers.clear(); // Ignore the unrelated credits lookup scheduled by choosing the director.
 a.openPerson(1);a.editName('mi');assert.equal(a.items[0][0],'Hayao Miyazaki');
 const stale=runTimer();a.back();a.openPerson(0);pending[3].resolve(crowded);await stale;
 assert.equal(a.items.length,100);
 for(const [text,name] of [['no','Christopher Nolan'],['spiel','Steven Spielberg'],['kur','Akira Kurosawa'],['hm','Hayao Miyazaki'],['miyazki','Hayao Miyazaki']]){
  a.editName(text);assert.equal(a.items[0][0],name)
 }
 console.log('Verified MI on the remote, append-only site matches, stable focus, cached refinements, stale replies and shortcuts');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
