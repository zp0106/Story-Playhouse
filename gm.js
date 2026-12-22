'use strict';
// Reusable, render-only module registry; never receives writable player state.
const gameGM=(()=>{
 const registry=new Map();let taps=0,last=-Infinity,unlocked=false;
 function register(id,provider){if(!registry.has(id)&&typeof provider==='function')registry.set(id,provider)}
 function modules(){return Array.from(registry.values(),fn=>fn())}
 function tap(now=Date.now()){if(unlocked)return true;if(now-last>1700)taps=0;last=now;if(++taps>=7){unlocked=true;return true}return false}
 function close(){unlocked=false;taps=0;last=-Infinity}
 function isOpen(){return unlocked}
 return {register,modules,tap,close,isOpen}
})();
gameGM.register('flowers',()=>({id:'flowers',name:'花卉美术验收',items:gardenCatalog.all.map(f=>({id:f.id,name:f.name,stages:['种子','发芽','长叶','花苞','开花'],preview:stage=>gardenArt.icon(f.id,stage)}))}));
