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

// Wardrobe inspector: immutable preview values, even for unearned items.
function gmDoll(e){return '<svg viewBox="-51 -107 102 173" aria-hidden="true">'+princessWardrobe.render(0,0,1,e).replace(/ role="button" tabindex="0" aria-label="[^"]+"/,'')+'</svg>'}
gameGM.register('wardrobe',()=>({id:'wardrobe',name:'服装混搭验收',kind:'wardrobe',slots:princessWardrobe.slots,items:Object.keys(princessWardrobe.items).map(id=>({id,slot:princessWardrobe.items[id].slot,name:princessWardrobe.items[id].name,stages:['上身'],preview:()=>gmDoll({...princessWardrobe.get().equipped,[princessWardrobe.items[id].slot]:id})}))}));

gameGM.register('testing',()=>({id:'testing',name:'游戏测试台',kind:'testing',items:[]}));
