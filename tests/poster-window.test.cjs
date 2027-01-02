const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict'),test=require('node:test');
const read=f=>fs.readFileSync('app/'+f,'utf8');
const scripts=[...read('index.html').matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/min\.js$/.test(f)).map(read).join('\n');
test('Scrolling and catalog updates keep the posters that stay on screen',()=>{
 const w=new JSDOM(read('index.html'),{url:'https://example.test',runScripts:'outside-only',pretendToBeVisual:true}).window,d=w.document;
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.cancelAnimationFrame=()=>{};
 w.eval(scripts+'\n;window.run=code=>eval(code)');
 w.run("window.ids=Object.keys(films).slice(0,60);window.el=document.createElement('div');document.body.appendChild(el)");
 const draw=i=>w.run('posterWindow(el,ids,'+i+',10,35)'),cards=()=>[...w.el.children],acts=()=>cards().map(b=>b.dataset.act);
 const expected=start=>[...w.ids].slice(start,start+35).map((id,i)=>'card:'+(start+i)+':'+id);
 draw(0);assert.deepEqual(acts(),expected(0));const first=cards();
 draw(20);assert.deepEqual(acts(),expected(10));
 assert(first.slice(10).every((b,i)=>b===cards()[i]),'Cards still in the window must be the same elements');
 draw(0);assert.deepEqual(acts(),expected(0));assert.equal(cards()[12],first[12]);
 const now=cards();w.run('[ids[5],ids[6]]=[ids[6],ids[5]]');draw(0);
 assert.deepEqual(acts(),expected(0));assert.equal(cards()[4],now[4]);assert.notEqual(cards()[5],now[5]);assert.equal(cards()[7],now[7]);
 w.run("window.plain=artFor;artFor=id=>id===ids[12]?'art/new.webp':plain(id)");draw(20);
 assert.equal(cards()[3],now[13]);assert.notEqual(cards()[2],now[12]);assert.match(cards()[2].innerHTML,/art\/new\.webp/);draw(0);
 w.run('progress[ids[3]]={at:50,duration:100}');w.run('ids.length=20');draw(0);
 assert.equal(cards().length,20);w.close()
});
