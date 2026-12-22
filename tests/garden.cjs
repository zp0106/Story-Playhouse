const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const stored={};let c=vm.createContext({localStorage:{getItem:k=>stored[k]||null,setItem:(k,v)=>stored[k]=v}});
const load=f=>{if(fs.existsSync(f))vm.runInContext(fs.readFileSync(f,'utf8'),c)};
for(const f of ['games/garden/catalog.js','games/garden/state.js','games/garden/art.js','avatar.js','princess.js','gm.js'])load(f);
const get=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',c));
assert.equal(vm.runInContext("typeof gardenCatalog",c),'object','garden catalog exists');
const ids=get('gardenCatalog.base'),all=get('gardenCatalog.all.map(f=>f.id)');assert.equal(ids.length,6);assert.equal(all.length,21);assert.equal(new Set(all).size,21);
let pairs=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
let a=ids[i],b=ids[j],id=get(`gardenCatalog.cross('${a}','${b}')`);
assert.ok(id);assert.equal(id,get(`gardenCatalog.cross('${b}','${a}')`));pairs.push(id);
}
assert.equal(new Set(pairs).size,15);assert.equal(get(`gardenCatalog.cross('${ids[0]}','${ids[0]}')`),null);assert.equal(get(`gardenCatalog.cross('${ids[0]}','${pairs[0]}')`),null);
const run=s=>get(s);
assert.equal(run("gardenState.plant(0,'daisy')"),true);assert.equal(run("gardenState.care(0,'fertilizer')"),false);assert.equal(run("gardenState.get().plots[0].stage"),1);
for(const t of ['water','fertilizer','water','water'])assert.equal(run(`gardenState.care(0,'${t}')`),true);
assert.equal(run('gardenState.get().plots[0].stage'),5);assert.ok(run("gardenState.get().discovered.includes('daisy')"));
run("gardenState.plant(1,'tulip')");for(const t of ['water','fertilizer','water','water'])run(`gardenState.care(1,'${t}')`);
assert.equal(run('gardenState.breed(0,1)'),pairs[0]);assert.equal(run('gardenState.breed(0,0)'),null);assert.equal(run(`gardenState.plant(2,'${pairs[0]}')`),true);
for(const t of ['water','fertilizer','water','water'])run(`gardenState.care(2,'${t}')`);assert.equal(run('gardenState.get().complete'),false);
assert.equal(run('gardenState.breed(0,2)'),null);
let snapshot=JSON.stringify(stored);
const renders=all.map(id=>run(`gardenArt.plant('${id}',5)`));assert.equal(new Set(renders).size,21);
for(const id of all)assert.equal(new Set([1,2,3,4,5].map(i=>run(`gardenArt.plant('${id}',${i})`))).size,5);
assert.equal(run('gameGM.modules().length'),3);assert.equal(run("gameGM.modules()[0].items.length"),21);assert.equal(run("gameGM.tap(0)"),false);for(let i=1;i<6;i++)assert.equal(run(`gameGM.tap(${i*100})`),false);assert.equal(run('gameGM.tap(600)'),true);assert.equal(JSON.stringify(stored),snapshot);
run('gardenState.reset(false)');assert.equal(run('gardenState.get().complete'),false);assert.ok(run('gardenState.get().discovered.length')>=3);assert.ok(run('gardenState.get().plots.every(p=>!p)'));
run('gardenState.reset(true)');assert.equal(run('gardenState.get().discovered.length'),0);
console.log('PASS: 21 unique blooms, 15 recipes, care stages, collection, goal, GM read-only, resets');
// Exercise all fifteen recipes through real planting and care, not just data lookups.
function grow(i,id){assert.equal(run(`gardenState.plant(${i},'${id}')`),true);for(const tool of ['water','fertilizer','water','water'])assert.equal(run(`gardenState.care(${i},'${tool}')`),true)}
for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
 run('gardenState.reset(false)');grow(0,ids[i]);grow(1,ids[j]);const hybrid=run('gardenState.breed(0,1)');
 assert.equal(hybrid,run('gardenState.breed(1,0)'));grow(2,hybrid);
}
assert.equal(run('gardenState.get().discovered.length'),21);assert.equal(run('gardenState.get().seeds.length'),15);
assert.equal(run('gardenState.clear(2)'),true);assert.equal(run('gardenState.get().discovered.length'),21);
const after=JSON.stringify(stored);c=vm.createContext({localStorage:{getItem:k=>stored[k]||null,setItem:(k,v)=>stored[k]=v}});for(const f of ['games/garden/catalog.js','games/garden/state.js','games/garden/art.js','avatar.js','princess.js','gm.js'])load(f);
assert.equal(run('gardenState.get().discovered.length'),21);assert.equal(JSON.stringify(stored),after);
console.log('PASS: all 15 hybrids cultivated, all 21 varieties collected and persisted, reverse pairing consistent');
