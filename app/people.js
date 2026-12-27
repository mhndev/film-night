'use strict';
// Featured names for quick selection. Known paths are public website profiles.
// Resolve names without a verified path on demand using the site's people results.
const personLists=[
 [
  ["Steven Spielberg", "/archive/person/4689/steven-spielberg/"],
  ["Martin Scorsese", "/archive/person/4696/martin-scorsese/"],
  ["Alfred Hitchcock", "/archive/person/4712/alfred-hitchcock/"],
  ["Stanley Kubrick", "/archive/person/4715/stanley-kubrick/"],
  ["Quentin Tarantino", "/archive/person/848/quentin-tarantino/"],
  ["Orson Welles", "/archive/person/60/orson-welles/"],
  ["Francis Ford Coppola", "/archive/person/4719/francis-ford-coppola/"],
  ["Ridley Scott", "/archive/person/4701/ridley-scott/"],
  ["Akira Kurosawa", "/archive/person/4711/akira-kurosawa/"],
  ["Joel Coen", "/archive/person/4593/joel-coen/"],
  ["Ethan Coen", "/archive/person/4744/ethan-coen/"],
  ["John Ford", "/archive/person/4729/john-ford/"],
  ["Sergio Leone", "/archive/person/4721/sergio-leone/"],
  ["Woody Allen", "/archive/person/152/woody-allen/"],
  ["Billy Wilder", "/archive/person/4714/billy-wilder/"],
  ["Clint Eastwood", "/archive/person/204/clint-eastwood/"],
  ["Frank Capra", "/archive/person/4726/frank-capra/"],
  ["Charles Chaplin", "/archive/person/150/charles-chaplin/"],
  ["Christopher Nolan", "/archive/person/4695/christopher-nolan/"],
  ["Roman Polanski", "/archive/person/4756/roman-polanski/"],
  ["Ingmar Bergman", "/archive/person/4713/ingmar-bergman/"],
  ["David Lynch", "/archive/person/4702/david-lynch/"],
  ["Fritz Lang", "/archive/person/4724/fritz-lang/"],
  ["David Fincher", "/archive/person/4691/david-fincher/"],
  ["Peter Jackson", "/archive/person/4692/peter-jackson/"],
  ["Federico Fellini", "/archive/person/4734/federico-fellini/"],
  ["Tim Burton", "/archive/person/4841/tim-burton/"],
  ["James Cameron", "/archive/person/4694/james-cameron/"],
  ["Sidney Lumet", "/archive/person/4725/sidney-lumet/"],
  ["Brian de Palma", "/archive/person/4844/brian-de-palma/"],
  ["Terrence Malick", "/archive/person/4940/terrence-malick/"],
  ["David Cronenberg", "/archive/person/4703/david-cronenberg/"],
  ["William Wyler", "/archive/person/4716/william-wyler/"],
  ["Robert Zemeckis", "/archive/person/4753/robert-zemeckis/"],
  ["Ang Lee", "/archive/person/4693/ang-lee/"],
  ["Howard Hawks", "/archive/person/4723/howard-hawks/"],
  ["Hayao Miyazaki", "/archive/person/4718/hayao-miyazaki/"],
  ["George Lucas", "/archive/person/4860/george-lucas/"],
  ["Mel Brooks", "/archive/person/4941/mel-brooks/"],
  ["Terry Gilliam", "/archive/person/4788/terry-gilliam/"],
  ["Steven Soderbergh", "/archive/person/4690/steven-soderbergh/"],
  ["John Huston", "/archive/person/4739/john-huston/"],
  ["Werner Herzog", "/archive/person/4800/werner-herzog/"],
  ["Oliver Stone", "/archive/person/4704/oliver-stone/"],
  ["David Lean", "/archive/person/4730/david-lean/"],
  ["Danny Boyle", "/archive/person/4698/danny-boyle/"],
  ["Rob Reiner", "/archive/person/4784/rob-reiner/"],
  ["Buster Keaton", "/archive/person/214/buster-keaton/"],
  ["Michael Curtiz", "/archive/person/4737/michael-curtiz/"],
  ["Sam Raimi", "/archive/person/4942/sam-raimi/"],
  ["Michael Mann", "/archive/person/4699/michael-mann/"],
  ["Robert Altman", "/archive/person/4812/robert-altman/"],
  ["Sam Peckinpah", "/archive/person/4896/sam-peckinpah/"],
  ["Peter Weir", "/archive/person/4886/peter-weir/"],
  ["Spike Lee", "/archive/person/4926/spike-lee/"],
  ["Jean Renoir", "/archive/person/4773/jean-renoir/"],
  ["Andrei Tarkovsky", "/archive/person/4732/andrei-tarkovsky/"],
  ["Elia Kazan", "/archive/person/4733/elia-kazan/"],
  ["John Cassavetes", "/archive/person/4795/john-cassavetes/"],
  ["Vincente Minnelli", "/archive/person/4916/vincente-minnelli/"],
  ["Frank Darabont", "/archive/person/4751/frank-darabont/"],
  ["Kathryn Bigelow", "/archive/person/4697/kathryn-bigelow/"],
  ["George Cukor", "/archive/person/4728/george-cukor/"],
  ["Ron Howard", "/archive/person/4597/ron-howard/"],
  ["John Carpenter", "/archive/person/4943/john-carpenter/"],
  ["Guy Ritchie", "/archive/person/4848/guy-ritchie/"],
  ["Tony Scott", "/archive/person/4944/tony-scott/"],
  ["Gus van Sant", "/archive/person/4707/gus-van-sant/"],
  ["Preston Sturges", "/archive/person/4777/preston-sturges/"],
  ["Sergei Eisenstein", "/archive/person/4912/sergei-eisenstein/"],
  ["David O. Russell", "/archive/person/4945/david-o-russell/"],
  ["John Frankenheimer", "/archive/person/4829/john-frankenheimer/"],
  ["Blake Edwards", "/archive/person/4908/blake-edwards/"],
  ["Ernst Lubitsch", "/archive/person/4746/ernst-lubitsch/"],
  ["Jonathan Demme", "/archive/person/4706/jonathan-demme/"],
  ["Sam Mendes", "/archive/person/4854/sam-mendes/"],
  ["Guillermo del Toro", "/archive/person/1560/guillermo-del-toro/"],
  ["Joseph L. Mankiewicz", "/archive/person/4766/joseph-l-mankiewicz/"],
  ["Satyajit Ray", "/archive/person/4735/satyajit-ray/"],
  ["Paul Thomas Anderson", "/archive/person/4700/paul-thomas-anderson/"],
  ["Wes Anderson", "/archive/person/4708/wes-anderson/"],
  ["Paul Verhoeven", "/archive/person/4946/paul-verhoeven/"],
  ["F. W. Murnau", "/archive/person/4769/fw-murnau/"],
  ["Robert Wise", "/archive/person/4782/robert-wise/"],
  ["Franco Zeffirelli", "/archive/person/4947/franco-zeffirelli/"],
  ["Paul Greengrass", "/archive/person/4857/paul-greengrass/"],
  ["Don Siegel", "/archive/person/4921/don-siegel/"],
  ["Vittorio de Sica", "/archive/person/4764/vittorio-de-sica/"],
  ["John Hughes", "/archive/person/4948/john-hughes/"],
  ["Robert Rodriguez", "/archive/person/4949/robert-rodriguez/"],
  ["Zack Snyder", "/archive/person/4936/zack-snyder/"],
  ["Mel Gibson", "/archive/person/154/mel-gibson/"],
  ["Greta Gerwig", "/archive/person/574/greta-gerwig/"],
  ["Jean-Luc Godard", "/archive/person/4731/jean-luc-godard/"],
  ["Tom Hooper", "/archive/person/4950/tom-hooper/"],
  ["William Friedkin", "/archive/person/4915/william-friedkin/"],
  ["Antoine Fuqua", "/archive/person/211859/antoine-fuqua/"],
  ["Sydney Pollack", "/archive/person/4951/sydney-pollack/"],
  ["Asghar Farhadi"],
  ["Abbas Kiarostami"]
 ],
 [
  ["Emma Thomas", "/archive/person/185525/emma-thomas/"],
  ["Steven Spielberg", "/archive/person/4689/steven-spielberg/"],
  ["Christopher Nolan", "/archive/person/4695/christopher-nolan/"],
  ["Kevin Feige"],
  ["Jerry Bruckheimer"],
  ["Kathleen Kennedy"],
  ["Martin Scorsese", "/archive/person/4696/martin-scorsese/"],
  ["James Cameron", "/archive/person/4694/james-cameron/"],
  ["Quentin Tarantino", "/archive/person/848/quentin-tarantino/"],
  ["Hayao Miyazaki", "/archive/person/4718/hayao-miyazaki/"],
  ["George Lucas", "/archive/person/4860/george-lucas/"],
  ["Ridley Scott", "/archive/person/4701/ridley-scott/"],
  ["Peter Jackson", "/archive/person/4692/peter-jackson/"],
  ["David Heyman"],
  ["Vince Gilligan", "/archive/person/117613/vince-gilligan/"],
  ["J.J. Abrams"],
  ["Brad Pitt"],
  ["Margot Robbie"],
  ["Reese Witherspoon"],
  ["Tom Cruise"],
  ["Leonardo DiCaprio"],
  ["Ava DuVernay"],
  ["Shonda Rhimes"],
  ["Ryan Murphy"],
  ["David Fincher", "/archive/person/4691/david-fincher/"],
  ["Aaron Sorkin"],
  ["David Benioff"],
  ["D.B. Weiss"],
  ["Greg Berlanti"],
  ["Dick Wolf"],
  ["Chuck Lorre"],
  ["David Chase"],
  ["David Simon"],
  ["Mark Johnson"],
  ["Peter Gould"],
  ["Gale Anne Hurd"],
  ["Graham King"],
  ["Brian Grazer"],
  ["Ron Howard", "/archive/person/4597/ron-howard/"],
  ["Frank Marshall"],
  ["Jon Landau"],
  ["James L. Brooks"],
  ["Jason Blum"],
  ["Tim Bevan"],
  ["Eric Fellner"],
  ["Scott Rudin"],
  ["Neal H. Moritz"],
  ["Charles Roven"],
  ["Lorenzo di Bonaventura"],
  ["Joel Silver"],
  ["Amy Pascal"],
  ["Avi Arad"],
  ["Hiram Garcia"],
  ["Dwayne Johnson"],
  ["Matt Damon"],
  ["Ben Affleck"],
  ["George Clooney"],
  ["Grant Heslov"],
  ["Will Smith"],
  ["Tom Hanks"],
  ["Gary Goetzman"],
  ["Oprah Winfrey"],
  ["Tyler Perry"],
  ["Jordan Peele"],
  ["Spike Lee", "/archive/person/4926/spike-lee/"],
  ["Clint Eastwood", "/archive/person/204/clint-eastwood/"],
  ["Francis Ford Coppola", "/archive/person/4719/francis-ford-coppola/"],
  ["Sofia Coppola"],
  ["Tim Burton", "/archive/person/4841/tim-burton/"],
  ["Michael Bay"],
  ["Patty Jenkins"],
  ["Zack Snyder", "/archive/person/4936/zack-snyder/"],
  ["Deborah Snyder"],
  ["Sam Raimi", "/archive/person/4942/sam-raimi/"],
  ["Robert Zemeckis", "/archive/person/4753/robert-zemeckis/"],
  ["Steven Soderbergh", "/archive/person/4690/steven-soderbergh/"],
  ["Wes Anderson", "/archive/person/4708/wes-anderson/"],
  ["Paul Thomas Anderson", "/archive/person/4700/paul-thomas-anderson/"],
  ["Guillermo del Toro", "/archive/person/1560/guillermo-del-toro/"],
  ["Alfonso Cuaron"],
  ["Denis Villeneuve"],
  ["Bong Joon Ho"],
  ["Toshio Suzuki"],
  ["Isao Takahata"],
  ["Karan Johar"],
  ["Shah Rukh Khan"],
  ["Aamir Khan"],
  ["Aditya Chopra"],
  ["Guneet Monga"],
  ["Asghar Farhadi"],
  ["Abbas Kiarostami"],
  ["Majid Majidi"],
  ["Ali Abbasi"],
  ["Mohammad Rasoulof"],
  ["Dede Gardner"],
  ["Jeremy Kleiner"],
  ["Christine Vachon"],
  ["Elizabeth Karlsen"],
  ["Barbara Broccoli"],
  ["Michael G. Wilson"]
 ]
];
const personRoles=['Director','Producer'],credits=[null,null];
let personPicker=null;
const personKey=s=>norm(s).replace(/[^a-z0-9\u0621-\u06ff]/g,'');
const hasCredits=()=>credits.some(Boolean);
function personMatches(markup){
 const t=document.createElement('template');t.innerHTML=markup;
 const items=new Map();
 for(const a of t.content.querySelectorAll('a[href*="/archive/person/"]')){
  try{
   const url=new URL(a.getAttribute('href'),site);
   if(url.origin!==site||!/^\/archive\/person\/\d+\/[^/]+\/$/.test(url.pathname))continue;
   const name=compact(a.textContent);
   if(!name||name.length>90||/^\d+$/.test(name))continue;
   items.set(url.pathname,[name,url.pathname])
  }catch(_){}
 }
 return [...items.values()]
}
async function findPeople(term){
 const html=await memberPage('/search/?s='+encodeURIComponent(term.toLowerCase()),true);
 if(needsLogin(html))throw Error('Sign in to find people');
 return personMatches(html)
}
// The archive lists all credits. Only the role banner belongs to this person.
// Ordinary metadata on the same card names other directors and cast members.
function matchesRole(row,role){
 const box=row.querySelector('.text-center.bg-light');
 if(!box)return false;
 const labels=[...box.querySelectorAll('span.rtl')].map(e=>e.textContent);
 const text=compact(labels.length?labels.join(' '):box.textContent).replace(/\u200c/g,' ');
 if(role===2){
  if(/\b(?:self|himself|herself|themselves|archive footage)\b/i.test(text))return false;
  if(/بازیگر|هنرپیشه|صداپیشه|\b(?:actor|actress|voice actor)\b/i.test(text))return true;
  return /^as\s+\S/i.test(compact(box.textContent))||/^cast$/i.test(text)
 }
 if(!labels.length&&/^as\s/i.test(text))return false;
 return role===0?/کارگردان|\bdirector\b|directed by/i.test(text):/تهیه\s*کننده|\bproducer\b|produced by/i.test(text)
}
function creditIDs(){
 const active=credits.filter(Boolean);
 return [...active[0].ids].filter(id=>active.every(item=>item.ids.has(id))&&satisfies(films[id])&&(!q.trim()||matchScore(q.trim(),films[id])>0))
  .sort((a,b)=>(films[b].rating||0)-(films[a].rating||0))
}
async function loadCredits(seq,more=false){
 if(seq!==searchSeq||page!==0||searchBusy||!hasCredits())return;
 const current=()=>seq===searchSeq&&page===0;
 searchBusy=true;
 try{
  for(let n=0;n<5;n++){
   let requested=false;
   for(const [role,person] of credits.entries()){
    if(!person?.next||(!more&&person.pages>=5))continue;
    const url=person.next;
    const html=await memberPage(url,true);if(!current())return;
    if(needsLogin(html))throw Error('Sign in to search credits');
    const data=parseCatalog(html,url,role);
    const expected=person.path+(person.pages+2)+'/';
    if(data.next&&data.next!==expected)throw Error('Unexpected page');
    for(const id of adopt(data.items))person.ids.add(id);
    person.next=data.next;person.pages++;requested=true;
    refreshResults()
   }
   if(!requested||!credits.some(p=>p?.next))break;
   if(n<4)await new Promise(r=>setTimeout(r,220));
   if(!current())return
  }
  searchStatus=credits.some(p=>p?.next)?'More credits below':''
 }catch(e){if(current())searchStatus=e.message.startsWith('Sign in')?e.message:'Select Results to retry'}
 finally{
  if(current()){
   nextSearch=credits.some(p=>p?.next)?'credits':'';
   searchBusy=false;refreshResults()
  }
 }
}
function openPerson(role){
 const chosen=credits[role];
 const p=personPicker={role,text:'',seq:0,key:-1,index:chosen?0:1,items:personLists[role],cache:new Map(),lastKey:0};
 popup('person','<div class="minipanel peoplePanel"><section><h2>'+personRoles[role]+'</h2><div class="query">'+ico('search')+'<span dir="auto"></span></div><div class="personKeys keyboard"></div></section><section><div class="personStatus"></div><div class="personResults"></div><p>← Keys &nbsp; · &nbsp; → Skip 10 &nbsp; · &nbsp; Play/Pause → Names</p></section></div>');
 drawPersonKeys();drawPeople()
}
function drawPersonKeys(){
 const p=personPicker;
 p.keys=Array.from(fa?'اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئؤة':'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789').concat(['space','delete','swap','clear','done','back']);
 $('.personKeys').innerHTML=p.keys.map((k,i)=>button('personKey:'+i,i<36?k:['Space','Delete',fa?'ABC':'فارسی','Clear','Names','Back'][i-36],'key'+(i>=36?' wide':''))).join('')
}
function focusPerson(){
 const p=personPicker;
 if(p.key>=0){p.lastKey=p.key;focus($('.personKeys').children[p.key]);return}
 const list=$('.personResults');
 p.index=Math.min(list.children.length-1,Math.max(0,p.index));
 const item=list.children[p.index];focus(item);
 if(item.offsetTop<list.scrollTop)list.scrollTop=Math.max(0,item.offsetTop-5);
 else if(item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=item.offsetTop+item.offsetHeight-list.clientHeight+6
}
function drawPeople(note='',appendFrom=null){
 const p=personPicker,list=$('.personResults'),active=credits[p.role];
 const role=personRoles[p.role].toLowerCase();
 if(appendFrom===null)$('.peoplePanel .query span').textContent=p.text||'Type any name';
 $('.personStatus').textContent=note||(p.text.trim()?p.items.length+(p.items.length===1?' match':' matches'):personLists[p.role].length+' featured '+role+'s');
 // Keep the focused button mounted. A late reply normally only appends rows.
 if(!list.children.length)list.innerHTML=button('pickPerson:0',(active?'Clear ':'Any ')+role,'personChoice resetPerson');
 while(list.children.length>p.items.length+1)list.lastElementChild.remove();
 for(let i=appendFrom??0;i<p.items.length;i++){
  const [name,path]=p.items[i],label=name+(active&&active.path===path?' ✓':'');
  let row=list.children[i+1];
  if(!row){
   list.insertAdjacentHTML('beforeend',button('pickPerson:'+(i+1),'<small>'+String(i+1).padStart(2,'0')+'</small><span dir="auto"></span>','personChoice'));
   row=list.lastElementChild
  }
  if(row.lastElementChild.textContent!==label)row.lastElementChild.textContent=label
 }
 if(appendFrom===null)focusPerson()
}
// Exact names and surname prefixes lead. Ties keep the curated shortcut order.
function rankPeople(rows,term){
 const key=personKey(term);
 if(!key)return rows.slice();
 const ranked=[];
 for(const item of rows){
  const name=words(item[0]),full=personKey(name),parts=name.split(' '),last=parts.at(-1);
  const score=full===key||last===key?6:last.startsWith(key)?5:full.startsWith(key)?4:
   parts.some(part=>part.startsWith(key))?3:full.includes(key)?2:
   key.length>=2&&parts.map(part=>part[0]).join('')===key?1:0;
  if(score)ranked.push({item,score})
 }
 return ranked.sort((a,b)=>b.score-a.score).map(r=>r.item)
}
function appendPeople(items,extra){
 const ids=new Set(items.map(row=>row[1]?.split('/')[3]));
 const unresolved=new Set(items.filter(row=>!row[1]).map(row=>personKey(row[0])));
 for(const row of extra){
  const id=row[1].split('/')[3];
  if(ids.has(id)||unresolved.has(personKey(row[0])))continue;
  ids.add(id);items.push(row)
 }
}
function editName(text){
 const p=personPicker,seq=++p.seq;
 clearTimeout(p.timer);p.text=text.slice(0,64);
 const term=p.text.trim(),key=personKey(term),query=term.toLowerCase();
 p.items=rankPeople(personLists[p.role],term);
 // Preserve matching site suggestions while narrowing the query or backspacing.
 const cached=p.cache.get(query);
 if(key.length>=2){
  if(cached)appendPeople(p.items,cached);
  else appendPeople(p.items,rankPeople([...p.cache.values()].flat(),term))
 }
 if(!p.items.length&&key.length>=5)p.items=personLists[p.role].filter(([name])=>titleScore(words(term),name)>0);
 p.index=1;$('.personResults').scrollTop=0;
 const empty='No match · try a surname';
 drawPeople(p.items.length?'':key.length>=2&&!cached?'Searching…':empty);
 if(key.length<2||cached)return;
 p.timer=setTimeout(async()=>{
  try{
   const matches=await findPeople(term);
   if(p!==personPicker||seq!==p.seq||modal!=='person')return;
   const direct=rankPeople(matches,term);
   const more=direct.length||p.items.length?direct:matches;
   if(p.cache.size>=16)p.cache.delete(p.cache.keys().next().value);
   p.cache.set(query,more);
   const before=p.items.length;
   appendPeople(p.items,more);
   if(p.items.length===before&&before)return;
   if(!before&&p.items.length&&p.key>=0)p.index=1;
   drawPeople(p.items.length?'':empty,before)
  }catch(_){
   if(personPicker===p&&p.seq===seq&&modal==='person')$('.personStatus').textContent='Site unavailable · showing saved names'
  }
 },350)
}
function jumpToNames(){
 if(!personPicker.items.length)return;
 personPicker.key=-1;personPicker.index=1;focusPerson()
}
function personKeyAction(i){
 const p=personPicker,k=p.keys[i];p.key=i;
 if(k==='back')return back();
 if(k==='done')return jumpToNames();
 if(k==='swap'){fa=!fa;drawPersonKeys();return focusPerson()}
 editName(k==='clear'?'':k==='delete'?p.text.slice(0,-1):p.text+(k==='space'?' ':k))
}
function movePerson(dx,dy){
 const p=personPicker;
 if(p.key<0){
  if(dx<0)p.key=p.lastKey;
  else p.index+=dy+dx*10
 }else{
  let row=p.key<36?Math.floor(p.key/6):6+Math.floor((p.key-36)/3);
  let col=p.key<36?p.key%6:2*((p.key-36)%3);
  if(dx>0&&col>=(row<6?5:4)){p.key=-1;return focusPerson()}
  col=Math.max(0,Math.min(5,col+dx*(row<6?1:2)));
  row=Math.max(0,Math.min(7,row+dy));
  p.key=row<6?row*6+col:36+(row-6)*3+Math.floor(col/2)
 }
 focusPerson()
}
function cancelPerson(){
 clearTimeout(personPicker.timer);personPicker=null;
 modal='';overlay.hidden=true;overlay.innerHTML='';render()
}
async function choosePerson(index){
 const p=personPicker,seq=++p.seq;
 clearTimeout(p.timer);
 if(index){
  let [name,path]=p.items[index-1];
  if(!path){
   $('.personStatus').textContent='Finding '+name+'…';
   try{
    const rows=await findPeople(name);
    if(personPicker!==p||seq!==p.seq||modal!=='person')return;
    const exact=rows.filter(row=>personKey(row[0])===personKey(name));
    if(exact.length!==1){
     p.items=rows;p.index=1;p.text=name;
     return drawPeople(rows.length?'Choose a matching profile':'No profile · try a surname')
    }
    path=exact[0][1]
   }catch(_){if(personPicker===p&&seq===p.seq)drawPeople('Could not reach the site · try again');return}
  }
  credits[p.role]={name,path,next:path,pages:0,ids:new Set()}
 }else credits[p.role]=null;
 personPicker=null;updateFilters(4+p.role)
}
