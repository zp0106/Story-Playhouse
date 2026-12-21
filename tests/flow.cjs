const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const els=new Map(), element=id=>{if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',dataset:{},setAttribute(k,v){this[k]=v},focus(){},querySelectorAll(){return []}});return els.get(id)};
const listeners={};let timers=[];const plays=[],speeches=[];let saved;
const tracks=['瓶子','木盒','小铃','铁盆'];const media=[];class FakeAudio{constructor(){media.push(this);this.paused=true;this.currentTime=0}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
const audioEngine={ready:()=>true,background(){},stopSpeech(){},speak:(page,t)=>speeches.push(t),setPlaybackSession(){},voiceChoice:()=>'a',changeVoice:()=>'b',needsRetry:()=>false};
const ctx=vm.createContext({Audio:FakeAudio,document:{hidden:false,documentElement:{style:{setProperty(){}}},body:{append(){}},getElementById:id=>{const el=element(id);el.addEventListener=(k,f)=>{listeners[k]=f};return el},addEventListener(k,f){listeners[k]=f}},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},localStorage:{getItem:()=>null,setItem:(k,s)=>{saved=JSON.parse(s)}},clearTimeout(){},clearInterval(){},setInterval(){return 1},setTimeout:fn=>timers.push(fn),audioEngine,scene:()=>'<svg/>',console});
const path=require('node:path');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
for(const p of ['audio.js','art.js','icons.js','book/chapter-one.js','games/bridge.js','games/rain-band.js','app.js'])new vm.Script(read(p));
for(const p of ['icons.js','book/chapter-one.js','games/bridge.js','games/rain-band.js','app.js'])vm.runInContext(read(p),ctx);
function tap(id,dataset={}){listeners.click({target:{closest:()=>({...element(id),dataset})}})}
const html=()=>element('stage').innerHTML;
assert.match(html(),/翻翻游乐房/);
tap('begin');tap('read');assert.match(speeches[0],/来搭一座桥/);
tap('gameBridge');
for(const value of ['1','2','4','8'])assert.match(html(),new RegExp('data-board="'+value+'"[^>]*><svg'));
assert.match(html(),/id="test"[^>]*><svg/);
tap('left',{board:'4'});tap('test');assert.match(element('notice').textContent,/先停/);assert.equal(timers.length,0);
tap('pier',{board:'2'});tap('right',{board:'8'});tap('test');timers.shift()();assert.match(html(),/小车过来了/);assert.equal(saved.mask,14);
tap('againBridge');tap('long',{board:'1'});tap('test');timers.shift()();assert.equal(saved.mask,1);
tap('gameBand');
assert.equal((html().match(/data-track="[^"]+"[^>]*><svg/g)||[]).length,4);
assert.match(read('index.html'),/id="version"[^>]*>V0\.1\.1</);
tap('wood',{track:'木盒'});tap('bell',{track:'小铃'});tap('returnSong');
assert.match(html(),/这首歌是你的/);assert.deepEqual(saved.soundSet,['瓶子','木盒','小铃']);
tap('playSong');assert.equal(element('notice').textContent,'你的庆典曲正在响。');assert.equal(media.at(-1).src,'media/band-7.mp3');assert.equal(media.at(-1).loop,false);assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(rainBand.chosen())',ctx)),saved.soundSet);
tap('home');tap('directBand');assert.match(html(),/你来指挥/);tap('returnSong');assert.match(html(),/翻翻游乐房/);
for(const id of ['intro','bridge','arrival','band','end']){vm.runInContext("go('"+id+"',true)",ctx);assert.match(html(),/读给我听/)}
console.log('PASS: intro/read, incomplete bridge, both complete bridges, story returns, selected-mix replay, direct access, all narration controls');
