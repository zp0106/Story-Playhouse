'use strict';
const rainBand=(()=>{
 const bpm=.53,tracks=['瓶子','木盒','小铃','铁盆'];
 let bandTimer,gui=[],step=0,soundSet=['瓶子'],bandReady=false,nodes;
 function normalize(a){return Array.isArray(a)?tracks.filter(n=>a.includes(n)):[]}
 function bandStop(){clearInterval(bandTimer);bandTimer=null;for(const id of gui)clearTimeout(id);gui=[];audioEngine.stopGroup('band')}
 function bandPlay(getTracks,{repeat=true,onHit=()=>{},onPhrase=()=>{},onDone=()=>{}}={}){
  bandStop();if(!audioEngine.ready())return false;
  let next=audioEngine.now()+.08, end=Infinity;step=0;
  const show=(fn,when)=>{const id=setTimeout(()=>{gui=gui.filter(a=>a!==id);fn()},Math.max(0,(when-audioEngine.now())*1000));gui.push(id)};
  bandTimer=setInterval(()=>{if(audioEngine.now()>end){bandStop();onDone();return}while(next<audioEngine.now()+.12&&step<(repeat?Infinity:64)){
   const i=step%16,bar=Math.floor(step/16)%4,b=normalize(getTracks()),combo=b.includes('瓶子')&&b.includes('木盒')&&b.includes('小铃');
   if(i===0)show(()=>onPhrase(combo,bar),next);
   const chord=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]][bar],timing=(x)=>x.includes(i);
   function strike(track,midi,dur,vol,wave){audioEngine.playTone(next,midi,dur,vol,wave);show(()=>onHit(track),next);}
   if(b.includes('瓶子')&&timing(bar===3?[0,5,12]:[0,4,8,12]))strike('瓶子',chord[[0,2,1,2][Math.floor(i/4)]],.43,.39,[[1,1,'sine'],[2,.16,'sine'],[2.64,.08,'sine']]);
   if(b.includes('木盒')&&timing(combo&&bar===2?[2,6,9,14]:[4,11]))strike('木盒',42,.20,.16,[[1,1,'sine'],[1.73,.36,'sine']]);
   if(b.includes('小铃')&&timing(combo?[2,6,10,14]:[6,14]))strike('小铃',chord[[0,1,2,1][Math.floor(i/4)]]+12,.57,combo?.34:.24,[[1,1,'sine'],[2,.16,'sine'],[3.02,.08,'sine']]);
   if(b.includes('铁盆')&&timing(bar===2?[0,13]:[8]))strike('铁盆',47,.36,.14,[[1,1,'sine'],[2.37,.38,'sine'],[4.08,.2,'sine']]);
   step++;next+=bpm/4;
   if(!repeat&&step===64){audioEngine.playTone(next,60,.68,.26);end=next+.76}
  }},42);
  return true;
 }

 function leave(){bandStop();bandReady=false;nodes=null}
 function select(a){soundSet=normalize(a);if(!soundSet.length)soundSet=['瓶子']}
 function ensure(){if(!soundSet.length)soundSet=['瓶子']}
 function chosen(){return [...soundSet]}
 function markup(){return '<div class="grid" aria-label="乐器">'+tracks.map((n,i)=>'<button class="tool" id="instrument'+i+'" type="button" data-track="'+n+'" aria-pressed="'+soundSet.includes(n)+'">'+['♩','▣','♪','✦'][i]+' '+n+'</button>').join('')+'</div>'}
 function mount(refs){nodes=refs}
 function start(){
  if(bandReady||!nodes)return;
  bandReady=bandPlay(()=>soundSet,{onHit:n=>{const x=nodes?.instrument(tracks.indexOf(n));if(x){x.classList.remove('hit');void x.offsetWidth;x.classList.add('hit')}},onPhrase:(combo,bar)=>{if(!nodes)return;nodes.art.classList.toggle('combo',combo&&bar===2);nodes.notice.textContent=!soundSet.length?'现在只有安静的雨夜。':combo?'瓶子、木盒和小铃正在一问一答！':'乐队正在演奏。你可以随时加减乐器。'}});
  if(!bandReady)nodes.notice.textContent='浏览器暂时不能播放实时音乐。';
 }
 function press(b,storyRoute){
  if(b.id==='startBand'){start();return true}
  const n=b.dataset.track;if(!n)return false;
  soundSet=soundSet.includes(n)?soundSet.filter(x=>x!==n):normalize([...soundSet,n]);
  b.setAttribute('aria-pressed',String(soundSet.includes(n)));nodes.back.disabled=storyRoute&&!soundSet.length;
  nodes.notice.textContent=soundSet.length?'你选了：'+soundSet.join('、'):'雨声歇着，你可以再加一件乐器。';start();return true;
 }
 function replay(onDone){return bandPlay(()=>soundSet,{repeat:false,onDone})}
 function pause(){bandStop();bandReady=false}
 return {mount,select,chosen,markup,press,leave,ensure,replay,pause};
})();
