'use strict';
// Site IDs distinguish editions with identical names. Each list is in release order.
// Search pages omit some chapters and may replace the cached score and artwork.
const filmFamilies=[],familyById=new Map();
function filmFamily(name,aliases,entries){
 const family={name,aliases:aliases.map(words),ids:entries.map(e=>String(e[0]))};
 filmFamilies.push(family);
 for(const [number,title,year,rating,art,summary] of entries){
  const id=String(number);
  const slug=words(title.replace(/'/g,'')).replace(/ /g,'-');
  if(!films[id])films[id]={id,name:title,kind:'film',year:String(year),rating,remote:true,
   path:'/post/film/'+id+'/'+slug+'/',image:site+'/img/236-346/'+art+'.jpg.webp',category:'Movie'};
  films[id].rating ||= rating;
  if(summary)films[id].desc ||= summary;
  familyById.set(id,family)
 }
}
filmFamily('Rocky',['Rocky','راکی'],[
 [16067,'Rocky',1976,8.1,'092eca0ba9d44534abdbe0824dddc882','A Philadelphia boxer gets one shot at the heavyweight champion. For Rocky, the real test is whether he can go the distance.'],
 [27997,'Rocky II',1979,7.3,'238b82ea9cf6c6b55abd2a2fff6d7892','Rocky tries to build a life outside the ring while Apollo Creed pushes for a rematch.'],
 [27996,'Rocky III',1982,6.9,'ab98760b0de82b2c9b38cb00f4f65cf3','A hungry challenger shakes Rocky’s confidence. To get it back, he turns to his former rival.'],
 [27999,'Rocky IV',1985,6.9,'a5ef64c40d8b4be29fd234e47f7803be','A devastating exhibition fight takes Rocky to the Soviet Union to face Ivan Drago.'],
 [27995,'Rocky V',1990,5.4,'d0cedf2078c3cf7c00e85db8b1b8e9c8','Back in Philadelphia, Rocky takes a young fighter under his wing while his son struggles to get his attention.'],
 [27998,'Rocky Balboa',2006,7.1,'3399485b7cd2156563505fb741a484b6','Years after retiring, Rocky steps back into training for an exhibition against the reigning champion.']
]);
filmFamily('The Dark Knight',['Batman','Dark Knight','The Dark Knight','بتمن'],[
 [14770,'Batman Begins',2005,8.2,'83d5f90f8854ed9ed8ac09b9025ca22e','Bruce Wayne returns to Gotham to confront the people who control the city through fear.'],
 [19848,'The Dark Knight',2008,9.1,'14d66acc432a10701debf508b76eee94','Batman finds an ally in Gotham’s new district attorney just as the Joker puts the city to the test.'],
 [18701,'The Dark Knight Rises',2012,8.4,'4dc6dd1e9dfc5396be30c93a88cbc841','Eight years after Batman disappeared, Bane forces Bruce Wayne to return to a city under siege.']
]);
filmFamily('The Godfather',['Godfather','The Godfather'],[
 [8759,'The Godfather',1972,9.2],[8922,'The Godfather Part II',1974,9],[21728,'The Godfather Part III',1990,7.5,'5a0fdce938dcc85f5f5309f26d414663']
]);
filmFamily('The Lord of the Rings',['The Lord of the Rings','Lord of the Rings','LOTR'],[
 [15068,'The Lord of the Rings: The Fellowship of the Ring',2001,8.9],
 [15170,'The Lord of the Rings: The Two Towers',2002,8.8,'1e6d55656ea29183e7585d1f86a287b8'],
 [15231,'The Lord of the Rings: The Return of the King',2003,9]
]);
filmFamily('John Wick',['John Wick'],[
 [19931,'John Wick',2014,7.5,'8c1374de1ff0e57447981ce11d3198dc'],
 [33343,'John Wick: Chapter 2',2017,7.4,'8b8ce103bb10b42d2041aa14589ba66f'],
 [2475869,'John Wick: Chapter 3 - Parabellum',2019,7.4,'c7206796ff1fdee7d38d98c15c677f5c'],
 [5690385,'John Wick: Chapter 4',2023,7.6,'e2e0a555d12ecb4804fc1ed149ca203d']
]);
filmFamily('The Matrix',['The Matrix','Matrix'],[
 [21236,'The Matrix',1999,8.7,'c449d44a502cd487c2601af2fbdda183'],
 [21239,'The Matrix Reloaded',2003,7.2,'e85a3f94771d8b05c969583fba82aa49'],
 [25266,'The Matrix Revolutions',2003,6.8,'42285bc30a1a70404b8cb7b0bb5eee6a'],
 [5687249,'The Matrix Resurrections',2021,5.6,'8c3e1d6303bb6c51ebbc30677e5472d8']
]);
filmFamily('Toy Story',['Toy Story'],[
 [25488,'Toy Story',1995,8.3,'8362101d7bc05838ff50918cb78c065d'],
 [25491,'Toy Story 2',1999,7.9,'10dada790c4aed63565d3eef3303a046'],
 [25492,'Toy Story 3',2010,8.3,'741466391ef6e964be1cc1d147b1ed8f'],
 [1832104,'Toy Story 4',2019,7.6,'66fa10c98d10ceb3337503aae3394d18'],
 [5737353,'Toy Story 5',2026,7.3,'e3155c7fbf1a30cbdda59f50101dfc8f']
]);
filmFamily('Harry Potter',['Harry Potter','هری پاتر'],[
 [13681,"Harry Potter and the Sorcerer's Stone",2001,7.7,'b23fd9ecc27cbb979acbc56057e6b491'],
 [14731,'Harry Potter and the Chamber of Secrets',2002,7.5,'d4ac70fcd30271fd92965fb05fd4a843'],
 [22382,'Harry Potter and the Prisoner of Azkaban',2004,8,'2a84fab6dc483996b6b3b1ff813c51d4'],
 [22386,'Harry Potter and the Goblet of Fire',2005,7.7,'6426aeb6e6324aca3070a045de81a604'],
 [22540,'Harry Potter and the Order of the Phoenix',2007,7.5,'48cb201801a93b85acd0dd3b674ead8a'],
 [22543,'Harry Potter and the Half-Blood Prince',2009,7.6,'f429f3dd9152c670146f0457e30defa6'],
 [22333,'Harry Potter and the Deathly Hallows: Part 1',2010,7.7,'932f5e45eec4f21bf61e191fb98d4f68'],
 [22336,'Harry Potter and the Deathly Hallows: Part 2',2011,8.1,'8ae8ca6ccc07d25f0af68e98372d0b76']
]);

// A direct collection query also finds installments with different names.
// Use exact aliases for this promotion so longer, specific queries still work.
function familyHits(term){
 const key=words(term);
 for(const family of filmFamilies){
  for(const alias of family.aliases){
   if(key===alias)return family.ids;
   if(key.startsWith(alias+' ')){
    const n=key.slice(alias.length+1).match(/^(?:part |chapter )?([1-9])$/);
    if(n&&family.ids[n[1]-1])return [family.ids[n[1]-1]]
   }
  }
  const exact=family.ids.find(id=>words(films[id].name)===key);
  if(exact)return [exact]
 }
 return []
}
// Group other numbered films only when the loaded catalog has an unambiguous
// original and distinct, chronologically consistent sequels.
function numberedFilm(f){
 const match=f.name.match(/^(.+?)\s+(?:(?:part|chapter)\s+)?(II|III|IV|V|VI|VII|VIII|IX|X|[2-9]|10)(?:\s*[:–-].*)?$/i);
 if(!match)return {root:f.name,n:1};
 const n=Number(match[2])||['','','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(match[2].toUpperCase());
 return {root:match[1].replace(/:$/,''),n}
}
function collectionFor(id){
 if(familyById.has(id))return familyById.get(id);
 const film=films[id];
 if(film.kind!=='film'||!film.year)return;
 const {root}=numberedFilm(film),key=words(root);
 if(key.length<3)return;
 const parts=[];
 for(const item of Object.values(films)){
  if(item.kind!=='film'||!item.year||familyById.has(item.id)||!item.name.toLowerCase().startsWith(root.toLowerCase()))continue;
  const {root:title,n}=numberedFilm(item);
  if(words(title)!==key)continue;
  if(parts[n])return;
  parts[n]=item.id
 }
 const ids=parts.filter(Boolean);
 if(parts[1]&&parts[2]&&ids.length>=2&&ids.includes(id)&&ids.every((v,i)=>!i||+films[v].year>=+films[ids[i-1]].year))return {name:root,ids}
}

function familyStrip(family,id){
 const compact=family.ids.length<=3;
 const cards=family.ids.map((v,index)=>{
  const f=films[v];
  const art='<img src="'+safe(artFor(v))+'" alt="" data-film="'+v+'">';
  return button('chapter:'+v,art+'<b>'+(index+1)+'</b><span>'+(compact?'<strong>'+safe(f.name)+'</strong>':'')+safe(f.year)+'</span>',
   'chapter'+(v===id?' current':''),f.name+' ('+f.year+')')
 }).join('');
 return '<section class="family'+(compact?' compact':'')+'"><h2>In this collection<small>Release order</small></h2><div class="chapterWindow"><div class="chapters">'+cards+'</div></div></section>'
}
function positionChapter(){
 const cards=$$('.chapter');
 if(!cards.length)return;
 const active=cards.findIndex(b=>b===document.activeElement);
 const current=cards.findIndex(b=>b.classList.contains('current'));
 const selected=active<0?current:active;
 const start=Math.max(0,Math.min(selected-3,cards.length-8));
 $('.saga').classList.toggle('choosing',active>=0);
 $('.chapters').style.transform='translateX('+(-start*9.25)+'vw)';
 $('.family small').textContent=active<0?'Release order':films[cards[active].dataset.act.split(':')[1]].name
}
function moveChapter(dx,dy){
 const buttons=$$('#overlay button:not(:disabled)'),first=buttons.findIndex(b=>b.classList.contains('chapter'));
 if(mx<first){
  if(dy>0){
   const current=buttons.findIndex(b=>b.classList.contains('current'));
   mx=current<buttons.length-1?current+1:current-1
  }else mx=Math.max(0,Math.min(first-1,mx+dx))
 }else mx=dy<0?0:Math.max(first,Math.min(buttons.length-1,mx+dx));
 position()
}
