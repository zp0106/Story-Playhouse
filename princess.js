'use strict';
// Paper doll: owned items and equipped slots are independent. Same anchors in every scene.
const princessWardrobe=(()=>{
 const key='playhouse-princess-v2',legacyKey='playhouse-princess-v1';
 const slots=[
  {id:'dress',label:'裙子',ids:['rose','sky','mint']},
  {id:'shoes',label:'鞋子',ids:['rose-shoes','cream-shoes','mint-shoes']},
  {id:'hair',label:'发型',ids:['long-hair','bob-hair']},
  {id:'headwear',label:'头饰',ids:['none','clip','bow','crown']}
 ];
 const items={
  rose:{slot:'dress',name:'日常玫瑰裙',dress:'#e597aa',shade:'#c56f91',collar:'#f9e5c5',gem:'#ca7695'},
  sky:{slot:'dress',name:'晴空蓝裙',dress:'#a3c6da',shade:'#759ebc',collar:'#fff2d0',gem:'#6f9fba'},
  mint:{slot:'dress',name:'雨后公主裙',dress:'#80bca8',shade:'#559c8c',collar:'#f9ebc7',gem:'#6eaa96'},
  'rose-shoes':{slot:'shoes',name:'粉色小鞋',color:'#ad6c90'},
  'cream-shoes':{slot:'shoes',name:'奶油小鞋',color:'#d5b78c'},
  'mint-shoes':{slot:'shoes',name:'蓝色小鞋',color:'#547c9a'},
  'long-hair':{slot:'hair',name:'长发'},
  'bob-hair':{slot:'hair',name:'短发'},
  none:{slot:'headwear',name:'不戴头饰'},
  clip:{slot:'headwear',name:'金色发夹'},
  bow:{slot:'headwear',name:'小兔蝴蝶结'},
  crown:{slot:'headwear',name:'小皇冠'}
 };
 const starter=['rose','sky','rose-shoes','cream-shoes','long-hair','bob-hair','none','clip'];
 const rewardItems=['mint','mint-shoes','crown'];
 const defaults=()=>({unlocked:[...starter],equipped:{dress:'rose',shoes:'rose-shoes',hair:'long-hair',headwear:'clip'}});
 let v=defaults();
 function normalize(record){
  const d=defaults();if(!record)return d;
  d.unlocked=[...new Set([...starter,...(Array.isArray(record.unlocked)?record.unlocked.filter(k=>items[k]):[])])];
  for(const slot of slots){const id=record.equipped?.[slot.id];if(id&&items[id]?.slot===slot.id&&d.unlocked.includes(id))d.equipped[slot.id]=id}
  return d;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
 try{
  const stored=JSON.parse(localStorage.getItem(key)||'null');
  if(stored)v=normalize(stored);
  else {const legacy=JSON.parse(localStorage.getItem(legacyKey)||'null');if(legacy?.unlocked?.includes('mint')){
    v.unlocked.push(...rewardItems);if(legacy.outfit==='mint')v.equipped={dress:'mint',shoes:'mint-shoes',hair:'long-hair',headwear:'crown'};
   }save()}
 }catch{}
 function get(){return {outfit:v.equipped.dress,unlocked:v.unlocked.slice(),equipped:{...v.equipped}}}
 function equip(id){const i=items[id];if(!i||!v.unlocked.includes(id))return false;v.equipped[i.slot]=id;save();return true}
 function reward(id){const parts=id==='bridge'?['bow']:id==='mint'?rewardItems:[];let fresh=false;for(const p of parts)if(!v.unlocked.includes(p)){v.unlocked.push(p);fresh=true}if(fresh)save();return fresh}
 function reset(){v=defaults();save();try{localStorage.setItem(legacyKey,JSON.stringify({outfit:'rose',unlocked:['rose']}))}catch{}return get()}
 const S='#9a7465',skin='#ffe2c0',hair='#a2715b';
 function layers(e=v.equipped){
  const o=items[e.dress]||items.rose,shoe=items[e.shoes]||items['rose-shoes'],bob=e.hair==='bob-hair';
  return {
   'hair-back':bob?'<path d="M-28-34Q-41-57-26-75Q-12-88 6-81Q29-86 33-62L31-15Q18-10 13-16H-13Q-31-9-33-20Z" fill="'+hair+'"/>':'<path d="M-28-34Q-44-57-27-76Q-12-91 6-85Q28-88 33-62L34-11Q24 2 15-9L-15-9Q-40 4-33-12Z" fill="'+hair+'"/>',
   legs:'<g fill="'+skin+'"><path d="M-14 20l-2 27h12l5-26M5 21l5 26h12l-4-27"/></g>',
   shoes:'<g fill="'+shoe.color+'"><path d="M-17 43q7 4 14 0v12h-22q-2-8 8-12ZM9 43q6 4 13 0l3 12H6q-2-8 3-12Z"/><path d="M-22 49h15M9 49h13" stroke="#f0d7b3" stroke-width="1.8"/></g>',
   arms:'<g fill="'+skin+'"><path d="M-17-10q-12 1-17 14l-6 10q-4 7 3 10 5 2 9-5l12-15M16-10q12-1 17 11l6 10q4 7-2 10-5 3-9-4L16 4"/></g>',
   outfit:'<path d="M-16-14Q0-20 16-14L23 8L31 28Q2 42-31 28L-23 8Z" fill="'+o.dress+'"/><path d="M-17 8Q0 14 17 8L31 28Q0 39-31 28Z" fill="'+o.shade+'"/><path d="M-13-13Q0 0 13-13L9-2H-9Z" fill="'+o.collar+'"/><path d="M-21 12Q0 18 21 12" fill="none" stroke="'+o.collar+'" stroke-width="4"/><circle cy="6" r="4" fill="'+o.gem+'"/>'+(e.dress==='mint'?'<path d="M-22 23Q0 32 22 23" fill="none" stroke="#eee4c6" stroke-width="2.3"/><path d="M-12 18l3 4 3-4m15 1 3 4 3-4" fill="none" stroke="#eee4c6" stroke-width="1.5"/>':''),
   head:'<ellipse cy="-40" rx="28" ry="30" fill="'+skin+'"/><ellipse cx="-28" cy="-39" rx="5" ry="8" fill="'+skin+'"/><ellipse cx="28" cy="-39" rx="5" ry="8" fill="'+skin+'"/><g class="cute-eye"><ellipse cx="-10" cy="-40" rx="4.1" ry="5.9" fill="#574b51" stroke="none"/><ellipse cx="10" cy="-40" rx="4.1" ry="5.9" fill="#574b51" stroke="none"/><circle cx="-11.2" cy="-42" r="1.4" fill="#fffaf2" stroke="none"/><circle cx="8.8" cy="-42" r="1.4" fill="#fffaf2" stroke="none"/></g><circle cx="-15" cy="-31" r="4.1" fill="#e99f99" stroke="none" opacity=".7"/><circle cx="15" cy="-31" r="4.1" fill="#e99f99" stroke="none" opacity=".7"/><path d="M-5-29q5 6 10 0" fill="none" stroke="#a26766" stroke-width="2"/>',
   'hair-front':bob?'<path d="M-29-39Q-39-69-12-77Q20-85 30-59L31-37Q20-50 13-58Q-5-46-27-46Z" fill="'+hair+'"/><path d="M-26-48q-9 15-3 25m55-24q8 12 5 23" fill="none" stroke="#936a59" stroke-width="5" stroke-linecap="round"/>':'<path d="M-28-38Q-39-73-11-78Q19-89 31-56L29-35Q21-46 10-56Q-6-43-27-45Z" fill="'+hair+'"/><path d="M-21-67Q-6-75 8-72" stroke="#c08b72" stroke-width="3" fill="none"/>',
   accessory:e.headwear==='crown'?'<path d="M-20-77l-5-11 12 4 13-13 12 13 13-4-5 15Z" fill="#edc575"/><circle cy="-84" r="4" fill="#6eaa96"/>':e.headwear==='bow'?'<path d="M17-65Q4-82 2-68Q0-58 17-64Q32-82 35-68Q38-55 17-65Z" fill="#e69ba9" stroke="#b47b87"/><circle cx="17" cy="-65" r="4" fill="#ffe2a0"/>':e.headwear==='clip'?'<path d="M19-65l8 3-8 5-6-5Z" fill="#e8b778" stroke="#b18c6b" stroke-width="1.6"/>':''
  }
 }
 const gStyle='stroke="'+S+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
 function render(x,y,s=1,override=null){
  const e=override&&typeof override==='object'?override:v.equipped,l=layers(e);
  const body='<g '+gStyle+'>'+Object.entries(l).map(([name,part])=>'<g data-layer="'+name+'">'+part+'</g>').join('')+'</g>';
  return '<g transform="translate('+x+' '+y+') scale('+s+')" class="world-character princess" data-character="hero" role="button" tabindex="0" aria-label="小姑娘，点我说话"><ellipse class="ground-shadow" cy="56" rx="29" ry="7" fill="#435c55" opacity=".26"/><rect class="character-touch" x="-46" y="-98" width="92" height="157" fill="#fff" fill-opacity="0" rx="18"/><g class="character-body character-hero">'+body+'</g></g>'
 }
 function thumbnail(id){
  const slot=items[id].slot,e={...v.equipped,[slot]:id},l=layers(e);let box='',body='';
  if(slot==='dress'){box='-36 -22 72 64';body=l.outfit}
  else if(slot==='shoes'){box='-32 38 64 22';body=l.shoes}
  else if(slot==='hair'){box='-41 -91 82 81';body=l['hair-back']+l.head+l['hair-front']}
  else {box='-39 -101 78 82';body=l['hair-back']+l.head+l['hair-front']+l.accessory}
  if(id==='none')body+='<circle cx="26" cy="-86" r="9" fill="#f3ead5" stroke="#688d83"/><path d="M21-91l10 10m-10 0 10-10" stroke="#688d83" stroke-width="2.5"/>';
  return '<svg class="item-thumbnail" viewBox="'+box+'" aria-hidden="true"><g '+gStyle+'>'+body+'</g></svg>'
 }
 function wardrobeMarkup(){
  const preview=render(0,0,1).replace(/ role="button" tabindex="0" aria-label="[^"]+"/,'');
  return '<div class="wardrobe-panel"><div class="doll-preview"><svg viewBox="-48 -100 96 164" aria-hidden="true">'+preview+'</svg></div><div class="wardrobe-categories">'+slots.map(slot=>'<section class="wardrobe-category" aria-label="'+slot.label+'"><span class="category-label">'+slot.label+'</span><div class="wardrobe-items">'+slot.ids.map(id=>{const item=items[id],owned=v.unlocked.includes(id);return '<button type="button" class="wardrobe-choice" data-outfit="'+id+'" aria-label="'+item.name+(owned?'':id==='bow'?'，过桥后解锁':'，庆典后解锁')+'" aria-pressed="'+(v.equipped[slot.id]===id)+'" '+(owned?'':'disabled')+'>'+thumbnail(id)+'<span>'+item.name+(owned?'':' 🔒')+'</span></button>'}).join('')+'</div></section>').join('')+'</div></div>'
 }
 return {get,reward,equip,render,wardrobeMarkup,thumbnail,outfits:items,items,slots,reset};
})();
