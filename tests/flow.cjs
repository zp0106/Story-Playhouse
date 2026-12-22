const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const els=new Map(), element=id=>{if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',dataset:{},classList:{remove(){},add(){},toggle(){}},setAttribute(k,v){this[k]=v},focus(){},querySelectorAll(){return []}});return els.get(id)};
const listeners={};let timers=[];const plays=[],speeches=[];let saved;let playing=false,lastReplay;const rainMusic={cue(){},running:()=>playing,stop(){playing=false},play(c,order,o){playing=true;if(o.once)lastReplay=order();return true;}};
const tracks=['瓶子','木盒','小铃','铁盆'];const media=[];class FakeAudio{constructor(){media.push(this);this.paused=true;this.currentTime=0}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
const audioEngine={ready:()=>true,background(){},stopSpeech(){},speak:(page,t)=>speeches.push(t),setPlaybackSession(){},voiceChoice:()=>'a',changeVoice:()=>'b',needsRetry:()=>false,setMusic(){},setVolume(){},musicContext:()=>({})};
const ctx=vm.createContext({Audio:FakeAudio,rainMusic,document:{hidden:false,documentElement:{style:{setProperty(){}}},body:{append(){}},getElementById:id=>{const el=element(id);el.addEventListener=(k,f)=>{listeners[id==='settingsDialog'?'settings-'+k:k]=f};return el},addEventListener(k,f){listeners[k]=f}},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},localStorage:{getItem:()=>null,setItem:(k,s)=>{saved=JSON.parse(s)}},clearTimeout(){},clearInterval(){},setInterval(){return 1},setTimeout:fn=>timers.push(fn),audioEngine,console});
const path=require('node:path');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
for(const p of ['audio.js','world.js','characters.js','art.js','settings.js','icons.js','book/guide.js','book/chapter-one.js','games/bridge.js','games/rain-score.js','games/rain-music.js','games/rain-band.js','app.js'])new vm.Script(read(p));
for(const p of ['world.js','characters.js','art.js','settings.js','icons.js','book/guide.js','book/chapter-one.js','games/bridge.js','games/rain-score.js','games/rain-band.js','app.js'])vm.runInContext(read(p),ctx);
function tap(id,dataset={}){listeners.click({target:{closest:()=>({...element(id),dataset})}})}
const html=()=>element('stage').innerHTML;
assert.match(html(),/翻翻游乐房/);
tap('world-begin',{worldAction:'begin'});assert.match(speeches[0],/点小车图标/);tap('rabbit',{character:'rabbit'});assert.match(speeches.at(-1),/对岸等你/);tap('world-read',{worldAction:'read'});
tap('world-gameBridge',{worldAction:'gameBridge'});
for(const value of ['1','2','4','8'])assert.match(html(),new RegExp('data-board="'+value+'"[^>]*><svg'));
assert.match(html(),/data-world-action="test"/);
tap('left',{board:'4'});tap('test');assert.match(element('notice').textContent,/先停/);assert.equal(timers.length,0);
tap('pier',{board:'2'});tap('right',{board:'8'});tap('test');timers.shift()();assert.match(html(),/小车过来了/);assert.equal(saved.mask,14);
tap('againBridge');tap('long',{board:'1'});tap('test');timers.shift()();assert.equal(saved.mask,1);
tap('world-gameBand',{worldAction:'gameBand'});
assert.equal((html().match(/data-track="[^"]+"[^>]*><svg/g)||[]).length,8);
assert.match(read('index.html'),/id="version"[^>]*>V0\.3\.0</);
tap('wood',{track:'wood'});tap('bell',{track:'bell'});tap('bottle',{track:'bottle'});tap('world-returnSong',{worldAction:'returnSong'});
assert.match(html(),/这首歌是你的/);assert.deepEqual(saved.soundSet,['wood','bell','bottle']);
tap('world-playSong',{worldAction:'playSong'});assert.equal(element('notice').textContent,'你的庆典曲正在响。');assert.deepEqual(JSON.parse(JSON.stringify(lastReplay)),['wood','bell','bottle']);
tap('againBand');tap('resetBand');assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(rainBand.chosen())',ctx)),[]);assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(rainBand.selection().soundSet)',ctx)),['wood','bell','bottle']);
tap('bell',{track:'bell'});tap('wood',{track:'wood'});assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(rainBand.chosen())',ctx)),['bell','wood']);
tap('home');tap('directBand');assert.match(html(),/你来指挥/);tap('read');assert.match(speeches.at(-1),/反过来点/);assert.match(speeches.at(-1),/小房子/);tap('world-returnSong',{worldAction:'returnSong'});assert.match(html(),/翻翻游乐房/);
for(const id of ['intro','bridge','arrival','band','end']){vm.runInContext("go('"+id+"',true)",ctx);assert.match(html(),/读给我听/)}
console.log('PASS: intro/read, incomplete bridge, both complete bridges, story returns, selected-mix replay, direct access, all narration controls');

