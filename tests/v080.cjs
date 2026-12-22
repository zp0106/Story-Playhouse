const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let store={};function load(){const ctx=vm.createContext({localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v}});for(const f of ['avatar.js','princess.js','characters.js','art.js','collection.js','exploration.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);return ctx}
let c=load();const v=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',c));const run=s=>vm.runInContext(s,c);
const a=v("exploration.markup('bridge')"),b=v("exploration.markup('puzzle')");assert.match(a,/data-surprise="fish"/);assert.match(a,/data-surprise="hollow"/);assert.doesNotMatch(a,/data-surprise="chime"/);assert.match(b,/data-surprise="chime"/);assert.match(b,/data-surprise="songbird"/);assert.doesNotMatch(b,/data-surprise="fish"/);
assert.equal(v("playCollection.discover('fish')"),true);assert.equal(v("playCollection.discover('fish')"),false);assert.doesNotMatch(v("exploration.markup('bridge')"),/data-surprise="fish"/);assert.match(v("playCollection.markup()"),/小金鱼，已发现/);
c=load();assert.ok(v("playCollection.discoveries()").includes('fish'));assert.doesNotMatch(v("exploration.markup('intro')"),/data-surprise="fish"/);run('playCollection.reset()');assert.equal(v("playCollection.discoveries()").length,0);assert.match(v("exploration.markup('arrival')"),/data-surprise="fish"/);assert.match(v("playCollection.markup()"),/未发现的秘密/);
run("princessWardrobe.reward('mint')");for(const [slot,ids] of [['dress',['rose','sky','mint']],['shoes',['rose-shoes','cream-shoes','mint-shoes']]]){const svg=ids.map(id=>v("princessWardrobe.thumbnail("+JSON.stringify(id)+")"));const paths=svg.map(s=>s.match(/d="[^"]+"/g).join(';'));assert.equal(new Set(paths).size,3,slot+' silhouettes must differ structurally')}
for(const kind of ['rabbit','tiger','monkey','dog'])assert.match(v("animal("+JSON.stringify(kind)+",0,0,1)"),/data-head-proportion="natural"/);
console.log('PASS V0.8.0 distinct clothes and shoes, unique discoveries, persistent no-duplicate collection and full reset');

// Integration of the click animation: one token, one saved discovery, one removal.
const rect={left:20,top:100,width:40,height:40}, classes=new Set();
let timers=[],tokens=[],handler,removed=false;
const fakeClass={add(x){classes.add(x)},remove(x){classes.delete(x)}};
const badge={textContent:''};
const target={classList:fakeClass,offsetWidth:20,getBoundingClientRect:()=>({left:200,top:10,width:30,height:30})};
const el={dataset:{surprise:'fish'},classList:fakeClass,setAttribute(){},removeAttribute(){},style:{},isConnected:true,getBoundingClientRect:()=>rect,querySelector:()=>({classList:fakeClass}),remove(){removed=true;this.isConnected=false}};
c.document={getElementById:id=>id==='openCollection'?target:id==='discoveryCount'?badge:null,createElement:()=>({style:{setProperty(){}},addEventListener(k,fn){handler=fn},remove(){this.removed=true}}),body:{appendChild(t){tokens.push(t)}}};c.window={matchMedia:()=>({matches:false})};c.setTimeout=f=>{timers.push(f)};c.el=el;
assert.equal(v('exploration.activate(el)'),true);assert.equal(v('exploration.activate(el)'),false);assert.equal(tokens.length,0);timers.shift()();assert.equal(tokens.length,1);assert.ok(classes.has('discovery-gone'));handler();assert.ok(removed);assert.equal(badge.textContent,'1/5');assert.ok(classes.has('collection-arrival'));
console.log('PASS flight starts after scene animation, one token only, disappears and updates badge');
