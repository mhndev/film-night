'use strict';
// A small QR code for the invitation link: version 5, level L, up to 106 characters.
function qrCells(text){
 const bytes=new TextEncoder().encode(text),size=37,dataSize=108,checks=26;
 if(bytes.length>106)return null;
 const bits=[],put=(value,n)=>{for(let i=n-1;i>=0;i--)bits.push(value>>i&1)};
 put(4,4);put(bytes.length,8);for(const b of bytes)put(b,8);
 put(0,Math.min(4,dataSize*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let pad=0xec;data.length<dataSize;pad^=0xec^0x11)data.push(pad);
 // Reed-Solomon check bytes
 const exp=[],log=[];for(let i=0,v=1;i<255;i++){exp[i]=v;log[v]=i;v=v<<1^(v&128?0x11d:0)}
 const times=(a,b)=>a&&b?exp[(log[a]+log[b])%255]:0;
 let poly=[1];for(let i=0;i<checks;i++){const next=[...poly,0];poly.forEach((v,j)=>next[j+1]^=times(v,exp[i]));poly=next}
 const rest=[...data,...Array(checks).fill(0)];
 for(let i=0;i<dataSize;i++){const lead=rest[i];if(lead)poly.forEach((v,j)=>rest[i+j]^=times(v,lead))}
 const stream=[...data,...rest.slice(dataSize)].flatMap(b=>[7,6,5,4,3,2,1,0].map(i=>b>>i&1));
 const cells=Array.from({length:size},()=>Array(size).fill(null)),set=(r,c,v)=>{if(r>=0&&c>=0&&r<size&&c<size)cells[r][c]=+v};
 for(const [r,c] of [[0,0],[0,size-7],[size-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){
  const edge=Math.max(Math.abs(y-3),Math.abs(x-3));set(r+y,c+x,edge!==2&&edge<4)
 }
 for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(30+y,30+x,Math.max(Math.abs(y),Math.abs(x))!==1);
 for(let i=8;i<size-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 // Level L with mask 0
 const format=0x77c4,bit=i=>format>>i&1;
 for(let i=0;i<15;i++){
  if(i<6)set(i,8,bit(i));else if(i<8)set(i+1,8,bit(i));else set(size-15+i,8,bit(i));
  if(i<8)set(8,size-1-i,bit(i));else if(i<9)set(8,7,bit(i));else set(8,14-i,bit(i))
 }
 set(size-8,8,1);
 let at=0,up=true;
 for(let c=size-1;c>0;c-=2){
  if(c===6)c--;
  for(let n=0;n<size;n++){
   const r=up?size-1-n:n;
   for(const x of [c,c-1])if(cells[r][x]===null)cells[r][x]=(stream[at++]||0)^((r+x)%2===0?1:0)
  }
  up=!up
 }
 return cells
}
function qrPicture(text){
 const cells=qrCells(text);
 if(!cells)return '';
 const path=cells.flatMap((row,r)=>row.map((v,c)=>v?'M'+(c+4)+' '+(r+4)+'h1v1h-1z':'')).join('');
 return '<svg class="qr" viewBox="0 0 45 45" shape-rendering="crispEdges" role="img" aria-label="QR code for the invitation"><path fill="#fff" d="M0 0h45v45H0z"/><path fill="#000" d="'+path+'"/></svg>'
}
