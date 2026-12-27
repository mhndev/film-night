// Export only the reviewed, packaged catalog. Never read a TV session or a website.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['library','core','catalog','feeds','franchises','collections','discovery']
 .map(n=>fs.readFileSync(path.join(__dirname,'..','app',n+'.js'),'utf8')).join('\n');
const data=vm.runInNewContext(source+'\n;({films,shelves,filmFamilies,familyKeys,titleAliases})',{
 site:'https://lisa.andrei-tarkovsky.net',document:{addEventListener(){}}
},{timeout:2000});
const entries=Object.values(data.films).map(f=>({
 id:f.id,title:f.name,kind:f.kind,year:String(f.year||''),overview:f.desc||'',rating:Number(f.rating)||0,
 fa:f.fa||'',path:f.path,art:f.remote?f.image||'':'art/'+f.id+'.webp',aliases:[f.fa,...(data.titleAliases[f.id]||[])].filter(Boolean)
}));
const rows=Object.entries(data.shelves).map(([name,ids])=>({name,ids}));
const families=data.filmFamilies.map(({name,ids})=>({name,ids}));
if([...rows,...families].some(r=>r.ids.some(id=>!data.films[id])))throw Error('Unknown title ID');
process.stdout.write(JSON.stringify({entries,rows,families,keys:data.familyKeys,aliases:data.titleAliases}));
