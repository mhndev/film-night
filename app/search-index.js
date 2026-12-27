'use strict';
// Starter data for public builds. Actor credits are indexed automatically.
// scripts/search-index.py generates the full, personal-use Samsung index locally.
const popularTitles={
 film:[
  ['tt0111161','The Shawshank Redemption',1994,9.3,[8],'','9217'],
  ['tt1375666','Inception',2010,8.8,[2,17,19],'','19875'],
  ['tt1211837','Doctor Strange',2016,7.5,[1,2,10],'','33242'],
  ['tt0360486','Constantine',2005,7,[1,10,12],'','24653']
 ],
 series:[
  ['tt3489184','Constantine',2014,7.5,[8,10,12],'']
 ]
};
// Register reviewed alternate names alongside actor credits so exact aliases
// keep their priority over partial titles in this smaller catalog.
for(const id of Object.keys(titleAliases)){
 const f=films[id];
 if(!f||!f.year||popularTitles[f.kind].some(row=>row[6]===id))continue;
 popularTitles[f.kind].push([creditArtwork[id]||null,f.name,Number(f.year),f.rating||0,f.genres||[],'',id])
}
