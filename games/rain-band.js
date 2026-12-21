'use strict';
const rainBand=(()=>{
 const tracks=['瓶子','木盒','小铃','铁盆'];
 let media, timer, bandReady=false,nodes,soundSet=['瓶子'],serial=0;
 function normalize(a){return Array.isArray(a)?tracks.filter(n=>a.includes(n)):[]}
 function bandStop(){serial++;clearInterval(timer);if(media){media.onended=null;media.pause();}}
 function bandPlay(getTracks,{repeat=true,onHit=()=>{},onPhrase=()=>{},onDone=()=>{},onError=()=>{}}={}){
  bandStop();if(typeof Audio==='undefined')return false;
  audioEngine.setPlaybackSession();const id=serial;
  const selected=normalize(getTracks()),mask=tracks.reduce((m,n,i)=>m+(selected.includes(n)?1<<i:0),0),combo=(mask&7)===7;
  if(!media){media=new Audio();media.preload='auto';media.id='rain-player';media.hidden=true;document.body.append(media)}media.loop=repeat;
  media.src='media/band-'+mask+'.mp3';media.onended=()=>{if(id===serial){bandStop();onDone()}};
  let prev=-1;
  media.play()?.then(()=>{if(id!==serial)return;onPhrase(combo,0);timer=setInterval(()=>{
   if(media.paused||id!==serial)return;
   const step=Math.floor(media.currentTime/.53),bar=Math.floor(step/4)%4;
   if(step===prev)return;prev=step;
   onPhrase(combo,bar);if(selected.length)onHit(selected[step%selected.length]);
  },65)},e=>{if(id===serial&&e?.name!=='AbortError'){bandReady=false;onError()}});
  return true;
 }
 function leave(){bandStop();bandReady=false;nodes=null}
 function select(a){soundSet=normalize(a);if(!soundSet.length)soundSet=['瓶子']}
 function ensure(){if(!soundSet.length)soundSet=['瓶子']}
 function chosen(){return [...soundSet]}
 function markup(){return '<div class="grid" aria-label="乐器">'+tracks.map((n,i)=>'<button class="tool pictogram" aria-label="'+n+'" id="instrument'+i+'" type="button" data-track="'+n+'" aria-pressed="'+soundSet.includes(n)+'">'+playIcons.picture(['bottle','box','bell','basin'][i])+'</button>').join('')+'</div>'}
 function mount(refs){nodes=refs}
 function start(){
  if(!nodes)return;
  bandReady=bandPlay(()=>soundSet,{onHit:n=>{const x=nodes?.instrument(tracks.indexOf(n));if(x){x.classList.remove('hit');void x.offsetWidth;x.classList.add('hit')}},onError:()=>{if(nodes)nodes.notice.textContent='声音还没播出来，请再点一次让乐队响起来。'},onPhrase:(combo,bar)=>{if(!nodes)return;nodes.art.classList.toggle('combo',combo&&bar===2);nodes.notice.textContent=!soundSet.length?'现在只有安静的雨夜。':combo?'瓶子、木盒和小铃正在一问一答！':'乐队正在演奏。你可以随时加减乐器。'}});
  if(!bandReady)nodes.notice.textContent='浏览器暂时不能播放音乐。';
 }
 function press(b,storyRoute){
  if(b.id==='startBand'){start();return true}
  const n=b.dataset.track;if(!n)return false;
  soundSet=soundSet.includes(n)?soundSet.filter(x=>x!==n):normalize([...soundSet,n]);
  b.setAttribute('aria-pressed',String(soundSet.includes(n)));nodes.back.disabled=storyRoute&&!soundSet.length;
  nodes.notice.textContent=soundSet.length?'你选了：'+soundSet.join('、'):'雨声歇着，你可以再加一件乐器。';start();return true;
 }
 function replay(onDone,onError){return bandPlay(()=>soundSet,{repeat:false,onDone,onError})}
 function pause(){bandStop();bandReady=false}
 return {mount,select,chosen,markup,press,leave,ensure,replay,pause};
})();
