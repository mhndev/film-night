const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only'});
let w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};const js=['library.js','vault.js','platform.js','adapter.js','core.js','playback.js','options.js','catalog.js','sync.js','titles.js','artwork.js','series.js','feeds.js','people.js','stars.js','actors.js','franchises.js','collection-index.js','collections.js','discovery.js','search-index.js','viewers.js','watching.js','screens.js','qr.js','together.js','launch.js'].map(read).join('\n');
w.eval(js+'\nwindow.api={catalogEntries,login,findViewers,mediaSource,action,needsCookie,needsLogin,details};');
const act=()=>d.activeElement.dataset.act;
const keys=(...kk)=>kk.forEach(k=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode:k})));
// The first row is featured films. Its focused card fills the backdrop.
assert(act().startsWith('card:0-0:'));assert.equal(d.querySelector('#info h1').textContent,d.activeElement.getAttribute('aria-label'));
const first=act();keys(37);assert.equal(act(),'page:1');assert(d.querySelector('#top.open'));keys(39);assert.equal(act(),first);assert(!d.querySelector('#top.open'));
keys(39);const second=act();keys(38);assert.equal(act(),'page:1');keys(10009);assert.equal(d.querySelector('#overlay h2').textContent,'Leave Film Night?');keys(13,39);assert.equal(act(),second);
keys(13);assert.equal(act(),second.replace(/card:[^:]+/,'play'));keys(39);assert.equal(d.activeElement.textContent,'My List');
// More like this keeps its own way back.
keys(40);const related=act();assert(related.startsWith('related:'));keys(13);assert.equal(act(),related.replace('related','play'));keys(10009);assert.equal(act(),related);
keys(38);assert(act().startsWith('play:'));keys(10009);assert.equal(act(),second);keys(10009,38,13);assert.equal(act(),'key:A');keys(13);assert.equal(d.querySelector('.query span').textContent,'A');
const a=w.api;
a.login();keys(13);assert.equal(d.activeElement.type,'text');keys(13,13);assert.equal(d.activeElement.type,'password');keys(13);assert.equal(act(),'submit');keys(10009);
assert(a.needsCookie('<script>setCookie()</script>'));assert(a.needsLogin('<input name="password">'));
assert.equal(a.findViewers('"/stream/23/45/?h=1080&amp;lang=original"','45')[0].h,1080);
assert.equal(a.mediaSource('<video src="/film.mp4"></video>','https://example.test/'),'https://example.test/film.mp4');
assert.equal(a.mediaSource('player.loadSource("https://example.test/film.m3u8?quality=1")','https://example.test/'),'https://example.test/film.m3u8?quality=1');
let found=a.catalogEntries('<a href="/post/film/54321/the-test/"><img data-src="/a.webp" alt="The Test (2024)"></a><a href="/post/film/54321/the-test/">Test</a><a href="https://invalid.example/post/film/22/test/">No</a><script>window.oops=1</script>');
assert.equal(found.length,1);assert.equal(found[0].name,"The Test");assert.equal(found[0].image,"https://lisa.andrei-tarkovsky.net/a.webp");assert.equal(found[0].year,'2024');assert.equal(w.oops,undefined);
console.log("Site search parsing, filtering and duplicate removal passed");
console.log('Remote navigation, My List, search, login focus, display cookie, login form and synthetic MP4/HLS links passed');w.close();
