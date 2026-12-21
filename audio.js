'use strict';
const audioEngine=(()=>{
 let ctx,main,bgm,mix,bgTimer,voices=[],muted=false,duck=false,scene='home',p=0,g=0;
 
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
 return {ready,background,setMusic,speak,stopSpeech,now:()=>ctx.currentTime,playTone:(...args)=>note(mix,...args),stopGroup:cancel}
})();
