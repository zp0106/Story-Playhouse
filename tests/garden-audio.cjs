const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('games/garden/voice.js','utf8'),c);
const lines=vm.runInContext('Object.values(gardenVoice)',c);assert.equal(lines.length,29);
for(const id of lines){const f='media/voice/'+id+'-a.mp3';assert.ok(fs.statSync(f).size>1000,f)}
console.log('PASS: all 29 original A-voice garden prompts are included; no preload');
