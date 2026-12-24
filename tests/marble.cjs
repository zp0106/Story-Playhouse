const assert=require('node:assert/strict'),M=require('../games/mechanism/vendor/matter.min.js'),P=require('../games/marble/physics.js')(M);
for(const route of [0,1])for(let level=0;level<5;level++){
 const s=P.create(level,route);let f;
 for(let i=0;i<2400;i++){f=s.step(1);if(f.won)break}
 assert(f.won,'route '+route+' station '+level+' not passable');console.log('PASS',route,level,f.frame,f.hits)
 if(level>0)assert(f.hits.includes(P.names[level]),'actual mechanism triggered');
}
const s=P.create(0,0),before=s.snapshot();for(let i=0;i<50;i++)s.step(1);const right=s.snapshot();assert(right.ball.x>before.ball.x);for(let i=0;i<90;i++)s.step(-1);assert(s.snapshot().ball.x<right.ball.x);
console.log('PASS directional motion');
