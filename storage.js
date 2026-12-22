'use strict';
// GM test sessions use only sessionStorage with an isolated prefix. Never read or write the normal player's save.
const gameStore=(()=>{
 let sandbox=false;try{sandbox=new URLSearchParams(window.location.search).get('gmtest')==='1'}catch{}
 let native=null;try{native=sandbox?window.sessionStorage:window.localStorage}catch{}
 const memory=new Map(),prefix=sandbox?'playhouse-gm110:':'';
 function getItem(k){try{return native?native.getItem(prefix+k):memory.get(k)||null}catch{return memory.get(k)||null}}
 function setItem(k,v){v=String(v);memory.set(k,v);try{native?.setItem(prefix+k,v)}catch{}}
 function removeItem(k){memory.delete(k);try{native?.removeItem(prefix+k)}catch{}}
 return {sandbox,getItem,setItem,removeItem};
})();
