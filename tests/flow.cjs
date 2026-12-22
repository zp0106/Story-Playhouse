const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',dataset:{},classList:{remove(){},add(){},toggle(){}},setAttribute(k,v){this[k]=v},focus(){},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false}});return els.get(id)};
let timers=new Map(),next=0,listeners={},speechDone=null,playing=false,lastReplay,speeches=[],stored={};
const rainMusic={cue(){},preview(){},setDucking(){},setVolume(){},running:()=>playing,stop(){playing=false},play(c,order,o){playing=true;if(o.once)lastReplay=order();return true}};
const audioEngine={ready:()=>true,background(){},stopSpeech(){speechDone=null},speak:(page,t,cb)=>{speeches.push([page,t]);speechDone=cb;cb('正在读故事')},voiceChoice:()=>'a',changeVoice:()=>'b',setMusic(){},setVolume(){},musicContext:()=>({})};
const ctx=vm.createContext({rainMusic,playFeedback:{play(){}},document:{hidden:false,documentElement:{style:{setProperty(){}}},body:{append(){}},getElementById:id=>{const e=el(id);e.addEventListener=(k,f)=>{listeners[id+':'+k]=f};return e},addEventListener(k,f){listeners[k]=f}},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},localStorage:{getItem:k=>stored[k]||null,setItem:(k,s)=>{stored[k]=s}},clearTimeout:id=>timers.delete(id),setTimeout:fn=>{timers.set(++next,fn);return next},audioEngine,console});
const paths=['progress.js','princess.js','world.js','characters.js','art.js','exploration.js','collection.js','hints.js','settings.js','icons.js','book/guide.js','book/chapter-one.js','games/bridge.js','games/rain-score.js','games/rain-band.js','games/music-puzzle.js','games/garden/catalog.js','games/garden/state.js','games/garden/art.js','gm.js','games/garden/game.js','app.js'];for(const f of paths)vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const tap=(id,dataset={})=>listeners['book:click']({target:{closest:()=>({...el(id),dataset})}}),settings=(id,dataset={})=>listeners['settingsDialog:click']({target:{closest:()=>({...el(id),dataset})}});
const finish=()=>{const f=speechDone;speechDone=null;f?.('朗读结束')};
const fire=()=>{const [id,f]=[...timers][0]||[];if(f){timers.delete(id);f()}};
const html=()=>el('stage').innerHTML;const state=()=>JSON.parse(stored['playhouse-progress-v040']);const value=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx));
tap('world-begin',{worldAction:'begin'});assert.match(html(),/桥不见了/);assert.match(html(),/小姑娘，点我说话/);tap('world-gameBridge',{worldAction:'gameBridge'});assert.match(html(),/让小车过河/);fire();
tap('left',{board:'4'});tap('world-test',{worldAction:'test'});assert.match(el('notice').textContent,/先停/);fire();
tap('pier',{board:'2'});tap('right',{board:'8'});tap('world-test',{worldAction:'test'});fire();assert.match(html(),/小姑娘到啦/);assert.equal(state().stage,'puzzle');assert.equal(state().bridge,14);assert.ok(value('princessWardrobe.get().unlocked').includes('bow'));assert.match(html(),/获得小兔蝴蝶结/);finish();fire();assert.match(html(),/帮伙伴找乐器/);
assert.equal((html().match(/data-match=/g)||[]).length,4);tap('rabbit',{character:'rabbit'});assert.match(speeches.at(-1)[1],/叮叮响/);tap('wrong',{match:'drum'});assert.equal(Object.keys(state().matches).length,0);tap('confirmMatch');assert.equal(Object.keys(state().matches).length,0);
for(const [animal,id] of Object.entries({rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'})){tap(animal,{character:animal});tap(id,{match:id});tap('confirmMatch');finish();}
assert.equal(state().stage,'end');assert.equal(value('playCollection.get()').length,4);assert.match(html(),/音乐会开始啦/);assert.match(el('wardrobe').innerHTML,/aria-label="雨后公主裙" aria-pressed="false" >/);finish();assert.deepEqual(JSON.parse(JSON.stringify(lastReplay)),['bell','drum','block','bottle']);
vm.runInContext("playCollection.discover('fish')",ctx);const before=JSON.stringify(state());settings('replayBridge');assert.match(html(),/让小车过河/);tap('long',{board:'1'});tap('world-test',{worldAction:'test'});fire();finish();fire();assert.match(html(),/帮伙伴找乐器/);assert.equal(JSON.stringify(state()),before);
settings('resumeMain');assert.match(html(),/音乐会开始啦/);settings('freeMusic');assert.match(html(),/你来指挥/);assert.equal((html().match(/data-track=/g)||[]).length,8);
tap('wood',{track:'wood'});tap('bell',{track:'bell'});tap('world-returnSong',{worldAction:'returnSong'});finish();assert.deepEqual(JSON.parse(JSON.stringify(lastReplay)),['wood','bell']);assert.equal(JSON.stringify(state()),before);
assert.ok(value("princessWardrobe.get().unlocked").includes('mint'));tap('world-wardrobe',{worldAction:'wardrobe'});assert.equal(el('childWardrobeDialog').open,true);listeners['childWardrobeDialog:click']({target:{closest:()=>({...el('outfit'),dataset:{outfit:'mint'}})}});assert.equal(value("princessWardrobe.get().outfit"),'mint');settings('resumeMain');assert.match(html(),/#80bca8/);
settings('restartMain');assert.equal(el('restartDialog').open,true);listeners['restartDialog:click']({target:{closest:()=>({...el('restartCancel'),dataset:{}})}});assert.equal(state().stage,'end');settings('restartMain');listeners['restartDialog:click']({target:{closest:()=>({...el('restartConfirm'),dataset:{}})}});assert.equal(state().stage,'intro');assert.deepEqual(state().matches,{});assert.equal(value('princessWardrobe.get().outfit'),'mint');assert.ok(value('playCollection.discoveries()').includes('fish'));assert.match(html(),/桥不见了/);
settings('restartAll');assert.equal(el('restartDialog').open,true);listeners['restartDialog:click']({target:{closest:()=>({...el('restartCancel'),dataset:{}})}});assert.equal(value('princessWardrobe.get().outfit'),'mint');settings('restartAll');listeners['restartDialog:click']({target:{closest:()=>({...el('restartConfirm'),dataset:{}})}});assert.equal(state().stage,'intro');assert.deepEqual(value('princessWardrobe.get().equipped'),{dress:'rose',shoes:'rose-shoes',hair:'long-hair',headwear:'clip'});assert.equal(value('princessWardrobe.get().unlocked').includes('mint'),false);assert.equal(value('princessWardrobe.get().unlocked').includes('crown'),false);assert.equal(value('princessWardrobe.get().unlocked').includes('bow'),false);assert.deepEqual(value('playCollection.get()'),[]);assert.deepEqual(value('playCollection.discoveries()'),[]);assert.match(el('wardrobe').innerHTML,/庆典后解锁/);tap('world-gameBridge',{worldAction:'gameBridge'});fire();tap('long',{board:'1'});tap('world-test',{worldAction:'test'});fire();finish();fire();for(const [animal,id] of Object.entries({rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'})){tap(animal,{character:animal});tap(id,{match:id});tap('confirmMatch');finish()}assert.equal(state().stage,'end');assert.equal(value('princessWardrobe.get().outfit'),'rose');for(const part of ['mint','mint-shoes','crown'])assert.ok(value('princessWardrobe.get().unlocked').includes(part));assert.match(html(),/获得公主裙/);
console.log('PASS: nonpunitive bridge, automatic transitions, four matches, celebration autoplay, isolated replays, free music, outfit reward and continuity');

// Transition continues even if the browser cannot start audio or audio never finishes.
vm.runInContext("audioStarted=false;go('arrival',false)",ctx);assert.match(html(),/小姑娘到啦/);fire();assert.match(html(),/帮伙伴找乐器/);
console.log('PASS arrival automatically transitions even with no audio');

// V1.0.0 entry and real delegated clicks from celebration.
vm.runInContext("go('end',true)",ctx);
assert.match(html(),/data-world-action="gameGarden"/);
tap('world-gameGarden',{worldAction:'gameGarden'});
assert.equal(state().stage,'garden');assert.match(html(),/一起种魔法花/);
const plot=i=>tap('plot',{worldAction:'gardenPlot'+i});
const seed=id=>tap('seed',{gardenSeed:id});
const tool=id=>tap('tool',{gardenTool:id});
const grow=(i,id)=>{seed(id);plot(i);for(const t of ['water','fertilizer','water','water']){tool(t);plot(i)}};
grow(0,'daisy');grow(1,'tulip');tool('bee');plot(0);plot(1);
assert.ok(value('gardenState.get().seeds.includes(gardenCatalog.target)'));
grow(2,value('gardenCatalog.target'));assert.ok(value('gardenState.get().complete'));
assert.ok(value("princessWardrobe.get().unlocked.includes('flower-dress')"));
assert.ok(value("princessWardrobe.get().unlocked.includes('flower-clip')"));
const oldSave=JSON.stringify(stored);
settings('settings');for(let i=0;i<6;i++)settings('gmUnlock');assert.notEqual(el('gmDialog').open,true);
settings('gmUnlock');assert.equal(el('gmDialog').open,true);assert.equal((el('gmBody').innerHTML.match(/<article>/g)||[]).length,21);
listeners['gmDialog:click']({target:{closest:()=>({...el('gmStage'),dataset:{gmStage:'1'}})}});
assert.match(el('gmBody').innerHTML,/data-stage="1"/);
listeners['gmDialog:click']({target:{closest:()=>({...el('gmClose'),dataset:{}})}});
assert.equal(el('gmDialog').open,false);assert.equal(JSON.stringify(stored),oldSave);
settings('resumeMain');assert.equal(state().stage,'garden');assert.match(html(),/一起种魔法花/);
settings('restartAll');listeners['restartDialog:click']({target:{closest:()=>({...el('restartConfirm'),dataset:{}})}});assert.equal(state().stage,'intro');assert.equal(value('gardenState.get().discovered.length'),0);assert.equal(value("princessWardrobe.get().unlocked.includes('flower-dress')"),false);
console.log('PASS V1.0.0 celebration → garden, first hybrid, dress reward, 7 tap GM, stage preview, save isolation, resume, full reset');
