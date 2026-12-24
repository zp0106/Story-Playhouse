const assert=require('node:assert/strict'),M=require('../games/mechanism/vendor/matter.min.js'),P=require('../games/marble/physics.js')(M);
const heights=[[234,248,248,248,248],[268,248,180,248,278]];
for(let route=0;route<=1;route++)for(let level=0;level<5;level++){const f=P.create(level,route).snapshot();assert.equal(P.goalSurface(f.parts,695),heights[route][level]);}
let prev=[];
for(let i=0;i<120;i++){const deck=P.freeChallenge(Math.random,prev);assert.equal(deck.length,5);assert(new Set(deck.map(v=>v.route+':'+v.level)).size===5);assert(new Set(deck.map(v=>v.route)).size===2);assert.notDeepEqual(deck,prev);assert(deck.every(v=>[0,1].includes(v.route)&&v.level>=0&&v.level<5));prev=deck}
const first=P.freeChallenge(()=>0);assert.notDeepEqual(first,P.freeChallenge(()=>0,first));console.log('PASS all 10 goal surface anchors and mixed unique random routes');
