const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('games/shadow/puzzles.js','utf8')+'\nglobalThis.S=shadowPuzzles',c);const S=c.S;
assert.equal(S.all.length,24);assert.equal(new Set(S.all.map(p=>p.id)).size,24);
assert.equal(S.main.length,3);for(let i=0;i<3;i++){const p=S.make(S.main[i],1,()=>.5);assert.equal(p.missing.length,1);const part=p.missing[0];assert(S.match(part,part,part.x+20,part.y+8));assert(!S.match({...part,shape:'invalid'},part,part.x,part.y));assert(!S.match(part,part,part.x+100,part.y))}
for(const p of S.all){const q=S.make(p.id,3,()=>.4);assert(q.missing.length>=1&&q.missing.length<=3);assert.equal(new Set(q.missing.map(x=>x.id)).size,q.missing.length);assert(q.parts.length>=q.missing.length)}
assert.notEqual(S.random(S.main[0],()=>0).id,S.main[0]);console.log('PASS 24 unique puzzles, 3 main challenges, tolerance, valid free challenges');
