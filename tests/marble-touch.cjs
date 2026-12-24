const assert=require('node:assert/strict'),fs=require('node:fs'),js=fs.readFileSync('games/marble/game.js','utf8'),css=fs.readFileSync('style.css','utf8');
assert.match(css,/\.marble-controls button[^}]*-webkit-touch-callout:\s*none/,'iOS long-press callout suppression');
assert.match(css,/\.marble-controls button[^}]*-webkit-user-select:\s*none/,'iOS text selection suppression');
for(const event of ['contextmenu','selectstart','dragstart'])assert(js.includes(event),'cancel '+event);
console.log('PASS touch gesture safeguards');
