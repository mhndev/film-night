const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={action,changePage,move,back,featuredActors,actorCatalog,actorInput,openActor,actorCredits,films,
 get state(){return actorState},get ids(){return result},get panel(){return modal},mock(fn){memberPage=fn}};
`);
const a=w.api,focus=()=>d.activeElement.dataset.act,press=()=>a.action(focus());
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const dispatch=(key,keyCode)=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key,keyCode,bubbles:true}));
const profile=(name,id)=>'<a href="/archive/person/'+id+'/person/">'+name+'</a>';
const movie=(id,credit,kind='film')=>'<div class="postMeta"><h3><a href="/post/'+kind+'/'+id+'/sample/">Demo '+id+' (2019)</a></h3><div>بازیگر Demo</div><div class="text-center bg-light"><span class="rtl">'+credit+'</span></div> 9.9 از ۱۰</div>';
(async()=>{
 const roster=a.featuredActors;
 assert.equal(roster.length,200);
 assert.equal(new Set(roster.map(p=>p.tmdb)).size,200);
 assert.equal(new Set(roster.map(p=>p.name)).size,200);
 a.changePage(1);a.move(38);for(let n=0;n<5;n++)a.move(39);
 assert.equal(focus(),'page:6');a.move(39);assert.equal(focus(),'account');a.move(37);press();
 assert.equal(focus(),'actor:0');assert.equal(d.querySelectorAll('.actorTile').length,12);
 const img=d.querySelector('[data-portrait]');img.dispatchEvent(new w.Event('error'));assert(img.hidden);
 for(let i=0;i<34;i++)a.move(40);
 assert.equal(focus(),'actor:199');assert(d.querySelectorAll('.actorTile').length<=12);
 press();assert(focus().startsWith('card:'));a.back();assert.equal(focus(),'actor:199');
 a.changePage(6);a.move(38);assert.equal(focus(),'actorSearch');press();assert.equal(focus(),'actorKey:0');
 a.action('actorKey:19');a.action('actorKey:14');a.action('actorKey:12');
 assert.equal(a.state.text,'TOM');assert(a.state.rows.some(p=>p.name==='Tom Hanks'));
 a.action('actorKey:40');a.move(39);const name=a.state.rows[1].name;
 press();assert.equal(d.querySelector('h1').textContent,name);const first=focus();press();
 assert.equal(a.panel,'detail');a.back();assert.equal(focus(),first);a.back();assert.equal(focus(),'actor:1');assert.equal(a.state.text,'TOM');
 a.move(37);a.move(37);assert.equal(focus(),'actorKey:40');
 a.action('actorKey:38');assert.equal(d.querySelectorAll('.actorKeys button').length,42);
 a.action('actorKey:38');a.back();assert.equal(a.state.rows.length,200);
 for(const [term,actor] of [['SRK','Shah Rukh Khan'],['rock','Dwayne Johnson'],['RDJ','Robert Downey Jr.'],['penelope','Penélope Cruz'],['diCap','Leonardo DiCaprio'],['شهاب','Shahab Hosseini'],['dicaprioo','Leonardo DiCaprio']]){
  a.actorInput(term);assert.equal(a.state.rows[0]?.name,actor,term)
 }
 a.actorInput('zzzzzz');assert.equal(a.state.rows.length,0);a.back();
 for(const [i,p] of roster.entries()){
  assert.match(p.photo,/^[a-zA-Z0-9]+\.jpg$/);assert(p.known&&p.ids.length);assert.equal(new Set(p.ids).size,p.ids.length);
  a.openActor(i);assert.equal(a.state.profile.name,p.name);assert(focus().startsWith('card:'));
  assert(p.ids.some(id=>a.films[id]?.name===p.known),p.name+' caption');
  let rating=Infinity;
  for(const id of p.ids){
   const f=a.films[id];assert.equal(f.kind,'film');assert(f.path.startsWith('/post/film/'+id+'/'),f.name);
   assert((f.rating||0)<=rating,p.name);rating=f.rating||0
  }
  a.back()
 }
 a.changePage(6);dispatch('T',84);dispatch('O',79);dispatch('M',77);dispatch('Backspace',8);
 assert.equal(a.state.text,'TO');a.back();
 w.tizen={};
 const twins=profile('Shah Rukh Khan',31)+profile('Shahrukh Khan',32);
 const saved=movie(44789,'Actor')+movie(13262,'Actor');
 a.mock(async path=>path.startsWith('/search/')?twins:path.includes('/31/')?movie(70020,'Actor'):saved+movie(70021,'Actor'));
 await a.openActor(2);assert(a.ids.includes('70021')&&!a.ids.includes('70020'));a.back();
 a.mock(async path=>path.startsWith('/search/')?twins:saved+movie(70022,'Actor'));
 await a.openActor(2);assert(!a.ids.includes('70022'));assert.equal(a.state.profile.note,'Saved credits');a.back();
 const leo=profile('Leonardo DiCaprio',10);
 a.mock(async path=>path.startsWith('/search/')?leo:
  movie(70001,'as Jack')+movie(70002,'تهیه‌کننده')+movie(70003,'بازیگر')+movie(70004,'Actor','series')+movie(70005,'as Self')+movie(70006,'Director')+movie(70007,'Voice actor')+movie(70001,'as Jack'));
 await a.openActor(0);
 assert.deepEqual([...a.ids].filter(x=>x.startsWith('7000')),['70001','70003','70007']);
 a.back();
 let finish;
 a.mock(()=>new Promise(resolve=>{finish=resolve}));
 a.actorInput('Leon');await wait(520);a.actorInput('Tom');finish(profile('Leon Extra',17));await wait(10);
 assert(!a.state.rows.some(p=>p.name==='Leon Extra'));
 a.mock(async path=>path.startsWith('/search/')?profile('Tom Hanks',18)+profile('Tom Extra',21):movie(70008,'Actor'));
 await wait(500);assert.equal(a.state.rows.filter(p=>p.name==='Tom Hanks').length,1);assert.equal(a.state.rows.at(-1).name,'Tom Extra');
 await a.openActor(a.state.rows.length-1);assert.deepEqual([...a.ids],['70008']);a.back();a.back();
 a.mock(async path=>path.startsWith('/search/')?leo:new Promise(resolve=>{finish=resolve}));
 const pending=a.openActor(0);await wait(10);const prior=focus().split(':')[2];press();
 finish(movie(70009,'Actor'));await pending;a.back();assert.equal(focus().split(':')[2],prior);
 a.back();
 a.mock(async()=>{throw Error('offline')});await a.openActor(0);assert(a.ids.length);assert(d.querySelector('[data-act="actorMore"]'));
 console.log('Verified 200 actor pages, credit links, navigation, aliases, bilingual search, stale results, acting roles, focus and retry');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>w.close());
