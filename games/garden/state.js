'use strict';
const gardenState=(()=>{
 const key='playhouse-garden-v100',empty=()=>({plots:[null,null,null],seeds:[],discovered:[],runHybrids:[],complete:false});
 let v=empty();const valid=id=>!!gardenCatalog.byId(id),unique=a=>Array.isArray(a)?[...new Set(a.filter(valid))]:[];
 try{const d=JSON.parse((typeof gameStore!=='undefined'?gameStore:localStorage).getItem(key)||'null');if(d){v.discovered=unique(d.discovered);v.seeds=unique(d.seeds).filter(id=>!gardenCatalog.base.includes(id));v.plots=[0,1,2].map(i=>{const p=d.plots?.[i];return p&&valid(p.id)&&Number.isInteger(p.stage)&&p.stage>=1&&p.stage<=5?{id:p.id,stage:p.stage}:null});v.runHybrids=unique(Array.isArray(d.runHybrids)?d.runHybrids:v.discovered).filter(id=>!gardenCatalog.base.includes(id));v.complete=v.runHybrids.length>=2||!!d.complete}}catch{}
 function save(){try{(typeof gameStore!=='undefined'?gameStore:localStorage).setItem(key,JSON.stringify(v))}catch{}}
 function get(){return {plots:v.plots.map(p=>p?{...p}:null),seeds:v.seeds.slice(),discovered:v.discovered.slice(),runHybrids:v.runHybrids.slice(),complete:v.complete}}
 const available=()=>[...gardenCatalog.base,...v.seeds];
 function plant(i,id){if(!Number.isInteger(i)||i<0||i>2||v.plots[i]||!available().includes(id))return false;v.plots[i]={id,stage:1};save();return true}
 const careTool=stage=>({1:'water',2:'fertilizer',3:'water',4:'water'})[stage]||null;
 function care(i,tool){const p=v.plots[i];if(!p||careTool(p.stage)!==tool)return false;p.stage++;if(p.stage===5){if(!v.discovered.includes(p.id))v.discovered.push(p.id);if(!gardenCatalog.base.includes(p.id)&&!v.runHybrids.includes(p.id))v.runHybrids.push(p.id);if(v.runHybrids.length>=2)v.complete=true}save();return true}
 function careTogether(){const changed=[];for(let i=0;i<v.plots.length;i++){const p=v.plots[i],tool=p&&careTool(p.stage);if(tool&&care(i,tool))changed.push({index:i,id:p.id,stage:p.stage})}return changed}
 function breed(i,j){const a=v.plots[i],b=v.plots[j];if(i===j||a?.stage!==5||b?.stage!==5)return null;const id=gardenCatalog.cross(a.id,b.id);if(!id)return null;if(!v.seeds.includes(id)){v.seeds.push(id);save()}return id}
 function clear(i){if(v.plots[i]?.stage!==5)return false;v.plots[i]=null;save();return true}
 function reset(all){const prior=v;v=empty();if(!all){v.discovered=prior.discovered.slice();v.seeds=prior.seeds.slice()}save();return get()}
 function hybridCount(){return v.runHybrids.length}
 function rewardIds(){return [...(v.complete?['garden']:[]),...[6,10,15,21].filter(n=>v.discovered.length>=n).map(n=>'garden-'+n)]}
 function debugDiscover(count){if(typeof gameStore==='undefined'||!gameStore.sandbox)return false;v.discovered=gardenCatalog.all.slice(0,Math.max(0,Math.min(21,Math.floor(count)))).map(f=>f.id);v.seeds=v.discovered.filter(id=>!gardenCatalog.base.includes(id));v.runHybrids=v.seeds.slice();v.complete=v.runHybrids.length>=2;save();return true}
 function debugDiscoverOne(id){if(typeof gameStore==='undefined'||!gameStore.sandbox||!valid(id))return false;if(!v.discovered.includes(id))v.discovered.push(id);if(!gardenCatalog.base.includes(id)){if(!v.seeds.includes(id))v.seeds.push(id);if(!v.runHybrids.includes(id))v.runHybrids.push(id);if(v.runHybrids.length>=2)v.complete=true}save();return true}
 return {get,available,plant,care,careTool,careTogether,breed,clear,reset,hybridCount,rewardIds,debugDiscover,debugDiscoverOne};
})();
