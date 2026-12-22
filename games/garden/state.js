'use strict';
const gardenState=(()=>{
 const key='playhouse-garden-v100',empty=()=>({plots:[null,null,null],seeds:[],discovered:[],complete:false});
 let v=empty();const valid=id=>!!gardenCatalog.byId(id),unique=a=>Array.isArray(a)?[...new Set(a.filter(valid))]:[];
 try{const d=JSON.parse(localStorage.getItem(key)||'null');if(d){v.discovered=unique(d.discovered);v.seeds=unique(d.seeds).filter(id=>!gardenCatalog.base.includes(id));v.plots=[0,1,2].map(i=>{const p=d.plots?.[i];return p&&valid(p.id)&&Number.isInteger(p.stage)&&p.stage>=1&&p.stage<=5?{id:p.id,stage:p.stage}:null});v.complete=!!d.complete&&v.discovered.includes(gardenCatalog.target)}}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
 function get(){return {plots:v.plots.map(p=>p?{...p}:null),seeds:v.seeds.slice(),discovered:v.discovered.slice(),complete:v.complete}}
 const available=()=>[...gardenCatalog.base,...v.seeds];
 function plant(i,id){if(!Number.isInteger(i)||i<0||i>2||v.plots[i]||!available().includes(id))return false;v.plots[i]={id,stage:1};save();return true}
 const careTool=stage=>({1:'water',2:'fertilizer',3:'water',4:'water'})[stage]||null;
 function care(i,tool){const p=v.plots[i];if(!p||careTool(p.stage)!==tool)return false;p.stage++;if(p.stage===5){if(!v.discovered.includes(p.id))v.discovered.push(p.id);if(p.id===gardenCatalog.target)v.complete=true}save();return true}
 function breed(i,j){const a=v.plots[i],b=v.plots[j];if(i===j||a?.stage!==5||b?.stage!==5)return null;const id=gardenCatalog.cross(a.id,b.id);if(!id)return null;if(!v.seeds.includes(id)){v.seeds.push(id);save()}return id}
 function clear(i){if(v.plots[i]?.stage!==5)return false;v.plots[i]=null;save();return true}
 function reset(all){const prior=v;v=empty();if(!all){v.discovered=prior.discovered.slice();v.seeds=prior.seeds.slice()}save();return get()}
 return {get,available,plant,care,careTool,breed,clear,reset};
})();
