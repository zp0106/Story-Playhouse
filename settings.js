'use strict';
const playSettings=(()=>{
 const defaults={music:true,bg:100,band:100},key='playhouse-settings-v1';
 const clamp=(v,d)=>typeof v==='number'&&Number.isFinite(v)?Math.round(Math.max(0,Math.min(100,v))):d;
 function normalize(v){return {music:typeof v?.music==='boolean'?v.music:defaults.music,bg:clamp(v?.bg,defaults.bg),band:clamp(v?.band,defaults.band)}}
 let value=defaults;try{value=normalize(JSON.parse((typeof gameStore!=='undefined'?gameStore:localStorage).getItem(key)||'null'))}catch{}
 return {get:()=>({...value}),patch(part){value=normalize({...value,...part});try{(typeof gameStore!=='undefined'?gameStore:localStorage).setItem(key,JSON.stringify(value))}catch{}return {...value}}};
})();
