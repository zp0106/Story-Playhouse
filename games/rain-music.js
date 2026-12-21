'use strict';
// Schedule independent sounds on a continuous clock; changing the arrangement never resets it.
const rainMusic=(()=>{
 const eighth=.265, timeToMidi=n=>440*2**((n-69)/12);
 const colors={glass:[[1,1,.30],[2,.2,.22],[3,.07,.09]],wood:[[.5,.8,.12],[1.5,.23,.055]],bell:[[1,.8,.39],[2.32,.32,.20],[4.1,.1,.075]],metal:[[.76,.6,.21],[1.95,.32,.13],[3.6,.22,.08]],cup:[[1,.76,.22],[2.75,.20,.13]],drum:[[.25,.8,.18],[.52,.30,.105]],chimes:[[2,.67,.41],[2.99,.22,.24]],block:[[1,.85,.19],[3.98,.19,.08]]};
 let current=null, seq=0, cachedRain=null;
 const kind=Object.fromEntries(rainScore.instruments.map(v=>[v.id,v.type]));
 function tone(run,event,when){
  const {c,bus,sounds}=run;
  for(const [ratio,amp,decay] of colors[kind[event.instrument]]||[]){
   const osc=c.createOscillator(), volume=c.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(timeToMidi(event.note)*ratio,when);
   if(event.instrument==='drum')osc.frequency.exponentialRampToValueAtTime(timeToMidi(event.note)*ratio*.64,when+.14);
   volume.gain.setValueAtTime(.0001,when);
   volume.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*event.strength*.14),when+.011);
   volume.gain.exponentialRampToValueAtTime(.0001,when+decay);
   osc.connect(volume);volume.connect(bus);
   sounds.add(osc);osc.onended=()=>{sounds.delete(osc);osc.disconnect();volume.disconnect()};
   osc.start(when);osc.stop(when+decay+.03);
  }
 }
 function ambience(run){
  const {c,bus}=run;
  if(!cachedRain||cachedRain.c!==c){
   const b=c.createBuffer(1,Math.floor(2*c.sampleRate),c.sampleRate), v=b.getChannelData(0);
   let s=17,p=0;for(let i=0;i<v.length;i++){s=(1664525*s+1013904223)>>>0;p=.68*p+.32*(s/4294967296*2-1);v[i]=p}
   cachedRain={c,b};
  }
  const src=c.createBufferSource(), filter=c.createBiquadFilter(), level=c.createGain();
  src.buffer=cachedRain.b;src.loop=true;filter.type='lowpass';filter.frequency.value=2600;level.gain.value=.060;
  src.connect(filter);filter.connect(level);level.connect(bus);src.start();run.rain=src;
 }
 function stop(){
  const a=current;current=null;
  if(!a)return;clearInterval(a.timer);for(const id of a.ui)clearTimeout(id);
  try{const t=a.c.currentTime;a.bus.gain.cancelScheduledValues(t);a.bus.gain.setTargetAtTime(.0001,t,.018)}catch{}
  for(const osc of a.sounds){try{osc.stop()}catch{}}try{a.rain?.stop()}catch{};setTimeout(()=>{try{a.bus.disconnect()}catch{}},60)
 }
 function running(){return Boolean(current)}
 function play(c,getOrder,{once=false,seed=0,onStep=()=>{},onDone=()=>{}}={}){
  if(!c)return false;
  stop();const bus=c.createGain();bus.gain.value=.83;bus.connect(c.destination);
  const a={c,bus,step:0,when:c.currentTime+.04,ui:new Set(),sounds:new Set(),rain:null,seq:++seq,pending:[]};
  current=a;ambience(a);
  function later(fn,time){const id=setTimeout(()=>{a.ui.delete(id);if(current===a)fn()},Math.max(0,1000*(time-c.currentTime)));a.ui.add(id)}
  function pump(){
   if(current!==a||c.state!=='running')return;
   if(a.when<c.currentTime-.035){const n=Math.max(1,Math.ceil((c.currentTime-a.when)/eighth));a.step+=n;a.when+=n*eighth}
   while(a.when<c.currentTime+.09){
    const step=a.step, at=a.when;
    if(once&&step>=32){clearInterval(a.timer);later(()=>{stop();onDone()},at);return}
    const order=getOrder();const cycle=Math.floor(step/8);
    const n=rainScore.notes(order,step,cycle,seed);
    if(step%2===0&&a.pending.length){
     for(const id of [...new Set(a.pending)])if(order.includes(id)&&!n.some(e=>e.instrument===id))n.push({instrument:id,note:64,strength:.68});
     a.pending.length=0;
    }
    for(const event of n)tone(a,event,at);
    later(()=>onStep(n.map(event=>event.instrument),rainScore.combo(order)&&(cycle+seed)%4===3),at);
    a.step++;a.when+=eighth;
   }
  }
  a.timer=setInterval(pump,25);pump();return true;
 }
 function cue(id){if(current)current.pending.push(id)}
 return {play,stop,running,cue};
})();
