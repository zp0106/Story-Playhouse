'use strict';
const audioEngine=(()=>{
 let bg,voice,muted=false,scene='home',enabled=false,speaking=false,retry=false,token=0,storedVoice='a', musicVolume=1;
 let context,gain,loop,loading,webAudioFailed=false;
 const path=(asset)=>'media/'+asset+'.mp3';
 function setPlaybackSession(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
 }
 function active(){return !muted&&scene!=='band'&&!speaking&&!document.hidden}
 function playFailure(e){
  if(e?.name==='AbortError')return;
  retry=true;
  const status=document.getElementById('audioStatus');
  if(status&&!speaking)status.textContent='配乐未启动，可再点配乐按钮。';
 }
 function updateGain(){
  if(gain&&context)gain.gain.setTargetAtTime(active()?musicVolume:0,context.currentTime,.035);
 }
 function unlockMusic(){
  if(webAudioFailed)return;
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context){webAudioFailed=true;return}
   if(!context){
    context=new Context();
    gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);
    context.onstatechange=()=>{if(context.state==='running'){retry=false;updateGain()}else if(active()&&context.state!=='closed')retry=true};
   }
   if(context.state!=='running')context.resume()?.catch(playFailure);
   if(!muted&&scene!=='band'&&!loading&&!loop){
    loading=fetch(path('bg')).then(r=>{if(!r.ok)throw Error('background audio unavailable');return r.arrayBuffer()})
     .then(b=>context.decodeAudioData(b)).then(buffer=>{
      loop=context.createBufferSource();loop.buffer=buffer;loop.loop=true;loop.connect(gain);updateGain();loop.start();
      if(context.state==='running')retry=false;
     }).catch(e=>{webAudioFailed=true;playFailure(e)}).finally(()=>{loading=null});
   }
  }catch(e){webAudioFailed=true;playFailure(e)}
 }
 function ready(){
  if(typeof Audio==='undefined')return false;
  if(!bg){bg=new Audio();bg.preload='none';bg.loop=true;bg.volume=musicVolume;voice=new Audio();voice.preload='none';bg.id='bg-player';voice.id='narrator-player';bg.hidden=voice.hidden=true;document.body.append(bg,voice)}
  setPlaybackSession();enabled=true;unlockMusic();return true
 }
 function background(view){
  scene=view;if(!bg)return;
  if(context&&!webAudioFailed){if(!muted&&scene!=='band'&&!loop)unlockMusic();updateGain();return}
  if(!active()){bg.pause();return}
  if(!enabled||!bg.paused)return;
  if(!bg.getAttribute('src'))bg.src=path('bg');
  const attempt=bg.play();attempt?.then(()=>{retry=false},playFailure)
 }
 function setVolume(v){musicVolume=Math.max(0,Math.min(1,v));if(bg)bg.volume=musicVolume;updateGain()}
 function setMusic(on){muted=!on;retry=false;background(scene)}
 function needsRetry(){return retry}
 function stopSpeech(){
  token++;speaking=false;
  if(voice){voice.onended=null;voice.onerror=null;voice.pause();try{voice.currentTime=0}catch{}}
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
 }
 function voiceChoice(){
  try{return (typeof gameStore!=='undefined'?gameStore:localStorage).getItem('playhouse-voice')==='b'?'b':storedVoice}catch{return storedVoice}
 }
 function changeVoice(){
  const next=voiceChoice()==='a'?'b':'a';storedVoice=next;try{(typeof gameStore!=='undefined'?gameStore:localStorage).setItem('playhouse-voice',next)}catch{}return next;
 }
 function speak(page,text,onState,options={}){
  stopSpeech();
  if(!ready()){onState('这台浏览器没有音频播放功能');return false}
  speaking=true;background(scene);const id=token;
  const finish=msg=>{if(id!==token)return;speaking=false;onState(msg);background(scene)};
  const fallback=()=>{
   if(id!==token)return;
   if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){finish('朗读没有播出来，可以再点一次');return;}
   const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.9;
   const zh=window.speechSynthesis.getVoices().filter(v=>/^zh[-_]CN/i.test(v.lang));if(zh.length)u.voice=zh.find(v=>/ting.?ting|xiaoxiao|meijia|huihui|female|晓晓|婷婷|美佳|慧慧/i.test(v.name))||zh.find(v=>/natural|premium|enhanced/i.test(v.name))||zh[0];
   u.onstart=()=>{if(id===token)onState('正在读故事')};u.onend=()=>finish('朗读结束');u.onerror=()=>finish('朗读没有播出来，可以再点一次');window.speechSynthesis.speak(u);
  };
  if(options.native){fallback();return true}
  voice.onended=()=>finish('朗读结束');voice.onerror=null;voice.src=path('voice/'+page+'-'+(options.voice||voiceChoice()));
  voice.play()?.then(()=>{if(id===token)onState('正在读故事')},e=>{if(e?.name!=='AbortError')fallback()});
  return true;
 }
 function musicContext(){ready();return context||null}
 return {musicContext,ready,background,setMusic,setVolume,needsRetry,speak,stopSpeech,voiceChoice,changeVoice,setPlaybackSession};
})();

