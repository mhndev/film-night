'use strict';
// Store an authenticated ciphertext and an app-scoped, non-exportable Web Crypto key.
// A read-back verifies persistence before telling the viewer that sign-in is saved.
const vault=(()=>{
 const coder=new TextEncoder(),context=coder.encode('FilmNight:v1:https://lisa.andrei-tarkovsky.net');
 let db;
 function open(){
  if(!db)db=new Promise((resolve,reject)=>{
   let r=indexedDB.open('FilmNightPrivate',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('session');
   r.onsuccess=()=>resolve(r.result);
   r.onerror=r.onblocked=()=>reject(Error('Storage unavailable'));
  });
  return db;
 }
 async function entry(method,value){
  let d=await open();
  return new Promise((ok,fail)=>{
   let tx=d.transaction('session',method==='get'?'readonly':'readwrite'),o=tx.objectStore('session');
   let r=method==='put'?o.put(value,'login'):o[method]('login');
   tx.oncomplete=()=>ok(r.result);tx.onabort=tx.onerror=()=>fail(Error('Storage unavailable'));
  });
 }
 async function retrieve(){
  const item=await entry('get');
  if(!item)return null;
  let bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:item.iv,additionalData:context},item.key,item.payload);
  try{
   let pair=JSON.parse(new TextDecoder().decode(bytes));
   if(!Array.isArray(pair)||pair.length!==2||!pair.every(s=>typeof s==='string'&&s.length))throw Error('Invalid data');
   return pair;
  }finally{new Uint8Array(bytes).fill(0)}
 }
 async function put(pair){
  let key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  let iv=crypto.getRandomValues(new Uint8Array(12)),bytes=coder.encode(JSON.stringify(pair));
  try{
   let payload=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context},key,bytes);
   await entry('put',{key,iv,payload});
   let check=await retrieve();
   if(!check||check[0]!==pair[0]||check[1]!==pair[1])throw Error('Storage unavailable');
  }finally{bytes.fill(0)}
 }
 return {get:retrieve,put,clear:()=>entry('delete')};
})();
