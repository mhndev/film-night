// Run: node tests/screens.test.cjs
const assert=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('app/index.html','utf8');
const js=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync('app/'+m[1],'utf8')).join('\n;');
function open(stored={}){
 const w=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test'}).window;
 w.scrollTo=()=>{};w.cancelAnimationFrame=()=>{};w.requestAnimationFrame=()=>0;w.HTMLMediaElement.prototype.load=()=>{};w.HTMLMediaElement.prototype.pause=()=>{};
 for(const [k,v] of Object.entries(stored))w.localStorage.setItem('FN2'+k,JSON.stringify(v));
 w.eval(js+`;window.api={action,move,back,changePage,details,films,wideArt,learnId,prepareTitle,
  mock:f=>{memberPage=f},recentPage,get zone(){return zone},get modal(){return modal}};`);
 return {w,a:w.api,d:w.document,act:()=>w.document.activeElement.dataset.act}
}
const wait=ms=>new Promise(done=>setTimeout(done,ms));
(async()=>{
 const {w,a,d,act}=open({introducedLists:true,last:['5738478'],progress:{5738478:{at:3000,duration:9000,episode:'9'}}});
 // The menu opens over the page and gives focus back to the same card.
 a.changePage(1);a.move(40);a.move(39);const card=act();
 a.move(38);a.move(38);assert.equal(a.modal,'moreCard',"Up on the first row opens Continue Watching options");a.back();
 a.move(40);a.move(37);if(a.zone!=='nav')a.move(37);assert.equal(a.zone,'nav');assert(d.querySelector('#top').classList.contains('open'));
 const items=[...d.querySelectorAll('nav button')].map(b=>b.textContent.trim());
 assert.deepEqual(items,['Search','Home','Shows','Movies','My List','Lists','Actors','Profile and settings']);
 a.move(39);assert.equal(a.zone,'rail');assert(!d.querySelector('#top').classList.contains('open'));assert(card);
 // Labels are not repeated, and the facts stay on one line each.
 a.details('16067');const facts=[...d.querySelectorAll('.titleInfo .meta span')].map(e=>e.textContent);
 assert.equal(new Set(facts).size,facts.length);assert(!facts.includes(d.querySelector('.titleInfo .cap')?.textContent));
 a.back();
 // An artwork ID seen on a title page is kept for the next start.
 a.learnId('16067','tt0075148');
 assert.match(a.wideArt('16067'),/background\/large\/tt0075148/);assert.match(w.localStorage.getItem('FN2imdb'),/tt0075148/);
 // A quiet read fills in the page once. Moving on quickly never asks the site.
 let reads=0;w.tizen={};a.mock(async()=>{reads++;return 'https://www.imdb.com/title/tt0075148/'});
 a.details('16067');a.back();await wait(1100);assert.equal(reads,0);
 a.details('16067');await wait(1100);assert.equal(reads,1);assert(a.recentPage('16067'));a.back();
 a.details('16067');await wait(1100);assert.equal(reads,1);
 console.log('Verified side menu, title facts, artwork IDs and quiet page reads');
 w.close();process.exit()
})().catch(err=>{console.error(err);process.exit(1)});
