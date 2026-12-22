const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),z=require('node:zlib');
const html=fs.readFileSync('index.html','utf8'),source=fs.readFileSync('index.source.html','utf8');
assert.match(html,/V0\.6\.0/);assert.doesNotMatch(html,/<script\s+src=/i);assert.doesNotMatch(html,/<link\s+rel="stylesheet"/i);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.ok(scripts.length>=15);scripts.forEach(m=>new vm.Script(m[1]));
assert.match(html,/serviceWorker\.register/);assert.ok(z.gzipSync(html).length<50000);assert.match(source,/<script src="app.js/);
assert.doesNotMatch(html,/<audio[^>]*src=/);assert.doesNotMatch(html,/<link[^>]*preload[^>]*\.mp3/);
assert.match(fs.readFileSync('sw.js','utf8'),/oplayhouse-fast-080|playhouse-fast-080/);console.log('PASS: single request boot, parsed inline modular sources, version, no preload audio, compressed '+z.gzipSync(html).length+' bytes');
