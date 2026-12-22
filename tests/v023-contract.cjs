const fs=require('node:fs');const assert=require('node:assert/strict');const f=p=>fs.readFileSync(p,'utf8');
assert.match(f('art.js'),/preserveAspectRatio="xMidYMid meet"/,'all illustrations must retain full viewBox');
assert.match(f('index.html'),/id="settingsDialog"/);assert.match(f('index.html'),/id="bandVolume"/);assert.doesNotMatch(f('book/guide.js'),/最长/);assert.match(f('games/rain-music.js'),/setVolume/);console.log('PASS: release contracts');
