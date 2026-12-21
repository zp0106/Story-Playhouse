const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const els=new Map(), element=id=>{if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',dataset:{},setAttribute(k,v){this[k]=v},focus(){},querySelectorAll(){return []}});return els.get(id)};
const listeners={};let timers=[];const plays=[],speeches=[];let saved;
const tracks=['瓶子','木盒','小铃','铁盆'];
const audioEngine={tracks,normalize:a=>tracks.filter(x=>Array.isArray(a)&&a.includes(x)),ready:()=>true,background(){},bandStop(){},stopSpeech(){},speak:t=>speeches.push(t),bandPlay:get=>{plays.push(get());return true}};
const ctx=vm.createContext({document:{getElementById:id=>{const el=element(id);el.addEventListener=(k,f)=>{listeners[k]=f};return el},addEventListener(k,f){listeners[k]=f}},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},localStorage:{getItem:()=>null,setItem:(k,s)=>{saved=JSON.parse(s)}},setTimeout:fn=>timers.push(fn),audioEngine,scene:()=>'<svg/>',console});
const path=require('node:path');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
for(const p of ['audio.js','art.js','app.js'])new vm.Script(read(p));
vm.runInContext(read('app.js'),ctx);
function tap(id,dataset={}){listeners.click({target:{closest:()=>({...element(id),dataset})}})}
const html=()=>element('stage').innerHTML;
assert.match(html(),/翻翻游乐房/);
tap('begin');tap('read');assert.match(speeches[0],/来搭一座桥/);
tap('gameBridge');tap('left',{board:'4'});tap('test');assert.match(element('notice').textContent,/先停/);assert.equal(timers.length,0);
tap('pier',{board:'2'});tap('right',{board:'8'});tap('test');timers.shift()();assert.match(html(),/小车过来了/);assert.equal(saved.mask,14);
tap('againBridge');tap('long',{board:'1'});tap('test');timers.shift()();assert.equal(saved.mask,1);
tap('gameBand');tap('wood',{track:'木盒'});tap('bell',{track:'小铃'});tap('returnSong');
assert.match(html(),/这首歌是你的/);assert.deepEqual(saved.soundSet,['瓶子','木盒','小铃']);
tap('playSong');assert.deepEqual(JSON.parse(JSON.stringify(plays.at(-1))),saved.soundSet);
tap('home');tap('directBand');assert.match(html(),/你来指挥/);tap('returnSong');assert.match(html(),/翻翻游乐房/);
for(const id of ['intro','bridge','arrival','band','end']){vm.runInContext("go('"+id+"',true)",ctx);assert.match(html(),/读给我听/)}
console.log('PASS: intro/read, incomplete bridge, both complete bridges, story returns, selected-mix replay, direct access, all narration controls');
