'use strict';
const audioEngine=(()=>{
 let ctx,main,bgm,mix,bgTimer,bandTimer,gui=[],voices=[],muted=false,duck=false,scene='home',p=0,g=0,live=[],step=0;
 const bpm=.53, tracks=['瓶子','木盒','小铃','铁盆'];
 const hz=n=>440*2**((n-69)/12);
 function ready(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;if(!ctx){ctx=new C();main=ctx.createGain();main.gain.value=.65;main.connect(ctx.destination);bgm=ctx.createGain();mix=ctx.createGain();mix.gain.value=.72;bgm.connect(main);mix.connect(main);levels();}ctx.resume().catch(()=>{});return true}
 function levels(){if(ctx)bgm.gain.setTargetAtTime(muted||scene==='band'?0:duck?.011:.095,ctx.currentTime,.085)}
 function setMusic(v){muted=!v;levels()}
 function setDuck(v){duck=v;levels()}
 function note(target,when,midi,dur,level,parts=[[1,1,'sine']],group='band'){
  if(!ctx)return;
  for(const [mul,amt,wave] of parts){
   const osc=ctx.createOscillator(),a=ctx.createGain(),start=Math.max(ctx.currentTime+.003,when);
   osc.frequency.value=hz(midi)*mul;osc.type=wave;const peak=Math.max(.0002,level*amt);
   a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(peak,start+.017);a.gain.exponentialRampToValueAtTime(.0001,start+dur);
   osc.connect(a);a.connect(target);const rec={osc,group};voices.push(rec);osc.onended=()=>{voices=voices.filter(x=>x!==rec);osc.disconnect();a.disconnect()};
   osc.start(start);osc.stop(start+dur+.02);
  }
 }
 function cancel(group){for(const q of voices)if(q.group===group)try{q.osc.stop()}catch{}}
 function background(view){
  scene=view;levels();if(!ctx||bgTimer)return;
  g=ctx.currentTime+.04;
  const melody=[[60,64,67,69],[55,62,67,null],[57,60,64,67],[53,60,65,null],[60,64,67,72],[55,62,65,67],[53,60,64,65],[48,60,64,null]];
  bgTimer=setInterval(()=>{if(!ctx)return;while(g<ctx.currentTime+.11){
   const bar=Math.floor(p/4)%melody.length,t=p%4,n=melody[bar][t];
   if(n!=null&&scene!=='band'){
    note(bgm,g,n,1.35,.49,[[1,1,'sine'],[2,.12,'sine'],[1.5,.045,'sine']],'bg');
    if(!t)note(bgm,g,n-12,1.85,.27,[[1,1,'sine']],'bg');
   }
   g+=.72;p++;
  }},45);
 }
 function normalize(a){return Array.isArray(a)?tracks.filter(n=>a.includes(n)):[]}
 function bandStop(){clearInterval(bandTimer);bandTimer=null;for(const id of gui)clearTimeout(id);gui=[];cancel('band')}
 function bandPlay(getTracks,{repeat=true,onHit=()=>{},onPhrase=()=>{},onDone=()=>{}}={}){
  bandStop();if(!ready())return false;
  let next=ctx.currentTime+.08, end=Infinity;step=0;
  const show=(fn,when)=>{const id=setTimeout(()=>{gui=gui.filter(a=>a!==id);fn()},Math.max(0,(when-ctx.currentTime)*1000));gui.push(id)};
  bandTimer=setInterval(()=>{if(ctx.currentTime>end){bandStop();onDone();return}while(next<ctx.currentTime+.12&&step<(repeat?Infinity:64)){
   const i=step%16,bar=Math.floor(step/16)%4,b=normalize(getTracks()),combo=b.includes('瓶子')&&b.includes('木盒')&&b.includes('小铃');
   if(i===0)show(()=>onPhrase(combo,bar),next);
   const chord=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]][bar],timing=(x)=>x.includes(i);
   function strike(track,midi,dur,vol,wave){note(mix,next,midi,dur,vol,wave);show(()=>onHit(track),next);}
   if(b.includes('瓶子')&&timing(bar===3?[0,5,12]:[0,4,8,12]))strike('瓶子',chord[[0,2,1,2][Math.floor(i/4)]],.43,.39,[[1,1,'sine'],[2,.16,'sine'],[2.64,.08,'sine']]);
   if(b.includes('木盒')&&timing(combo&&bar===2?[2,6,9,14]:[4,11]))strike('木盒',42,.20,.16,[[1,1,'sine'],[1.73,.36,'sine']]);
   if(b.includes('小铃')&&timing(combo?[2,6,10,14]:[6,14]))strike('小铃',chord[[0,1,2,1][Math.floor(i/4)]]+12,.57,combo?.34:.24,[[1,1,'sine'],[2,.16,'sine'],[3.02,.08,'sine']]);
   if(b.includes('铁盆')&&timing(bar===2?[0,13]:[8]))strike('铁盆',47,.36,.14,[[1,1,'sine'],[2.37,.38,'sine'],[4.08,.2,'sine']]);
   step++;next+=bpm/4;
   if(!repeat&&step===64){note(mix,next,60,.68,.26);end=next+.76}
  }},42);
  return true;
 }
 let speaking=0,watch;
 function stopSpeech(){speaking++;clearTimeout(watch);if('speechSynthesis' in window)window.speechSynthesis.cancel();setDuck(false)}
 function speak(text,onState){stopSpeech();if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){onState('这台浏览器没有朗读功能');return false}
  const id=speaking,u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.88;
  const zh=window.speechSynthesis.getVoices().find(v=>/^zh[-_]CN/i.test(v.lang));if(zh)u.voice=zh;
  function finish(msg){if(id!==speaking)return;clearTimeout(watch);setDuck(false);onState(msg)}
  u.onstart=()=>{if(id===speaking){setDuck(true);onState('正在读故事')}};u.onend=()=>finish('朗读结束');u.onerror=()=>finish('这台设备没有成功读出中文');setDuck(true);
  watch=setTimeout(()=>{if(id===speaking){stopSpeech();onState('朗读已停止，可以重听')}},27000);
  window.speechSynthesis.speak(u);onState('准备朗读');return true
 }
 return {ready,background,bandPlay,bandStop,setMusic,speak,stopSpeech,normalize,tracks}
})();
