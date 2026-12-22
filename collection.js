'use strict';
const playCollection=(()=>{
 const key='playhouse-friends-v1',kinds=['rabbit','tiger','monkey','dog'];let friends=[],found=[];const discoveryKey='playhouse-discovery-v080';const discoveryIds=['fish','hollow','chime','songbird'];
 try{const r=JSON.parse(localStorage.getItem(discoveryKey)||'[]');if(Array.isArray(r))found=discoveryIds.filter(k=>r.includes(k))}catch{}
 try{const r=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(r))friends=kinds.filter(k=>r.includes(k))}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(friends))}catch{}}
 function meet(kind){if(!kinds.includes(kind)||friends.includes(kind))return false;friends.push(kind);save();return true}
 function saveFound(){try{localStorage.setItem(discoveryKey,JSON.stringify(found))}catch{}}
 function discover(id){if(!discoveryIds.includes(id)||found.includes(id))return false;found.push(id);saveFound();return true}
 function reset(){friends=[];found=[];save();saveFound()}
 function markup(){const owned=princessWardrobe.get().unlocked;return '<section aria-label="隐藏发现图鉴"><div class="discovery-grid">'+discoveryIds.map(k=>'<div class="discovery-card '+(found.includes(k)?'discovery-owned':'discovery-locked')+'" role="img" aria-label="'+(found.includes(k)?exploration.entries[k].name+'，已发现':'未发现的秘密 · 第'+exploration.entries[k].level+'关')+'">'+exploration.icon(k)+'<span aria-hidden="true">'+(found.includes(k)?'★':'?')+'</span></div>').join('')+'</div></section><section aria-label="伙伴图鉴"><div class="collection-grid">'+kinds.map(k=>'<button class="collect-card" data-friend="'+k+'" aria-label="'+worldActors.names[k]+(friends.includes(k)?'':'，尚未认识')+'" '+(friends.includes(k)?'':'disabled')+'><svg viewBox="-63 -90 126 158" aria-hidden="true">'+animal(k,0,0,1).replace(/ role="button" tabindex="0" aria-label="[^"]+"/,'')+'</svg><span aria-hidden="true">'+(friends.includes(k)?'★':'?')+'</span></button>').join('')+'</div></section><section aria-label="服饰收藏"><div class="collection-items">'+Object.keys(princessWardrobe.items).filter(k=>k!=='none').map(k=>'<div class="collection-item '+(owned.includes(k)?'':'locked')+'" role="img" aria-label="'+princessWardrobe.items[k].name+(owned.includes(k)?'，已获得':'，未获得')+'">'+princessWardrobe.thumbnail(k)+'<span aria-hidden="true">'+(owned.includes(k)?'✓':'🔒')+'</span></div>').join('')+'</div></section>'}
 return {get:()=>friends.slice(),meet,reset,markup,discover,has:id=>found.includes(id),discoveries:()=>found.slice()};
})();
