const fs=require('node:fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const env=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=env.window,d=w.document;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
const js=[...d.scripts].map(s=>s.getAttribute('src')).filter(x=>x!=='hls.min.js').map(read).join('\n');
w.eval(js+`
window.api={films,shelves,feedNames,move,changePage,action,go,render,publishFeed,restoreOrder,
 get view(){return result.join()},get order(){return showOrder},get rows(){return rows}}
`);
const a=w.api,act=()=>d.activeElement.dataset.act;
for(const [id,rating,year,name] of [['1',6,'2022','Zoo'],['2',9,'1999','B'],['3',undefined,'','A'],['4',8,'2024','Flow']])
 a.films[id]={kind:'series',name,year,rating,id,votes:100-Number(id),remote:true};
for(const name of a.feedNames)a.shelves[name]=['1','2','3','4'];
a.render();
for(const name of a.feedNames)assert.equal(a.rows.find(r=>r.name===name).ids.join(),name==='Iranian series'?'1,2,3,4':'2,4,1,3');
a.changePage(2);a.move(39);assert.equal(a.view,'2,4,1,3');
a.action(act());assert.equal(act(),'sortBy:0');a.move(40);a.action(act());assert.equal(a.view,'4,1,2,3');
a.restoreOrder();assert.equal(a.order,1);assert.equal(JSON.parse(w.localStorage.getItem('FN2showOrder')),'newest');
a.move(39);assert.equal(a.view,'4,1,2,3');
for(const [i,ids] of [[2,'2,1,4,3'],[3,'3,2,4,1'],[4,'1,2,3,4'],[0,'2,4,1,3']]){
 a.action('sortShows');a.action('sortBy:'+i);assert.equal(a.view,ids)
}
a.go('grid',1);a.films['5']={id:'5',kind:'series',name:'Later',rating:10,remote:true};
a.shelves['New series'].push('5');a.publishFeed('New series');
assert.equal(a.view,'5,2,4,1,3');assert(act().endsWith(':4'));
a.changePage(1);a.go('rail',0,a.rows.findIndex(r=>r.name==='New series'));a.move(37);
assert.equal(act(),'sortBy:0');a.move(40);a.action(act());assert.equal(a.order,1);
assert.equal(a.shelves['New series'].join(),'1,2,3,4,5');
console.log('Verified Home and Shows orders, unknown values last, source order, persistence, shortcuts and paging focus');
w.close();
