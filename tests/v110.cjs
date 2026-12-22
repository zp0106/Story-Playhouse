const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');let store={};let c;
function load(){c=vm.createContext({localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v}});for(const f of ['avatar.js','princess.js','games/garden/catalog.js','games/garden/art.js','gm.js'])if(fs.existsSync(f))vm.runInContext(fs.readFileSync(f,'utf8'),c)}
const r=x=>JSON.parse(vm.runInContext('JSON.stringify('+x+')',c));
load();assert.ok(r('princessWardrobe.slots.map(x=>x.id)').includes('skin'),'skin slot present');
for(const slot of ['body','face','eyes','mouth','skin','hair','dress','shoes','headwear'])assert.ok(r('princessWardrobe.slots.map(x=>x.id)').includes(slot));
assert.ok(r('princessWardrobe.slots.find(x=>x.id==="hair").ids.length')>=7);assert.ok(r('princessWardrobe.slots.find(x=>x.id==="skin").ids.length')>=4);
assert.equal(r("princessWardrobe.preset('boy')"),true);assert.equal(r('princessWardrobe.get().equipped.body'),'boy');assert.equal(r("princessWardrobe.equip('rose')"),true,'no gender clothing limits');assert.equal(r("princessWardrobe.equip('skin-deep')"),true);
assert.match(r('princessWardrobe.render(0,0,1)'),/data-layer="skin-base"/);assert.match(r('princessWardrobe.render(0,0,1)'),/data-layer="face"/);assert.match(r('princessWardrobe.render(0,0,1)'),/data-layer="eyes"/);assert.match(r('princessWardrobe.render(0,0,1)'),/data-layer="mouth"/);
const before=JSON.stringify(store);load();assert.equal(r('princessWardrobe.get().equipped.body'),'boy');assert.equal(r('princessWardrobe.get().equipped.skin'),'skin-deep');assert.equal(r('gameGM.modules()[1].items.length'),r('Object.keys(princessWardrobe.items).length'));assert.equal(JSON.stringify(store),before);
store={'playhouse-princess-v2':JSON.stringify({unlocked:['rose','mint','crown'],equipped:{dress:'mint',headwear:'crown',shoes:'rose-shoes',hair:'long-hair'}})};load();assert.equal(r('princessWardrobe.get().equipped.dress'),'mint');assert.equal(r('princessWardrobe.get().equipped.body'),'girl');assert.equal(r('princessWardrobe.get().equipped.headwear'),'crown');
console.log('PASS V1.2.0 compatible avatar customization and full GM item catalogue');
