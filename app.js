'use strict';
const $=id=>document.getElementById(id),stage=$('stage');
let place='home',storyRoute=true,travel=0,bgmOn=true,audioStarted=false;
try{const s=JSON.parse(localStorage.getItem('playhouse-ch1')||'null');if(s&&Number.isInteger(s.mask))travel=s.mask&15;if(s)rainBand.select(s.soundSet)}catch{}
function persist(){try{localStorage.setItem('playhouse-ch1',JSON.stringify({mask:travel,soundSet:rainBand.chosen()}))}catch{}}
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){rainBand.pause();audioEngine.stopSpeech();audioEngine.background('band')}else if(audioStarted)audioEngine.background(place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=([id,label,cls=''])=>'<button type="button" id="'+id+'" class="'+cls+'">'+label+'</button>';
function speech(){audioEngine.speak(chapterOne.pages[place].speech,msg=>{const read=$('read');if(read){read.dataset.state=msg;read.textContent=msg==='正在读故事'?'重听故事':'读给我听';if(msg.includes('没有')&&$('notice'))$('notice').textContent=msg;}$('audioStatus').textContent=msg})}
function go(to,route=storyRoute){if(!chapterOne.pages[to])return;
 bridgeGame.leave();rainBand.leave();audioEngine.stopSpeech();$('audioStatus').textContent='';
 place=to;storyRoute=route;audioEngine.background(to);
 const v=chapterOne.view(to,route,travel,rainBand.chosen()),p=v.page;
 $('crumb').textContent=to==='home'?'第一章 · 雨天庆典':p.k;
 const module=to==='bridge'?bridgeGame.markup():to==='band'?rainBand.markup():'';
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+v.art+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+p.k+'</p><h1 id="title">'+p.title+'</h1><p>'+p.text+'</p>'+module+'<p class="hint" id="notice" role="status">'+v.notice+'</p><div class="actions">'+button(['read','读给我听','listen'])+v.buttons.map(button).join('')+'</div></section></div>';
 if(to==='bridge')bridgeGame.mount({root:stage,art:$('art'),notice:$('notice'),test:$('test')});
 if(to==='band')rainBand.mount({art:$('art'),notice:$('notice'),back:$('returnSong'),instrument:i=>$('instrument'+i)});
 stage.focus({preventScroll:true});
}
$('book').addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(!audioStarted){audioStarted=audioEngine.ready();audioEngine.background(place)}
 if(b.id==='music'){bgmOn=!bgmOn;audioEngine.setMusic(bgmOn);b.textContent=bgmOn?'配乐：开':'配乐：关';b.setAttribute('aria-pressed',String(bgmOn));return}
 if(b.id==='read'){speech();return}
 if(place==='bridge'&&bridgeGame.press(b,bits=>{travel=bits;persist();go(storyRoute?'arrival':'home')}))return;
 if(place==='band'&&rainBand.press(b,storyRoute))return;
 const dest=chapterOne.routeFor[b.id];if(dest){if(dest[0]==='bridge')bridgeGame.reset();if(dest[0]==='band')rainBand.ensure();go(...dest);return}
 if(b.id==='back'){go(storyRoute?'intro':'home');return}
 if(b.id==='returnSong'){if(storyRoute){if(rainBand.chosen().length){persist();go('end')}}else go('home');return}
 if(b.id==='playSong'){
  audioEngine.stopSpeech();audioEngine.background('band');
  if(rainBand.replay(()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='谢幕啦！你可以换一组再试。'}))$('notice').textContent='你的庆典曲正在响。';
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&place!=='home'){e.preventDefault();if(place==='bridge')go(storyRoute?'intro':'home');else if(place==='band')go(storyRoute?'arrival':'home');else go('home')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rainBand.pause();audioEngine.stopSpeech();audioEngine.background('band')}else if(!canOrient.matches)audioEngine.background(place)});
fit();go('home');
