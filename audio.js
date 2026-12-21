'use strict';
const audioEngine=(()=>{
 let bg,voice,muted=false,scene='home',enabled=false,speaking=false,retry=false,token=0,storedVoice='a';
 const path=(asset)=>'media/'+asset+'.mp3';
 function setPlaybackSession(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
 }
 function ready(){
  if(typeof Audio==='undefined')return false;
  if(!bg){bg=new Audio(path('bg'));bg.preload='auto';bg.loop=true;voice=new Audio();voice.preload='none';bg.id='bg-player';voice.id='narrator-player';bg.hidden=voice.hidden=true;document.body.append(bg,voice)}
  setPlaybackSession();enabled=true;return true
 }
 function background(view){
  scene=view;if(!bg)return;
  if(muted||scene==='band'||speaking||document.hidden){bg.pause();return}
  if(!enabled||!bg.paused)return;
  const attempt=bg.play();attempt?.then(()=>{retry=false},e=>{if(e?.name!=='AbortError'){retry=true;document.getElementById('audioStatus').textContent='配乐未启动，可再点配乐按钮。'}})
 }
 function setMusic(on){muted=!on;retry=false;background(scene)}
 function needsRetry(){return retry}
 function stopSpeech(){
  token++;speaking=false;
  if(voice){voice.onended=null;voice.onerror=null;voice.pause();try{voice.currentTime=0}catch{}}
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
 }
 function voiceChoice(){
  try{return localStorage.getItem('playhouse-voice')==='b'?'b':storedVoice}catch{return storedVoice}
 }
 function changeVoice(){
  const next=voiceChoice()==='a'?'b':'a';storedVoice=next;try{localStorage.setItem('playhouse-voice',next)}catch{}return next;
 }
 function speak(page,text,onState){
  stopSpeech();
  if(!ready()){onState('这台浏览器没有音频播放功能');return false}
  speaking=true;background(scene);const id=token;
  const finish=msg=>{if(id!==token)return;speaking=false;onState(msg);background(scene)};
  const fallback=()=>{
   if(id!==token)return;
   if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){finish('朗读没有播出来，可以再点一次');return;}
   const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.9;
   const zh=window.speechSynthesis.getVoices().filter(v=>/^zh[-_]CN/i.test(v.lang));if(zh.length)u.voice=zh.find(v=>/natural|premium|enhanced/i.test(v.name))||zh[0];
   u.onstart=()=>{if(id===token)onState('正在读故事')};u.onend=()=>finish('朗读结束');u.onerror=()=>finish('朗读没有播出来，可以再点一次');window.speechSynthesis.speak(u);
  };
  voice.onended=()=>finish('朗读结束');voice.onerror=null;voice.src=path('voice/'+page+'-'+voiceChoice());
  voice.play()?.then(()=>{if(id===token)onState('正在读故事')},e=>{if(e?.name!=='AbortError')fallback()});
  return true;
 }
 return {ready,background,setMusic,needsRetry,speak,stopSpeech,voiceChoice,changeVoice,setPlaybackSession};
})();
