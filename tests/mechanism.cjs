const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({Matter:require('../games/mechanism/vendor/matter.min.js'),console});
vm.runInContext(fs.readFileSync('games/mechanism/physics.js','utf8'),c);
let result=vm.runInContext('mechanismPhysics.simulate([])',c);assert.equal(result.won,false);
result=vm.runInContext('mechanismPhysics.simulate(mechanismPhysics.solution())',c);assert.equal(result.won,true);
assert.equal(vm.runInContext('mechanismPhysics.simulate(mechanismPhysics.solution().map(p=>({...p,y:p.y+100}))).won',c),false);
assert.notEqual(vm.runInContext('mechanismPhysics.simulate([]).ball.x',c),result.ball.x);
console.log('PASS real physics: missing ramp fails, correct ramp rings bell, displaced ramp changes result');

for(const [kind,x,y,a] of [['bell',130,92,0],['spring',203,156,0],['bumper',120,90,90],['block',170,110,0],['domino',130,83,0]]){const r=vm.runInContext('(()=>{const hits=[];const sim=mechanismPhysics.create([{id:"test",kind:'+JSON.stringify(kind)+',x:'+x+',y:'+y+',a:'+a+'}],k=>hits.push(k),true);let f;for(let i=0;i<240;i++)f=sim.step();return {hits,part:f.parts[0]}})()',c);assert.ok(r.hits.includes(kind),kind+' real collision missing');if(kind==='domino')assert.ok(Math.abs(r.part.a)>20,'domino tips physically')}
console.log('PASS each prop has physical collision or effect, domino falls');
