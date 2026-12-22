'use strict';
// Schedule independent sounds on a continuous clock; changing the arrangement never resets it.
const rainMusic=(()=>{
 const eighth=.287, timeToMidi=n=>440*2**((n-69)/12);
 const colors={glass:[[1,1,.30],[2,.2,.22],[3,.07,.09]],wood:[[.5,.8,.12],[1.5,.23,.055]],bell:[[1,.8,.39],[2.32,.32,.20],[4.1,.1,.075]],metal:[[.76,.6,.21],[1.95,.32,.13],[3.6,.22,.08]],cup:[[1,.76,.22],[2.75,.20,.13]],drum:[[.25,.8,.18],[.52,.30,.105]],chimes:[[2,.67,.41],[2.99,.22,.24]],block:[[1,.85,.19],[3.98,.19,.08]]};
 let current=null, seq=0, cachedRain=null, volume=1, duck=1;
 const kind=Object.fromEntries(rainScore.instruments.map(v=>[v.id,v.type]));
 function tone(run,event,when){
  const {c,instruments,sounds}=run;
  // Pitched phrases retain their tune even when led by a drum or metal basin.
  const isLead=event.role==='lead';
  const profile=kind[event.instrument];
  const partials=isLead&&['drum','metal','wood','block'].includes(profile)
   ? (profile==='drum'?[[1,.78,.30],[2,.10,.11]]:profile==='metal'?[[1,.88,.36],[2,.15,.18],[2.75,.04,.10]]:profile==='wood'?[[1,1,.32],[2,.14,.13],[3,.04,.07]]:[[1,.93,.34],[2.01,.12,.13],[4,.035,.06]])
   :colors[profile];
  for(const [ratio,amp,decay] of partials||[]){
   const hold=event.hold||1;
   const duration=isLead?Math.max(decay,hold*eighth*.91):Math.min(decay,hold*eighth+.08);
   const osc=c.createOscillator(), volume=c.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(timeToMidi(event.note)*ratio,when);
   if(event.instrument==='drum'&&!isLead)osc.frequency.exponentialRampToValueAtTime(timeToMidi(event.note)*ratio*.64,when+.14);
   volume.gain.setValueAtTime(.0001,when);
   const peak=Math.max(.0002,amp*event.strength*(isLead?.105:.098));
   volume.gain.exponentialRampToValueAtTime(peak,when+.018);
   if(duration>.16)volume.gain.exponentialRampToValueAtTime(Math.max(.00013,peak*(ratio===1?.42:.16)),when+duration*.66);
   volume.gain.exponentialRampToValueAtTime(.0001,when+duration);
   osc.connect(volume);volume.connect(instruments);
   sounds.add(osc);osc.onended=()=>{sounds.delete(osc);osc.disconnect();volume.disconnect()};
   osc.start(when);osc.stop(when+duration+.03);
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
  src.buffer=cachedRain.b;src.loop=true;filter.type='lowpass';filter.frequency.value=1700;level.gain.value=.018;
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
  const instruments=c.createGain();instruments.gain.value=2.8*volume*duck;
  if(typeof c.createDynamicsCompressor==='function'){const limiter=c.createDynamicsCompressor();limiter.threshold.value=-10;limiter.knee.value=12;limiter.ratio.value=5;limiter.attack.value=.003;limiter.release.value=.18;instruments.connect(limiter);limiter.connect(bus)}else instruments.connect(bus);
  const a={c,bus,instruments,step:0,when:c.currentTime+.04,ui:new Set(),sounds:new Set(),rain:null,seq:++seq,pending:[]};
  current=a;ambience(a);
  function later(fn,time){const id=setTimeout(()=>{a.ui.delete(id);if(current===a)fn()},Math.max(0,1000*(time-c.currentTime)));a.ui.add(id)}
  function pump(){
   if(current!==a||c.state!=='running')return;
   if(a.when<c.currentTime-.035){const n=Math.max(1,Math.ceil((c.currentTime-a.when)/eighth));a.step+=n;a.when+=n*eighth}
   while(a.when<c.currentTime+.09){
    const step=a.step, at=a.when;
    if(once&&step>=rainScore.songSteps){clearInterval(a.timer);later(()=>{stop();onDone()},at);return}
    const order=getOrder();const cycle=Math.floor(step/rainScore.songSteps);
    const n=rainScore.notes(order,step,cycle,seed);
    if(step%2===0&&a.pending.length){
     for(const id of [...new Set(a.pending)])if(order.includes(id)&&!n.some(e=>e.instrument===id))n.push({instrument:id,note:rainScore.cuePitch(step),strength:.29,hold:.6,role:'cue'});
     a.pending.length=0;
    }
    for(const event of n)tone(a,event,at);
    later(()=>onStep(n.map(event=>event.instrument),rainScore.finale(order,step,cycle,seed),step),at);
    a.step++;a.when+=eighth;
   }
  }
  a.timer=setInterval(pump,25);pump();return true;
 }
 function cue(id){if(current)current.pending.push(id)}
 function setVolume(v){volume=Math.max(0,Math.min(1,v));if(current)current.instruments.gain.setTargetAtTime(2.8*volume*duck,current.c.currentTime,.045)}
 function setDucking(on){duck=on ? .22 : 1;if(current)current.instruments.gain.setTargetAtTime(2.8*volume*duck,current.c.currentTime,.045)}
 const signatures={bell:[[79,0,1],[76,2,2],[79,4,2]],drum:[[45,0,.7],[45,2,.7],[48,3,1]],block:[[60,0,.8],[64,1,.8],[67,3,1.2]],bottle:[[67,0,1],[71,2,1],[74,4,1]],wood:[[60,0,1],[62,2,1],[64,4,1]]};
 let previews=new Set();
 function stopPreview(){for(const run of previews){for(const osc of run.sounds)try{osc.stop()}catch{};try{run.instruments.disconnect()}catch{}}previews.clear()}
 function preview(c,id,onDone=()=>{}){if(!c||!kind[id])return false;stopPreview();const instruments=c.createGain();instruments.gain.value=1.95*volume;instruments.connect(c.destination);const run={c,instruments,sounds:new Set()};previews.add(run);const when=c.currentTime+.035;
 const phrase=signatures[id]||[[60,0,1],[64,2,1],[67,4,1]];
 phrase.forEach(([n,beat,hold])=>tone(run,{instrument:id,note:n,strength:.8,hold,role:'cue'},when+beat*.205));
 setTimeout(()=>{if(previews.delete(run)){try{instruments.disconnect()}catch{};onDone()}},1450);return true}
 return {play,stop,running,cue,setVolume,setDucking,preview,stopPreview};
})();

