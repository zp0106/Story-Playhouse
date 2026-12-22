const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const c=vm.createContext({});for(const f of ['avatar.js','princess.js','characters.js','world.js','art.js','collection.js','exploration.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
let v=s=>vm.runInContext(s,c);
for(const k of ['rabbit','tiger','monkey','dog']){const s=v('animal("'+k+'",0,0,1)');assert.match(s,new RegExp('data-art-revision="091-'+k+'"'));for(const p of ['left-foot','right-foot','left-arm','right-arm','tail'])assert.match(s,new RegExp('data-anatomy="'+p+'"'));assert.match(s,/data-character=/);assert.doesNotMatch(s,/data-art-revision="090/)}
assert.match(v("scene('puzzle')"),/data-art-revision="091-dog"/);assert.match(v("scene('bridge')"),/data-vehicle="music-van"/);assert.match(v("scene('bridge')"),/fish-travel/);
console.log('PASS V0.9.1 new art interfaces, preserved animals and scene logic');
