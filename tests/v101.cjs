const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');let cache={};const storage={getItem:k=>cache[k]||null,setItem:(k,v)=>cache[k]=v};let c;
function load(){c=vm.createContext({localStorage:storage});for(const f of ['games/garden/catalog.js','games/garden/state.js','games/garden/art.js','avatar.js','princess.js','gm.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c)}
function r(s){return JSON.parse(vm.runInContext('JSON.stringify('+s+')',c))}
load();
assert.equal(r('typeof gardenState.hybridCount'),'function','new pass criterion');
const bases=r('gardenCatalog.base'),all=r('gardenCatalog.all.map(f=>f.id)');
function grow(i,id){assert.equal(r(`gardenState.plant(${i},'${id}')`),true);for(const t of ['water','fertilizer','water','water'])assert.equal(r(`gardenState.care(${i},'${t}')`),true)}
grow(0,'daisy');grow(1,'tulip');const a=r('gardenState.breed(0,1)');grow(2,a);assert.equal(r('gardenState.get().complete'),false);
r('gardenState.clear(2)');grow(2,a);assert.equal(r('gardenState.hybridCount()'),1);assert.equal(r('gardenState.get().complete'),false);
r('gardenState.clear(1)');grow(1,'blue');const b=r('gardenState.breed(0,1)');r('gardenState.clear(2)');grow(2,b);assert.equal(r('gardenState.hybridCount()'),2);assert.equal(r('gardenState.get().complete'),true);
const keys=['garden','garden-6','garden-10','garden-15','garden-21'];const items=['flower-dress','garden-hat','garden-overalls','butterfly-dress','flower-queen'];
for(let i=0;i<keys.length;i++){assert.equal(r(`princessWardrobe.equip('${items[i]}')`),false);assert.equal(r(`princessWardrobe.reward('${keys[i]}')`),true);assert.equal(r(`princessWardrobe.reward('${keys[i]}')`),false);assert.equal(r(`princessWardrobe.equip('${items[i]}')`),true)}
assert.equal(r('gameGM.modules().length'),3);assert.equal(r("gameGM.modules()[1].items.length"),47);
for(const id of ['marble-outfit','marble-boots','marble-hat'])assert.equal(r(`princessWardrobe.equip('${id}')`),false);
const before=JSON.stringify(cache);for(let i=0;i<6;i++)assert.match(r(`gameGM.modules()[1].items[${i}].preview(1)`),/data-character="hero"/);assert.equal(JSON.stringify(cache),before);
r('gardenState.reset(false)');assert.equal(r('gardenState.hybridCount()'),0);assert.equal(r('gardenState.get().complete'),false);assert.ok(r('gardenState.get().discovered.length')>=4);assert.ok(r("princessWardrobe.get().unlocked.includes('flower-queen')"));
r('gardenState.reset(true)');r('princessWardrobe.reset()');assert.equal(r('gardenState.get().discovered.length'),0);assert.equal(r("princessWardrobe.equip('flower-queen')"),false);
// Migration: existing V1.0.0 completed garden retains its earned rewards and result.
cache['playhouse-garden-v100']=JSON.stringify({plots:[null,null,null],seeds:[a],discovered:['daisy','tulip',a],complete:true});load();assert.equal(r('gardenState.get().complete'),true);assert.equal(r('gardenState.hybridCount()'),1);
console.log('PASS V1.0.1 two distinct hybrid blooms, persistent earned rewards, GM previews, reset and legacy pass');
for(const n of [0,5,6,9,10,14,15,20,21]){
 cache={'playhouse-garden-v100':JSON.stringify({plots:[null,null,null],seeds:[],discovered:all.slice(0,n),runHybrids:[],complete:false})};load();
 assert.deepEqual(r('gardenState.rewardIds()'),[6,10,15,21].filter(k=>n>=k).map(k=>'garden-'+k));
 for(const key of r('gardenState.rewardIds()'))r(`princessWardrobe.reward('${key}')`);
 for(const [idx,k] of [6,10,15,21].entries())assert.equal(r(`princessWardrobe.get().unlocked.includes('${items[idx+1]}')`),n>=k);
}
console.log('PASS all four discovery-count thresholds, exact boundaries, no unlock below threshold');
