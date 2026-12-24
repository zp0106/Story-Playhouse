const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('level-map.js','utf8')+'\nglobalThis.L=levelMap',c);const L=c.L;
assert(L.available('replayBridge','intro'));assert(!L.available('replayPuzzle','intro'));assert(!L.available('freeMusic','puzzle'));assert(L.available('freeMusic','end'));
assert(L.available('replayMechanism','garden',true));assert(!L.available('freeMechanism','mechanism'));assert(L.available('freeMechanism','chapterComplete'));
assert(L.available('replayMarble','chapterComplete'));assert(!L.available('freeMarble','chapterComplete'));assert(L.available('freeMarble','marbleComplete'));
assert.equal(L.current('marbleComplete'),5);
const markup=L.markup('chapterComplete',true);assert.match(markup,/id="freeMarble" disabled/);assert.equal((markup.match(/data-level-card=/g)||[]).length,5);assert.match(markup,/第5关/);assert.match(L.markup('marbleComplete',true),/id="freeMarble"[^>]*>/);
console.log('PASS map unlocked levels, route state, free-mode lock and labels');
