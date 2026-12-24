'use strict';
// Canonical chapter progress. Replay routes never call these mutations.
const storyProgress=(()=>{
 const key='playhouse-progress-v040',stages=['intro','bridge','puzzle','end','garden','mechanism','chapterComplete','marbleComplete','shadowComplete'];
 let v={stage:'intro',bridge:0,matches:{},soundSet:[],bandSeed:0};
 const targets={rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'};
 try{const d=JSON.parse((typeof gameStore!=='undefined'?gameStore:localStorage).getItem(key)||'null');if(d&&stages.includes(d.stage)){v.stage=d.stage;v.bridge=Number(d.bridge)&31;for(const [k,id] of Object.entries(d.matches||{}))if(targets[k]===id)v.matches[k]=id;v.soundSet=Object.values(v.matches);v.bandSeed=Number.isInteger(d.bandSeed)?d.bandSeed:0}}catch{}
 function save(){try{(typeof gameStore!=='undefined'?gameStore:localStorage).setItem(key,JSON.stringify(v))}catch{}}
 function get(){return {...v,matches:{...v.matches},soundSet:v.soundSet.slice()}}
 function advance(stage){if(stages.includes(stage)&&stages.indexOf(stage)>stages.indexOf(v.stage)){v.stage=stage;save()}return get()}
 function bridge(mask){v.bridge=mask&31;advance('puzzle');save();return get()}
 function match(animal,id){if(targets[animal]!==id||v.matches[animal])return false;v.matches[animal]=id;v.soundSet=Object.values(v.matches);if(v.soundSet.length===4)v.stage='end';save();return true}
 function reset(){v={stage:'intro',bridge:0,matches:{},soundSet:[],bandSeed:0};save();return get()}
 return {get,advance,bridge,match,reset};
})();
