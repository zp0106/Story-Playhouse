const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({});for(const f of ['avatar.js','princess.js','characters.js','world.js','art.js','collection.js','exploration.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const v=s=>vm.runInContext(s,c);
const figures=['rabbit','tiger','monkey','dog'].map(k=>v('animal("'+k+'",0,0,1)'));for(let i=0;i<4;i++)assert.match(figures[i],new RegExp('data-species="'+['rabbit','tiger','monkey','dog'][i]+'"'));
assert.match(figures[0],/rabbit-hind-foot/);assert.match(figures[1],/tiger-broad-paw/);assert.match(figures[2],/monkey-long-arm/);assert.match(figures[3],/dog-front-paw/);
const first=v("exploration.markup('bridge')"),second=v("exploration.markup('puzzle')");assert.match(first,/fish-travel/);assert.match(first,/fish-tail/);assert.match(first,/hollow-peek/);assert.match(second,/bird-travel/);assert.match(second,/bird-wing/);assert.match(second,/bird-beak/);
assert.match(v("scene('bridge')"),/data-vehicle="music-van"/);assert.match(v("scene('bridge')"),/vehicle-window/);assert.match(v("scene('bridge')"),/vehicle-lamp/);assert.match(v("scene('bridge')"),/wheel-spokes/);
const app=fs.readFileSync('app.js','utf8');assert.match(app,/setTimeout\(\(\)=>arrivalNext\(route\),2800\)/);assert.match(app,/character-bridge-gift-v090/);
console.log('PASS V0.9.0 independent anatomical silhouettes, live fish/bird parts, transport van and transition bound');
