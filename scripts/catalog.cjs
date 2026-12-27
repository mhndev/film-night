// Export only the reviewed, packaged catalog. Never read a TV session or a website.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['library','core','catalog','feeds','franchises','collections','discovery','stars']
 .map(n=>fs.readFileSync(path.join(__dirname,'..','app',n+'.js'),'utf8')).join('\n');
const data=vm.runInNewContext(source+'\n;({films,shelves,filmFamilies,mixedFamilies,collectionArt,familyKeys,titleAliases,featuredActors,actorCatalog,actorPosters})',{
 site:'https://lisa.andrei-tarkovsky.net',document:{addEventListener(){}}
},{timeout:2000});
const entries=Object.values(data.films).map(f=>({
 id:f.id,title:f.name,kind:f.kind,year:String(f.year||''),overview:f.desc||'',rating:Number(f.rating)||0,
 fa:f.fa||'',path:f.path,art:data.collectionArt[f.id]?'https://image.tmdb.org/t/p/w500/'+data.collectionArt[f.id]:f.remote?f.image||'':'art/'+f.id+'.webp',aliases:[f.fa,...(data.titleAliases[f.id]||[])].filter(Boolean)
}));
const rows=Object.entries(data.shelves).map(([name,ids])=>({name,ids}));
const families=data.filmFamilies.concat(data.mixedFamilies).map(({name,ids})=>({name,ids}));
if([...rows,...families].some(r=>r.ids.some(id=>!data.films[id])))throw Error('Unknown title ID');
const actorEntries=Object.values(data.actorCatalog).map(f=>({
 id:f.id,title:f.name,kind:f.kind,year:f.year,overview:'',path:f.path,rating:Number(f.rating)||0,aliases:[],
 art:data.actorPosters[f.id]?'https://image.tmdb.org/t/p/w500/'+data.actorPosters[f.id]:f.image||''
}));
process.stdout.write(JSON.stringify({actors:data.featuredActors,actorEntries,entries,rows,families,keys:data.familyKeys,aliases:data.titleAliases}));
