'use strict';
// Paper doll: owned items and equipped slots are independent. Same anchors in every scene.
const princessWardrobe=(()=>{
 const key='playhouse-princess-v2',legacyKey='playhouse-princess-v1';
 const slots=[...avatarDesign.slots,
  {id:'dress',label:'服装',ids:['rose','sky','mint','flower-dress','garden-overalls','butterfly-dress','flower-queen','trail-shirt','adventure-vest','comfy-set','mechanic-outfit','marble-outfit','shadow-outfit']},
  {id:'shoes',label:'鞋子',ids:['rose-shoes','cream-shoes','mint-shoes','sneaker','marble-boots','shadow-boots']},
  {id:'hair',label:'发型',ids:['long-hair','bob-hair','pigtail','braid','bun','crop','curly','sidepart']},
  {id:'headwear',label:'头饰',ids:['none','clip','bow','crown','flower-clip','garden-hat','marble-hat','shadow-hat']}
 ];
 const items={...avatarDesign.items,
  'mechanic-outfit':{slot:'dress',name:'机关小工匠装'},
  'shadow-outfit':{slot:'dress',name:'星光魔术师披风服'},
  'shadow-boots':{slot:'shoes',name:'星光魔法靴'},
  'shadow-hat':{slot:'headwear',name:'星光魔术礼帽'},
  'marble-outfit':{slot:'dress',name:'弹珠小探险家背带裤'},
  'marble-boots':{slot:'shoes',name:'弹珠探险靴'},
  'marble-hat':{slot:'headwear',name:'虎纹探险帽'},
  'garden-hat':{slot:'headwear',name:'小园丁草帽',need:6},
  'garden-overalls':{slot:'dress',name:'小园丁背带裤',need:10},
  'butterfly-dress':{slot:'dress',name:'蝴蝶礼裙',need:15},
  'flower-queen':{slot:'dress',name:'花园女王礼服',need:21},
  'flower-dress':{slot:'dress',name:'花仙子裙',dress:'#eab39f',shade:'#d28c88',collar:'#fbdfaf',gem:'#c38280'},
  'flower-clip':{slot:'headwear',name:'花朵发饰'},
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
 const starter=[...Object.keys(avatarDesign.items),'rose','sky','rose-shoes','cream-shoes','long-hair','bob-hair','none','clip'];
 const rewardItems=['mint','mint-shoes','crown'];
 const defaults=()=>({unlocked:[...starter],equipped:{body:'girl',face:'face-round',eyes:'eyes-round',mouth:'mouth-smile',skin:'skin-light',dress:'rose',shoes:'rose-shoes',hair:'long-hair',headwear:'clip'}});
 let v=defaults();
 function normalize(record){
  const d=defaults();if(!record)return d;
  d.unlocked=[...new Set([...starter,...(Array.isArray(record.unlocked)?record.unlocked.filter(k=>items[k]):[])])];
  for(const slot of slots){const id=record.equipped?.[slot.id];if(id&&items[id]?.slot===slot.id&&d.unlocked.includes(id))d.equipped[slot.id]=id}
  return d;
 }
 function save(){try{(typeof gameStore!=='undefined'?gameStore:localStorage).setItem(key,JSON.stringify(v))}catch{}}
 try{
  const stored=JSON.parse((typeof gameStore!=='undefined'?gameStore:localStorage).getItem(key)||'null');
  if(stored)v=normalize(stored);
  else {const legacy=JSON.parse((typeof gameStore!=='undefined'?gameStore:localStorage).getItem(legacyKey)||'null');if(legacy?.unlocked?.includes('mint')){
    v.unlocked.push(...rewardItems);if(legacy.outfit==='mint')v.equipped={...v.equipped,dress:'mint',shoes:'mint-shoes',hair:'long-hair',headwear:'crown'};
   }save()}
 }catch{}
 function get(){return {outfit:v.equipped.dress,unlocked:v.unlocked.slice(),equipped:{...v.equipped}}}
 function equip(id){const i=items[id];if(!i||!v.unlocked.includes(id))return false;v.equipped[i.slot]=id;save();return true}
 function preset(role){if(!['girl','boy'].includes(role))return false;v.equipped={...v.equipped,body:role,hair:role==='boy'?'crop':'long-hair',dress:role==='boy'?'trail-shirt':'rose',shoes:role==='boy'?'sneaker':'rose-shoes',headwear:role==='boy'?'none':'clip'};save();return true}
 function reward(id){const parts=id==='bridge'?['bow']:id==='mint'?rewardItems:id==='garden'?['flower-dress','flower-clip']:({'garden-6':['garden-hat'],'garden-10':['garden-overalls'],'garden-15':['butterfly-dress'],'garden-21':['flower-queen'],'mechanism':['mechanic-outfit'],'marble':['marble-outfit','marble-boots','marble-hat'],'shadow':['shadow-outfit','shadow-boots','shadow-hat']}[id]||[]);let fresh=false;for(const p of parts)if(!v.unlocked.includes(p)){v.unlocked.push(p);fresh=true}if(fresh)save();return fresh}
 function reset(){v=defaults();save();try{(typeof gameStore!=='undefined'?gameStore:localStorage).setItem(legacyKey,JSON.stringify({outfit:'rose',unlocked:['rose']}))}catch{}return get()}
 const S='#9a7465',skin='#ffe2c0',hair='#a2715b';
 function dressArt(id){
  if(avatarDesign.outfits[id])return '<g data-style="'+id+'">'+avatarDesign.outfits[id]+'</g>';
  switch(id){
   case 'shadow-outfit':return '<g data-style="shadow-outfit"><path d="M-16-18Q0-24 16-18L34 34Q0 50-34 34Z" fill="#635286" stroke="#e8bd72" stroke-width="3"/><path d="M-16-15Q0-19 16-15L20 15 25 34Q0 41-25 34L-20 15Z" fill="#8b7ab8"/><path d="M-16-16L0-6 16-16" stroke="#f4d790" stroke-width="4" fill="none"/><path d="M0 0l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#fff2ab"/><path d="M17 24a6 6 0 1 0 6 6 5 5 0 0 1-6-6Z" fill="#efd8a0" stroke="none"/></g>';
   case 'marble-outfit':return '<g data-style="marble-outfit"><path d="M-16-16Q-27-21-31-7L-25 5H25L31-7Q27-21 16-16Z" fill="#f0b55d"/><path d="M-14-15h5v15H9v-15h5L19 10 25 33Q16 43 5 35L0 24-5 35Q-16 43-25 33L-19 10Z" fill="#76a9cd" stroke="#527eac"/><rect x="-12" y="7" width="24" height="11" rx="3" fill="#a2c6e1"/><circle cx="8" cy="-1" r="5" fill="#83daed" stroke="#497ca9"/><circle cx="6" cy="-3" r="1.5" fill="#fff" stroke="none"/></g>';
   case 'mechanic-outfit': return '<g data-style="mechanic-outfit"><path d="M-15-16Q-25-21-32-9L-26 5-17 2H17L26 5 32-9Q25-21 15-16Z" fill="#edc487"/><path d="M-16-16L-5-10 0-7 5-10 16-16L18 9 26 32Q15 42 5 34L0 22-5 34Q-15 42-26 32L-18 9Z" fill="#6e9f9c" stroke="#4e7c79"/><path d="M-16-16L0-7 16-16M0-7V12" fill="none" stroke="#d8c69b" stroke-width="2"/><rect x="-17" y="-2" width="11" height="9" rx="2" fill="#e7d5ae" stroke="#77958b" stroke-width="1.4"/><path d="M7 1h9v7H7Z" fill="#91b6af"/><path d="M-18 13H18L20 18H-20Z" fill="#b88c65"/><rect x="-4" y="12" width="8" height="7" rx="2" fill="#f1d18c"/><path d="M-21 22q5-4 10 0v8h-9ZM11 22q5-4 10 0l-1 8H11Z" fill="#a6c4b7"/><path d="M-22 33l16 3m12 0 16-3" stroke="#e5cb91" stroke-width="2"/><path d="M10 4l3-3 3 3-2 3-3-1Z" fill="#e9c47d" stroke="#b79564" stroke-width="1"/></g>';
   case 'garden-overalls': return '<g data-style="garden-overalls"><path d="M-15-15Q-23-18-30-8L-26 3-17 4H17L26 3 30-8Q23-18 15-15Z" fill="#f3e4ba"/><path d="M-27-7l5 4m49-4-5 4" stroke="#d5c095" stroke-width="1.5"/><path d="M-13-16h6v14H7v-14h6l5 20 4 13 3 22Q15 43 5 39L0 20-5 39Q-15 43-25 39L-22 17-18 4Z" fill="#86aa9c" stroke="#6f8f83"/><path d="M-18 12Q-14 15-11 15M18 12Q14 15 11 15M-5 39v-8M5 39v-8" fill="none" stroke="#537f73" stroke-width="1.6"/><path d="M-25 34Q-14 37-6 34L-5 40Q-16 43-25 40ZM5 34Q14 37 25 34V40Q15 43 5 40Z" fill="#b6cbb4" stroke="#6f8f83" stroke-width="1.5"/><rect x="-10" y="0" width="20" height="13" rx="4" fill="#a5c2ad" stroke="#668679" stroke-width="1.6"/><path d="M0 9V3M0 6q-7-6-7-1 1 4 7 3m0-2q7-7 7-1-1 4-7 3" stroke="#f7e1a0" stroke-width="1.4" fill="none"/><circle cx="-9" cy="-6" r="2.5" fill="#e6c87d"/><circle cx="9" cy="-6" r="2.5" fill="#e6c87d"/><path d="M-20 18q4 3 7 0M20 18q-4 3-7 0" fill="none" stroke="#c9dbc0" stroke-width="1.5"/></g>';
   case 'butterfly-dress': return '<g data-style="butterfly"><path d="M-13-8Q-44-30-43-8Q-44 9-25 11L-13 5M13-8Q44-30 43-8Q44 9 25 11L13 5" fill="#c6b7da" stroke="#9c88b5"/><path d="M-33-10Q-27-14-18-6M33-10Q27-14 18-6M-33 2l11-2M33 2l-11-2" stroke="#ece0ee" fill="none" stroke-width="2"/><path d="M-13-14Q0-5 13-14L16 7Q30 13 35 31Q21 38 0 28Q-21 38-35 31Q-30 13-16 7Z" fill="#aa9bcf" stroke="#8b7da9"/><path d="M-16 9Q-24 17-30 29Q-14 31 0 21Q14 31 30 29Q24 17 16 9Z" fill="#d9c6e5" stroke="#a292bd" stroke-width="1.4"/><path d="M-12 8Q0 15 12 8L15 13Q0 20-15 13Z" fill="#f5d2ac" stroke="#bd9d91" stroke-width="1.5"/><path d="M-5 9Q-16-2-18 6Q-20 13-5 12Q0 16 5 12Q20 13 18 6Q16-2 5 9Z" fill="#f3d6a1" stroke="#bb9a77" stroke-width="1.5"/><circle cy="10" r="3" fill="#d49bab"/><g fill="#fff2d3" stroke="none"><circle cx="-23" cy="26" r="1.9"/><circle cx="23" cy="26" r="1.9"/><circle cy="24" r="1.7"/><circle cx="-27" cy="-7" r="2"/><circle cx="27" cy="-7" r="2"/></g></g>';
   case 'flower-queen': return '<g data-style="flower-queen"><path d="M-15-16Q-31-21-34-6Q-33 3-19 4L-12-4M15-16Q31-21 34-6Q33 3 19 4L12-4" fill="#f3e4b7" stroke="#c1a879"/><path d="M-16-15Q0-5 16-15L13 6Q30 10 37 29L42 37Q24 45 0 42Q-24 45-42 37L-37 29Q-30 10-13 6Z" fill="#a7b58b" stroke="#879970"/><path d="M-13 8Q-22 19-33 36Q-15 41 0 38Q15 41 33 36Q22 19 13 8Z" fill="#f2dfb3" stroke="#c1a879" stroke-width="1.5"/><path d="M-13 8Q-29 9-39 32Q-29 35-17 24L-5 11Z M13 8Q29 9 39 32Q29 35 17 24L5 11Z" fill="#b1c59d" stroke="#879970" stroke-width="1.8"/><path d="M-29 31Q-17 35-12 40M29 31Q17 35 12 40M0 13V34" fill="none" stroke="#ceae71" stroke-width="1.4"/><path d="M-11-12Q0-2 11-12M-14 7Q0 14 14 7" fill="none" stroke="#eed397" stroke-width="3"/><g fill="#e3a6a0" stroke="#b79082" stroke-width="1.2"><circle cx="-29" cy="29" r="4"/><circle cx="-19" cy="36" r="3.3"/><circle cx="29" cy="29" r="4"/><circle cx="19" cy="36" r="3.3"/><circle cy="24" r="4"/><circle cy="7" r="5"/></g><g fill="#f9e8b5" stroke="none"><circle cx="-29" cy="29" r="1.6"/><circle cx="-19" cy="36" r="1.3"/><circle cx="29" cy="29" r="1.6"/><circle cx="19" cy="36" r="1.3"/><circle cy="24" r="1.6"/><circle cy="7" r="2"/></g><path d="M-38 38Q0 46 38 38" fill="none" stroke="#eacb8b" stroke-width="3"/></g>';
   case 'flower-dress': return '<g data-style="flower-fairy"><path d="M-17-14Q-32-19-30-5Q-27 4-15 1H15Q27 4 30-5Q32-19 17-14Z" fill="#f8dfad"/><path d="M-15-16Q0-3 15-16L14 8Q30 11 33 27Q25 38 11 33Q0 46-11 33Q-25 38-33 27Q-30 11-14 8Z" fill="#eab39f"/><path d="M-30 18Q-17 37 0 17Q17 37 30 18L33 27Q25 38 11 33Q0 46-11 33Q-25 38-33 27Z" fill="#d28c88"/><path d="M-13 6Q0 1 13 6L17 12Q0 17-17 12Z" fill="#8aaf84"/><circle cy="9" r="5" fill="#f8dfad"/></g>';
   case 'sky': return '<g data-style="sailor"><path d="M-16-14Q0-19 16-14L24-7 23 3 15 4 16 10 31 30Q0 39-31 30L-16 10-15 4-23 3-24-7Z" fill="#a3c6da"/><path d="M-16 10H16L31 30Q0 39-31 30Z" fill="#759ebc"/><path d="M-18-14L-8 2Q0 8 8 2L18-14 10-15Q0-8-10-15Z" fill="#fff2d0"/><path d="M-7 1L0 5 7 1 4 10H-4Z" fill="#e9aa83"/><path d="M-26 26Q0 34 26 26M-14 14L-21 27M14 14L21 27" stroke="#e9f0e5" stroke-width="2" fill="none"/></g>';
   case 'mint': return '<g data-style="ballgown"><path d="M-15-14q-13-4-17 8-2 8 10 10l6-6M15-14q13-4 17 8 2 8-10 10l-6-6" fill="#b3dcc7"/><path d="M-16-14Q0-8 16-14L13 9Q27 11 29 18Q38 22 35 31Q28 39 15 35Q0 43-15 35Q-28 39-35 31Q-38 22-29 18Q-27 11-13 9Z" fill="#80bca8"/><path d="M-13 9Q0 14 13 9L20 16Q4 22-20 16Z" fill="#559c8c"/><path d="M-28 23Q-16 31 0 25Q16 31 28 23L35 31Q28 39 15 35Q0 43-15 35Q-28 39-35 31Z" fill="#b4dec9"/><path d="M-14-13Q0 1 14-13" fill="none" stroke="#f9ebc7" stroke-width="3"/><path d="M-6 9q-11-8-11 0t11 1Q0 9 6 10q11 7 11-1T6 9Z" fill="#f7d699"/><circle cy="9" r="3.5" fill="#f3c478"/><g fill="#f9ebc7" stroke="none"><circle cx="-17" cy="29" r="2"/><circle cy="32" r="2"/><circle cx="17" cy="29" r="2"/></g></g>';
   default: return '<g data-style="pinafore"><path d="M-16-14Q0-19 16-14L24-6 21 5H-21L-24-6Z" fill="#f9e5c5"/><path d="M-13-14h5V0H8v-14h5l5 23 9 20Q0 35-27 29L-18 9Z" fill="#e597aa"/><path d="M-19 11Q0 17 19 11L27 29Q0 35-27 29Z" fill="#c56f91"/><path d="M-14 15h9v10q-5 5-9 0ZM5 15h9v10q-4 5-9 0Z" fill="#e9a4b6" stroke="#b87890" stroke-width="1.7"/><path d="M-8-1H8V10H-8Z" fill="#f0bbca" stroke="#be7890" stroke-width="1.5"/><circle cx="-10.5" cy="-8" r="2.4" fill="#e9c78a"/><circle cx="10.5" cy="-8" r="2.4" fill="#e9c78a"/><path d="M-22 28Q0 32 22 28" fill="none" stroke="#f6c8cd" stroke-width="2.1"/></g>';
  }
 }
 function shoeArt(id){
  if(id==='sneaker')return '<g data-style="sneaker">'+avatarDesign.sneaker+'</g>';
  switch(id){
   case 'shadow-boots':return '<g data-style="shadow-boots" fill="#695a98"><path d="M-18 34H-4v17Q-5 56-26 56Q-29 50-18 45ZM7 34h14v11q11 5 9 11H7Q2 53 7 45Z"/><path d="M-18 39H-4M7 39H21" stroke="#f6d98d" stroke-width="4"/><path d="M-10 44l2 4 4 1-3 3-5-2-4 2 1-5zM16 44l2 4 4 1-3 3-5-2-4 2 1-5z" fill="#f6d98d" stroke="none"/></g>';
   case 'marble-boots':return '<g data-style="marble-boots" fill="#b7794d"><path d="M-18 34H-4v17Q-5 56-26 56Q-29 50-18 45ZM7 34h14v11q11 5 9 11H7Q2 53 7 45Z"/><path d="M-18 39H-4M7 39H21" stroke="#f6d98d" stroke-width="4"/><path d="M-23 52h17m13 0h20" fill="none" stroke="#674c40" stroke-width="2"/></g>';
   case 'cream-shoes': return '<g data-style="boots" fill="#d5b78c"><path d="M-18 35h14l1 15q1 5-4 5H-26q-1-7 8-11ZM8 35h14l2 14q3 6-3 6H5q-4-3 3-13Z"/><path d="M-18 39H-4M8 39h14" stroke="#f9ebc7" stroke-width="4"/><path d="M-16 45l9 3m-9-3 9-3M9 45l9 3m-9-3 9-3" stroke="#a38568" stroke-width="1.4" fill="none"/></g>';
   case 'mint-shoes': return '<g data-style="ballet" fill="#547c9a"><path d="M-17 47q7-2 14 1v6q-9 3-22 0-2-5 8-7ZM8 48q7-3 14-1l3 7q-9 3-20 0-2-4 3-6Z"/><path d="M-16 38l11 9m-11 0 11-9M10 38l11 9m-11 0 11-9" stroke="#88afc7" stroke-width="2.5"/><path d="M-21 50l-4-3m4 3 4-3M19 50l-4-3m4 3 4-3" stroke="#e8d3a4" stroke-width="1.7"/></g>';
   default: return '<g data-style="maryjane" fill="#ad6c90"><path d="M-17 43q7 4 14 0v12h-22q-2-8 8-12ZM9 43q6 4 13 0l3 12H6q-2-8 3-12Z"/><path d="M-16 44l13 4M9 44l13 4" stroke="#774f70" stroke-width="3"/><circle cx="-4" cy="48" r="2" fill="#f0d7b3"/><circle cx="21" cy="48" r="2" fill="#f0d7b3"/></g>';
  }
 }
 function layers(e=v.equipped){
  const o=items[e.dress]||items.rose,shoe=items[e.shoes]||items['rose-shoes'],bob=e.hair==='bob-hair',skin=avatarDesign.skin(e).color;
  return {
   'hair-back':avatarDesign.back[e.hair]|| (bob?'<path d="M-28-34Q-41-57-26-75Q-12-88 6-81Q29-86 33-62L31-27Q18-21 13-29H-13Q-31-21-33-30Z" fill="'+hair+'"/>':'<path d="M-28-34Q-44-57-27-76Q-12-91 6-85Q28-88 33-62L34-8Q39 7 27 14Q15 13 13 5L-13 5Q-24 15-36 9Q-43 2-33-12Z" fill="'+hair+'"/>'),
   legs:'<g fill="'+skin+'"><path d="M-14 20l-2 27h12l5-26M5 21l5 26h12l-4-27"/></g>',
   shoes:shoeArt(e.shoes),
   arms:'<g fill="'+skin+'"><path d="M-17-10q-12 1-17 14l-6 10q-4 7 3 10 5 2 9-5l12-15M16-10q12-1 17 11l6 10q4 7-2 10-5 3-9-4L16 4"/></g>',
   outfit:dressArt(e.dress),
   head:avatarDesign.face(e),
   'hair-front':avatarDesign.front[e.hair]||(bob?'<path d="M-29-39Q-39-69-12-77Q20-85 30-59L31-37Q20-50 13-58Q-5-46-27-46Z" fill="'+hair+'"/><path d="M-26-48q-9 15-3 25m55-24q8 12 5 23" fill="none" stroke="#936a59" stroke-width="5" stroke-linecap="round"/>':'<path d="M-28-38Q-39-73-11-78Q19-89 31-56L29-35Q21-46 10-56Q-6-43-27-45Z" fill="'+hair+'"/><path d="M-21-67Q-6-75 8-72" stroke="#c08b72" stroke-width="3" fill="none"/>'),
   accessory:e.headwear==='shadow-hat'?'<g data-style="shadow-hat"><path d="M-25-70L-19-101Q0-110 19-101L25-70Z" fill="#67538d" stroke="#be9a67"/><path d="M-23-82H23V-71H-23Z" fill="#e7be75"/><ellipse cy="-70" rx="37" ry="7" fill="#8070ac" stroke="#e7be75"/><path d="M0-98l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#fff0b5" stroke="none"/></g>':e.headwear==='marble-hat'?'<g data-style="marble-hat"><path d="M-30-69Q-33-89-19-96Q0-104 20-96Q34-87 29-69Z" fill="#efab63" stroke="#b47e50"/><path d="M-25-86l9 6-11 7M0-99l-4 13 8 2 5-12M25-86l-10 6 13 6" fill="#6f5149" stroke="none"/><path d="M-35-72Q0-80 35-72L41-64Q0-57-41-64Z" fill="#f6cb86"/></g>':e.headwear==='garden-hat'?'<g data-style="garden-hat"><path d="M-26-72Q-28-90-15-95Q0-101 15-95Q28-90 26-72Z" fill="#edce8d" stroke="#b49869"/><path d="M-24-79Q0-73 24-79L26-72Q0-66-26-72Z" fill="#88a88a" stroke="#78947a" stroke-width="1.5"/><path d="M-36-73Q-22-80 0-77Q22-80 36-73Q48-66 36-63Q0-54-36-63Q-48-66-36-73Z" fill="#f1da9d" stroke="#b49869"/><path d="M-32-66Q0-60 32-66M-16-92q16-5 31 0" fill="none" stroke="#c4a36e" stroke-width="1.4"/><g transform="translate(20 -73)" stroke="#b28d68" stroke-width="1" fill="#f9e0ab"><circle cy="-4" r="4"/><circle cx="4" r="4"/><circle cy="4" r="4"/><circle cx="-4" r="4"/><circle r="2.5" fill="#df9e82"/></g></g>':e.headwear==='flower-clip'?'<g transform="translate(19 -67)" fill="#f1b7a5"><circle cy="-5" r="5"/><circle cx="5" r="5"/><circle cy="5" r="5"/><circle cx="-5" r="5"/><circle r="3.5" fill="#fce3a5"/></g>':e.headwear==='crown'?'<path d="M-20-77l-5-11 12 4 13-13 12 13 13-4-5 15Z" fill="#edc575"/><circle cy="-84" r="4" fill="#6eaa96"/>':e.headwear==='bow'?'<path d="M17-65Q4-82 2-68Q0-58 17-64Q32-82 35-68Q38-55 17-65Z" fill="#e69ba9" stroke="#b47b87"/><circle cx="17" cy="-65" r="4" fill="#ffe2a0"/>':e.headwear==='clip'?'<path d="M14-65l13-4" stroke="#b18c6b" stroke-width="3"/><g transform="translate(20 -66)" fill="#f6ce88" stroke="#b18c6b" stroke-width="1"><circle cy="-4" r="3"/><circle cx="4" r="3"/><circle cy="4" r="3"/><circle cx="-4" r="3"/><circle r="2.5" fill="#f2ac91"/></g>':''
  }
 }
 const gStyle='stroke="'+S+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
 function render(x,y,s=1,override=null){
  const e=override&&typeof override==='object'?override:v.equipped,l=layers(e);
  const body='<g '+gStyle+'>'+Object.entries(l).map(([name,part])=>'<g data-layer="'+name+'">'+part+'</g>').join('')+'</g>';
  return '<g transform="translate('+x+' '+y+') scale('+s+')" class="world-character princess" data-character="hero" role="button" tabindex="0" aria-label="'+(e.body==='boy'?'小伙伴':'小姑娘')+'，点我说话"><ellipse class="ground-shadow" cy="56" rx="29" ry="7" fill="#435c55" opacity=".26"/><rect class="character-touch" x="-46" y="-98" width="92" height="157" fill="#fff" fill-opacity="0" rx="18"/><g class="character-body character-hero">'+body+'</g></g>'
 }
 function thumbnail(id){
  const slot=items[id].slot,e={...v.equipped,[slot]:id},l=layers(e);let box='',body='';
  if(slot==='body'){return '<svg viewBox="-51 -107 102 173" aria-hidden="true">'+render(0,0,1,{...e,hair:id==='boy'?'crop':'long-hair',dress:id==='boy'?'trail-shirt':'rose',headwear:'none'})+'</svg>'}
  if(['skin','face','eyes','mouth'].includes(slot)){box='-45 -95 90 85';body=l['hair-back']+l.head+l['hair-front']}
  else if(slot==='dress'){box='-48 -30 96 80';body=l.outfit}
  else if(slot==='shoes'){box='-32 31 64 29';body=l.shoes}
  else if(slot==='hair'){box='-41 -91 82 81';body=l['hair-back']+l.head+l['hair-front']}
  else {box='-48 -105 96 86';body=l['hair-back']+l.head+l['hair-front']+l.accessory}
  if(id==='none')body+='<circle cx="26" cy="-86" r="9" fill="#f3ead5" stroke="#688d83"/><path d="M21-91l10 10m-10 0 10-10" stroke="#688d83" stroke-width="2.5"/>';
  return '<svg class="item-thumbnail" viewBox="'+box+'" aria-hidden="true"><g '+gStyle+'>'+body+'</g></svg>'
 }
 function wardrobeMarkup(){
  const preview=render(0,0,1).replace(/ role="button" tabindex="0" aria-label="[^"]+"/,'');
  return '<div class="wardrobe-panel"><div class="doll-preview"><svg viewBox="-50 -105 100 169" aria-hidden="true">'+preview+'</svg></div><div class="wardrobe-categories">'+slots.map(slot=>'<section class="wardrobe-category" aria-label="'+slot.label+'"><span class="category-label">'+slot.label+'</span><div class="wardrobe-items">'+slot.ids.map(id=>{const item=items[id],owned=v.unlocked.includes(id);return '<button type="button" class="wardrobe-choice" data-outfit="'+id+'" aria-label="'+item.name+(owned?'':id==='bow'?'，过桥后解锁':item.need?'，收集'+item.need+'种不同花卉后解锁':id==='flower-dress'||id==='flower-clip'?'，完成两种魔法花后解锁':'，庆典后解锁')+'" aria-pressed="'+(v.equipped[slot.id]===id)+'" '+(owned?'':'disabled')+'>'+thumbnail(id)+'<span>'+item.name+(owned?'':' 🔒')+'</span></button>'}).join('')+'</div></section>').join('')+'</div></div>'
 }
 function debugUnlockAll(){if(typeof gameStore==='undefined'||!gameStore.sandbox)return false;v.unlocked=Object.keys(items);save();return true}
 return {get,reward,equip,preset,render,wardrobeMarkup,thumbnail,outfits:items,items,slots,reset,debugUnlockAll};
})();
