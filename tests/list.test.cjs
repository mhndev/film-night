const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
let w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};const js=['library.js','vault.js','platform.js','adapter.js','core.js','playback.js','options.js','catalog.js','sync.js','titles.js','artwork.js','series.js','feeds.js','people.js','stars.js','actors.js','franchises.js','collection-index.js','collections.js','discovery.js','search-index.js','viewers.js','watching.js','screens.js','qr.js','together.js','launch.js'].map(read).join('\n');
const act=()=>d.activeElement.dataset.act;
const keys=(...kk)=>kk.forEach(k=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{bubbles:true,keyCode:k})));
const first='5738478',second='33164',series='863423';
const lists={watch:new Set([second]),favorite:new Set([series]),watched:new Set(['25023'])};
let offline=false,stale=false,fail=false,miss=false,posts=[];
w.localStorage.setItem('FN2saved',JSON.stringify([first]));
w.localStorage.setItem('FN2introducedLists','true');
const page=()=>'<button id="favoriteListBtn"></button>'+['film','series'].map(kind=>'<div id="'+kind+'List">'+Object.entries(lists).map(([k,set])=>[...set].filter(id=>(id===series)===(kind==='series')).map(id=>'<div class="ty-compact-list '+k+'List"><a href="/post/'+kind+'/'+id+'/test-title/"><img data-src="/poster.jpg"></a></div>').join('')).join('')+'</div>').join('');
w.readPage=async path=>{
 if(offline)throw Error('offline');
 if(path==='/user/watchlist/')return stale?'<html></html>':page();
 let id=path.split('/')[3];return Object.entries(lists).map(([k,list])=>'<button class="watchlist '+(list.has(id)?'btn-warning':'btn-gray')+'" value="'+id+'" value2="'+k+'"></button>').join('');
};
w.toggle=async path=>{
 let [,id,kind]=path.match(/^\/json\/userWatchlist\/(\d+)\/(watch|favorite)\/$/);posts.push(path);
 if(fail)return;
 if(lists[kind].has(id))lists[kind].delete(id);else lists[kind].add(id);
 if(miss)throw Error('lost');
};
w.eval(js+`\nmemberPage=window.readPage;request=window.toggle;window.api={action,changePage,syncLists,details,clearListCache,get list(){return [saved.join(),favorites.join()]},get status(){return listStatus}};`);
const api=w.api;
(async()=>{
 await api.syncLists();assert.equal(api.list[0],second+','+first);assert.equal(api.list[1],series);assert.equal(posts.length,1);
 lists.watch.delete(first);await api.syncLists();assert.equal(api.list[0],second);assert.equal(posts.length,1);
 api.changePage(4);assert.equal(act(),'listTab:0');keys(39);assert.equal(act(),'listTab:1');keys(40);assert(act().endsWith(series));keys(13,39,39);assert.equal(act(),'favorite:'+series);
 await api.action(act());assert.equal(api.list[1],'');assert.equal(d.activeElement.textContent,'Favorite');keys(10009);assert.equal(act(),'listTab:1');
 keys(37,13,13,39,39);assert.equal(act(),'favorite:'+second);
 miss=true;await Promise.all([api.action(act()),api.action(act())]);miss=false;assert.equal(api.list[1],second);assert.equal(api.list[0],second);assert.equal(posts.length,3);
 lists.favorite.delete(second);await api.action(act());assert.equal(posts.length,3);assert.equal(api.list[1],'');
 fail=true;await api.action('save:'+second);assert.equal(api.list[0],second);assert(api.status.includes('unconfirmed'));fail=false;
 await api.action('save:'+second);assert.equal(api.list[0],'');await api.action('save:'+second);assert.equal(api.list[0],second);
 offline=true;await api.syncLists();assert.equal(api.list[0],second);offline=false;stale=true;await api.syncLists();assert.equal(api.list[0],second);stale=false;
 keys(10009,10009);api.changePage(1);api.action('info:'+first);keys(39,39);assert.equal(act(),'favorite:'+first);await api.action(act());assert.equal(api.list[1],first);
 assert.equal(lists.watched.size,1);api.clearListCache();assert.equal(api.list.join(''),'');assert(lists.favorite.has(first));console.log('Pass: one-time merge, TV controls, watch, favorite, series, stale state, double-press, lost response, offline cache, sign-out.');
})().catch(err=>{process.exitCode=1;console.error(err)}).finally(()=>w.close());
