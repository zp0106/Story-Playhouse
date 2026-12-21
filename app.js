'use strict';
const $=id=>document.getElementById(id),stage=$('stage');
let place='home',storyRoute=true,travel=0,bgmOn=true,audioStarted=false;
try{const s=JSON.parse(localStorage.getItem('playhouse-ch1')||'null');if(s&&Number.isInteger(s.mask))travel=s.mask&15;if(s)rainBand.select(s.soundSet,s.bandSeed)}catch{}
function persist(){try{localStorage.setItem('playhouse-ch1',JSON.stringify({mask:travel,...rainBand.selection()}))}catch{}}
function measureViewport(){const vv=window.visualViewport;const h=Math.min(window.innerHeight,vv?.height||Infinity);if(Number.isFinite(h))document.documentElement.style.setProperty('--play-height',Math.floor(h)+'px')}
window.visualViewport?.addEventListener('resize',measureViewport);window.addEventListener('resize',measureViewport);measureViewport();
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){rainBand.pause();audioEngine.stopSpeech();audioEngine.background('band')}else if(audioStarted)audioEngine.background(place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=([id,label,cls=''])=>{
 const icon=place==='band'&&id==='returnSong'&&!storyRoute?'house':playIcons.action[id];
 return '<button type="button" id="'+id+'" class="'+cls+(icon?' pictogram':'')+'"'+(icon?' aria-label="'+label+'">'+playIcons.picture(icon):'>'+label)+'</button>';
};
function speech(){if(place==='band')rainBand.pause();const cue=narrationGuide.forPage(place,storyRoute);audioEngine.speak(cue.asset,cue.text,msg=>{const read=$('read');if(read){read.dataset.state=msg;read.setAttribute('aria-label',msg==='正在读故事'?'重听故事':'读给我听');if(msg.includes('没有')&&$('notice'))$('notice').textContent=msg;}$('audioStatus').textContent=msg})}
function go(to,route=storyRoute){if(!chapterOne.pages[to])return;
 bridgeGame.leave();rainBand.leave();audioEngine.stopSpeech();$('audioStatus').textContent='';
 place=to;storyRoute=route;audioEngine.background(to);
 const v=chapterOne.view(to,route,travel,rainBand.names(rainBand.selection().soundSet)),p=v.page;
 $('crumb').textContent=to==='home'?'第一章 · 雨天庆典':p.k;
 const module=to==='bridge'?bridgeGame.markup():to==='band'?rainBand.markup():'';
 stage.className='view-'+to;
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+v.art+(to==='band'?'<div id="lineup"></div>':'')+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+p.k+'</p><div class="panel-top"><h1 id="title">'+p.title+'</h1>'+button(['read','读给我听','listen'])+'</div><p class="copy">'+p.text+'</p>'+module+'<p class="hint" id="notice" role="status">'+v.notice+'</p><div class="actions">'+v.buttons.map(button).join('')+'</div>'+(to==='home'?button(['install','怎样全屏游玩','quiet install-link'])+button(['narrator','换旁白（'+audioEngine.voiceChoice().toUpperCase()+'）','quiet install-link']):'')+'</section></div>';
 if(to==='bridge')bridgeGame.mount({root:stage,art:$('art'),notice:$('notice'),test:$('test')});
 if(to==='band')rainBand.mount({root:stage,lineup:$('lineup'),art:$('art'),notice:$('notice'),back:$('returnSong'),storyRoute:route});
 stage.focus({preventScroll:true});
}
$('book').addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.id==='install'){$('installDialog').showModal?.();return}
 const firstGesture=!audioStarted;
 if(firstGesture){audioStarted=audioEngine.ready();if(audioStarted)$('music').textContent='配乐：开';if(b.id!=='read')audioEngine.background(place)}
 if(b.id==='music'){if(firstGesture&&audioStarted)return;if(audioEngine.needsRetry()&&bgmOn){audioEngine.ready();audioEngine.background(place);return}bgmOn=!bgmOn;audioEngine.setMusic(bgmOn);b.textContent=bgmOn?'配乐：开':'配乐：关';b.setAttribute('aria-pressed',String(bgmOn));return}
 if(b.id==='narrator'){b.textContent='换旁白（'+audioEngine.changeVoice().toUpperCase()+'）';speech();return}
 if(b.id==='read'){speech();return}
 if(place==='bridge'&&bridgeGame.press(b,bits=>{travel=bits;persist();go(storyRoute?'arrival':'home')}))return;
 if(place==='band'&&(b.dataset.track||b.id==='startBand'||b.id==='resetBand')){audioEngine.stopSpeech();if(rainBand.press(b))return;}
 const dest=chapterOne.routeFor[b.id];if(dest){if(dest[0]==='bridge')bridgeGame.reset();go(...dest);return}
 if(b.id==='back'){go(storyRoute?'intro':'home');return}
 if(b.id==='returnSong'){if(storyRoute){if(rainBand.chosen().length){rainBand.lockIn();persist();go('end')}}else go('home');return}
 if(b.id==='playSong'){
  audioEngine.stopSpeech();audioEngine.background('band');
  if(rainBand.replay(()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='谢幕啦！你可以换一组再试。'},()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='声音没播出来，再点一次试试。'}))$('notice').textContent='你的庆典曲正在响。';
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&place!=='home'){e.preventDefault();if(place==='bridge')go(storyRoute?'intro':'home');else if(place==='band')go(storyRoute?'arrival':'home');else go('home')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rainBand.pause();audioEngine.stopSpeech();audioEngine.background('band')}else if(!canOrient.matches)audioEngine.background(place)});
fit();go('home');
