const assert=require('node:assert/strict'),M=require('../games/mechanism/vendor/matter.min.js'),P=require('../games/marble/physics.js')(M);
const names=P.namesFor(1);
assert.equal(names.length,5);assert(names.every((n,i)=>n!==P.names[i]),'山丘五段机关不能复用花园的名称');
for(const level of [0,2,3,4]){const s=P.create(level,1);for(let i=0;i<1800;i++)s.step(1);assert(!s.snapshot().won,'持续向右不能绕过山丘机关 '+level)}
for(let level=0;level<5;level++){
 const s=P.create(level,1);let f=s.snapshot(),braking=false,turn=false;
 for(let i=0;i<2400;i++){
  let d=1;
  if(level===0&&!f.brakeDone){if(f.ball.x>=267)braking=true;if(braking)d=0}
  if(level===2&&!f.liftDone){if(f.ball.x>=312)braking=true;if(braking)d=0}
  if(level===3&&f.keyFound&&!f.keyReturned)d=-1;
  if(level===4){if(f.ball.x>=650)braking=true;if(braking)d=0}
  f=s.step(d);
  if(f.won)break;
 }
 assert(f.won,'山丘正确操作无法通关 '+level+' '+JSON.stringify(f));assert(f.hits.includes(names[level]),'机关必须实际激活 '+level);console.log('PASS mountain',level,names[level],f.frame)
}
