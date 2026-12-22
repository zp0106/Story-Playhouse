'use strict';
// Stable anchors and interchangeable paper-doll layers; no scene-specific costume copies.
const princessWardrobe=(()=>{
 const key='playhouse-princess-v1';
 const outfits={
  rose:{name:'日常玫瑰裙',dress:'#e597aa',shade:'#c56f91',collar:'#f9e5c5',shoe:'#ad6c90',gem:'#ca7695'},
  mint:{name:'雨后公主裙',dress:'#80bca8',shade:'#559c8c',collar:'#f9ebc7',shoe:'#547c7e',gem:'#6eaa96'}
 };
 let v={outfit:'rose',unlocked:['rose']};try{const d=JSON.parse(localStorage.getItem(key)||'null');if(d){v.unlocked=['rose',...Array.from(new Set((d.unlocked||[]).filter(k=>k!=='rose'&&outfits[k])))];if(v.unlocked.includes(d.outfit))v.outfit=d.outfit}}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
 function get(){return {outfit:v.outfit,unlocked:v.unlocked.slice()}}
 function equip(id){if(!v.unlocked.includes(id)||!outfits[id])return false;v.outfit=id;save();return true}
 function reward(id){if(outfits[id]&&!v.unlocked.includes(id)){v.unlocked.push(id);save();return true}return false}
 // Feet near baseline Y=55, torso/neck fixed. Every layer shares anchors and inherits actor movement.
 function render(x,y,s=1,id=v.outfit){
  const o=outfits[id]||outfits.rose;
  const S='#4e5960',skin='#f5d7b7',hair='#936a59';
  const body='<g stroke="'+S+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+
  '<g data-layer="hair-back"><path d="M-28-34Q-44-57-27-76Q-12-91 6-85Q28-88 33-62L34-11Q24 2 15-9L-15-9Q-40 4-33-12Z" fill="'+hair+'"/></g>'+
  '<g data-layer="legs" fill="'+skin+'"><path d="M-14 20l-2 27h12l5-26M5 21l5 26h12l-4-27"/></g>'+
  '<g data-layer="shoes" fill="'+o.shoe+'"><path d="M-17 43q7 4 14 0v12h-22q-2-8 8-12ZM9 43q6 4 13 0l3 12H6q-2-8 3-12Z"/></g>'+
  '<g data-layer="arms" fill="'+skin+'"><path d="M-17-10q-12 1-17 14l-6 10q-4 7 3 10 5 2 9-5l12-15M16-10q12-1 17 11l6 10q4 7-2 10-5 3-9-4L16 4"/></g>'+
  '<g data-layer="outfit"><path d="M-16-14Q0-20 16-14L23 8L31 28Q2 42-31 28L-23 8Z" fill="'+o.dress+'"/><path d="M-17 8Q0 14 17 8L31 28Q0 39-31 28Z" fill="'+o.shade+'"/><path d="M-13-13Q0 0 13-13L9-2H-9Z" fill="'+o.collar+'"/><path d="M-21 12Q0 18 21 12" fill="none" stroke="'+o.collar+'" stroke-width="4"/><circle cy="6" r="4" fill="'+o.gem+'"/></g>'+
  '<g data-layer="head"><ellipse cy="-40" rx="28" ry="30" fill="'+skin+'"/><ellipse cx="-28" cy="-39" rx="5" ry="8" fill="'+skin+'"/><ellipse cx="28" cy="-39" rx="5" ry="8" fill="'+skin+'"/><ellipse cx="-10" cy="-40" rx="3.2" ry="4.6" fill="'+S+'" stroke="none"/><ellipse cx="10" cy="-40" rx="3.2" ry="4.6" fill="'+S+'" stroke="none"/><circle cx="-15" cy="-31" r="4.1" fill="#e99f99" stroke="none" opacity=".7"/><circle cx="15" cy="-31" r="4.1" fill="#e99f99" stroke="none" opacity=".7"/><path d="M-5-29q5 6 10 0" fill="none" stroke="#a26766" stroke-width="2"/></g>'+
  '<g data-layer="hair-front"><path d="M-28-38Q-39-73-11-78Q19-89 31-56L29-35Q21-46 10-56Q-6-43-27-45Z" fill="'+hair+'"/><path d="M-21-67Q-6-75 8-72" stroke="#c08b72" stroke-width="3" fill="none"/></g>'+
  (id==='mint'?'<g data-layer="accessory"><path d="M-20-77l-5-11 12 4 13-13 12 13 13-4-5 15Z" fill="#edc575"/><circle cy="-84" r="4" fill="'+o.gem+'"/><circle cx="-28" cy="-31" r="3" fill="#efc779"/><circle cx="28" cy="-31" r="3" fill="#efc779"/></g>':'<g data-layer="accessory"><path d="M19-65l8 3-8 5-6-5Z" fill="#e8b778" stroke="#b18c6b" stroke-width="1.6"/></g>')+'</g>';
  return '<g transform="translate('+x+' '+y+') scale('+s+')" class="world-character princess" data-character="hero" role="button" tabindex="0" aria-label="小姑娘，点我说话"><ellipse class="ground-shadow" cy="56" rx="29" ry="7" fill="#435c55" opacity=".26"/><rect class="character-touch" x="-46" y="-98" width="92" height="157" fill="#fff" fill-opacity="0" rx="18"/><g class="character-body character-hero">'+body+'</g></g>';
 }
 function wardrobeMarkup(){return Object.entries(outfits).map(([k,o])=>'<button type="button" class="wardrobe-choice" data-outfit="'+k+'" aria-label="'+o.name+(v.unlocked.includes(k)?'':'，庆典后解锁')+'" aria-pressed="'+(v.outfit===k)+'" '+(v.unlocked.includes(k)?'':'disabled')+'><svg viewBox="-48 -100 96 160" aria-hidden="true">'+render(0,0,1,k).replace(/ role="button" tabindex="0" aria-label="[^"]+"/,'')+'</svg><span>'+o.name+(v.unlocked.includes(k)?'':' 🔒')+'</span></button>').join('')}
 function reset(){v={outfit:'rose',unlocked:['rose']};save();return get()}
 return {get,reward,equip,render,wardrobeMarkup,outfits,reset};
})();
