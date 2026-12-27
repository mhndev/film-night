const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {indexedDB} = require('fake-indexeddb');
let now=1000;
const events={addEventListener(){}};
const released=[];
const context=vm.createContext({
 indexedDB, document:events,window:events,Date:{now:()=>now},URL:{
  revokeObjectURL:url=>released.push(url),
  createObjectURL:()=>{throw Error('Stale URL created')}
 }
});
const api=vm.runInContext(fs.readFileSync('app/artwork.js','utf8')+
 '\n;({posterCache,artworkCandidates,mazeImage,artworkKey,thumbnail,stopSeasonArt,setArtwork})',context);
const {posterCache:cache,artworkCandidates:choices}=api;
const poster='https://static.tvmaze.com/uploads/images/original_untouched/200/98.jpg';
const friends={imdb:'tt0108778',id:'25235',seasons:[{number:1,poster}]};
assert.equal(api.artworkKey(friends,0),'v4/25235/1');
assert.notEqual(api.artworkKey(friends,-1),api.artworkKey(friends,0));
const covers=new Set();
for(let number=1;number<=10;number++){
 const options=choices(friends,{number,poster});
 assert.equal(options[0].source,'TMDB');
 assert.equal(options[2].url,poster);
 covers.add(options[0].url)
}
assert.equal(covers.size,10);
assert.equal(choices({imdb:'tt0141842'},{number:1,poster})[0].source,'TVmaze');
assert.equal(choices({imdb:'tt99999999'},null)[0].source,'MetaHub');
assert.equal(choices({},{number:1,poster:'https://example.org/a.jpg'}).length,0);
assert.equal(api.mazeImage('https://static.tvmaze.com.bad/uploads/images/x.jpeg'),'');
assert.equal(choices({gallery:[{type:'poster',resolutions:{original:{width:950,height:1400,url:poster}}}]},{}).length,1);
assert.equal(choices({gallery:[{type:'poster',resolutions:{original:{width:950,height:1400,url:poster}}}]},null).length,0);
(async()=>{
 const mib=1024*1024;
 assert.equal(cache.limit,20*mib);
 const put=async key=>{now++;await cache.write(key,{size:8*mib},'TVmaze')};
 await put('a');await put('b');now++;
 assert.equal((await cache.read('a')).source,'TVmaze');
 await put('c');
 assert.equal(await cache.read('b'),undefined);
 assert.ok(await cache.read('a'));
 assert.ok(await cache.read('c'));
 await cache.write('c',{size:21*mib},'bad');
 assert.equal((await cache.read('c')).source,'TVmaze');
 await cache.write('a',new Blob(['abc']),'TMDB');
 assert.equal(await (await cache.read('a')).blob.text(),'abc');
 now+=31*86400000;
 assert.equal(await cache.read('a'),undefined);
 let aborted=false;
 context.session={controller:{abort(){aborted=true}},ready:new Map([[0,{src:'blob:test'}]])};
 vm.runInContext('artSession=session',context);
 api.stopSeasonArt();
 assert(aborted);assert.deepEqual(released,['blob:test']);
 api.setArtwork(context.session,1,{blob:{size:100}});
 assert.equal(context.session.ready.size,1);
 context.fetch=async(url,args)=>{
  assert.equal(args.credentials,'omit');assert.equal(args.referrerPolicy,'no-referrer');
  return {ok:true,headers:{get:()=>10*mib}}
 };
 await assert.rejects(api.thumbnail(poster,false,{}),/unavailable/);
 context.fetch=async()=>({ok:true,headers:{get:()=>null},blob:async()=>new Blob(['error'],{type:'text/html'})});
 await assert.rejects(api.thumbnail(poster,false,{}),/Invalid image/);
 console.log('Passed source ordering, ten distinct Friends covers, image validation, byte cap, expiry, eviction and cancellation');
})().catch(err=>{console.error(err);process.exitCode=1});
