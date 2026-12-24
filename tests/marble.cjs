const assert=require('node:assert/strict'),M=require('../games/mechanism/vendor/matter.min.js'),P=require('../games/marble/physics.js')(M);
for(const route of [0,1]){
 for(const level of [2,3]){const s=P.create(level,route);let f;for(let i=0;i<2000;i++)f=s.step(1);assert(!f.won,'constant right must fail '+route+' '+level)}
}
for(const route of [0,1])for(let level=0;level<5;level++){
 const s=P.create(level,route);let f=s.snapshot(),waited=false,arriving=false;
 if(level===2){for(let i=0;i<35;i++)f=s.step(-1);assert(f.charged,'left charge required')}
 for(let i=0;i<2400;i++){let d=1;if(level===3&&!waited){if(f.ball.x>=211)arriving=true;if(arriving){d=0;if(f.platformReady)waited=true}}f=s.step(d);if(f.won)break}
 assert(f.won,'route '+route+' station '+level+' not passable');console.log('PASS',route,level,f.frame,f.hits)
 if(level>0)assert(f.hits.includes(P.names[level]),'actual mechanism triggered');
}
const s=P.create(0,0),before=s.snapshot();for(let i=0;i<50;i++)s.step(1);const right=s.snapshot();assert(right.ball.x>before.ball.x);for(let i=0;i<90;i++)s.step(-1);assert(s.snapshot().ball.x<right.ball.x);
for(const a of [90,-90,270]){const b=a===90?22:-22;assert(P.screenTilt(b,0,a)>20,'right-down landscape '+a);assert(P.screenTilt(-b,0,a)<-20,'left-down landscape '+a)}
assert(P.screenTilt(179,0,90)<2,'tilt wrap cannot accelerate');
console.log('PASS directional motion and screen inclination');
