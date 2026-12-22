'use strict';
const $=id=>document.getElementById(id),stage=$('stage');
let place='home',storyRoute=true,travel=0,bgmOn=playSettings.get().music,audioStarted=false;
try{const s=JSON.parse(localStorage.getItem('playhouse-ch1')||'null');if(s&&Number.isInteger(s.mask))travel=s.mask&15;if(s)rainBand.select(s.soundSet,s.bandSeed)}catch{}
function persist(){try{localStorage.setItem('playhouse-ch1',JSON.stringify({mask:travel,...rainBand.selection()}))}catch{}}
function measureViewport(){const vv=window.visualViewport;const h=Math.min(window.innerHeight,vv?.height||Infinity);if(Number.isFinite(h))document.documentElement.style.setProperty('--play-height',Math.floor(h)+'px')}
window.visualViewport?.addEventListener('resize',measureViewport);window.addEventListener('resize',measureViewport);measureViewport();
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){rainBand.pause();stopVoice();audioEngine.background('band')}else if(audioStarted)audioEngine.background(place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=([id,label,cls=''])=>{
 const icon=place==='band'&&id==='returnSong'&&!storyRoute?'house':playIcons.action[id];
 return '<button type="button" id="'+id+'" class="'+cls+(icon?' pictogram':'')+'"'+(icon?' aria-label="'+label+'">'+playIcons.picture(icon):'>'+label)+'</button>';
};
let activeCharacter=null;
function stopVoice(){audioEngine.stopSpeech();rainMusic.setDucking?.(false);if(activeCharacter){worldActors.voiceEnd($('art'),activeCharacter);activeCharacter=null}}
function speech(){stopVoice();const cue=narrationGuide.forPage(place,storyRoute);rainMusic.setDucking?.(true);audioEngine.speak(cue.asset,cue.text,msg=>{const read=$('world-read');if(read){read.dataset.state=msg;read.setAttribute('aria-label',msg==='正在读故事'?'重听故事':'读给我听');if(msg.includes('没有')&&$('notice'))$('notice').textContent=msg;}if(msg!=='正在读故事')rainMusic.setDucking?.(false);$('audioStatus').textContent=msg})}
function characterSpeech(kind){const cue=worldActors.cue(kind,place);if(!cue)return;stopVoice();activeCharacter=kind;worldActors.react($('art'),kind);rainMusic.setDucking?.(true);audioEngine.speak(cue.asset,cue.text,msg=>{if(msg!=='正在读故事'){worldActors.voiceEnd($('art'),kind);activeCharacter=null;rainMusic.setDucking?.(false)}$('audioStatus').textContent=cue.name+'：'+msg},{voice:'a'})}
function autoNarrate(){if(audioStarted&&place!=='home')speech()}
const toolsFor={bridge:['test'],band:['startBand','resetBand'],end:[]};
const navFor={bridge:['back'],arrival:['againBridge'],end:['againBand','againHome']};
function go(to,route=storyRoute){if(!chapterOne.pages[to])return;
 bridgeGame.leave();rainBand.leave();stopVoice();$('audioStatus').textContent='';
 place=to;storyRoute=route;audioEngine.background(to);
 const v=chapterOne.view(to,route,travel,rainBand.names(rainBand.selection().soundSet)),p=v.page;
 $('crumb').textContent=to==='home'?'第一章 · 雨天庆典':p.k;
 const module=to==='bridge'?bridgeGame.markup():to==='band'?rainBand.markup():'';
 stage.className='view-'+to;
 const gameButtons=v.buttons.filter(x=>(toolsFor[to]||[]).includes(x[0])&&x[0]!=='test');
 const navButtons=v.buttons.filter(x=>(navFor[to]||[]).includes(x[0]));
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+v.art+(to==='band'?'<div id="lineup"></div>':'')+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+p.k+'</p><div class="panel-top"><h1 id="title">'+p.title+'</h1></div><p class="copy">'+p.text+'</p><div class="game-tools">'+module+'<p class="hint" id="notice" role="status">'+v.notice+'</p>'+(gameButtons.length?'<div class="actions">'+gameButtons.map(button).join('')+'</div>':'')+'</div>'+(navButtons.length?'<nav class="story-nav" aria-label="故事导航">'+navButtons.map(button).join('')+'</nav>':'')+'</section></div>';
 if(to==='bridge')bridgeGame.mount({root:stage,art:$('art'),notice:$('notice'),test:$('world-test')});
 if(to==='band')rainBand.mount({root:stage,lineup:$('lineup'),art:$('art'),notice:$('notice'),back:$('world-returnSong'),storyRoute:route});
 stage.focus({preventScroll:true});autoNarrate();
}
function handleAction(b){
 const firstGesture=!audioStarted;
 if(firstGesture){audioStarted=audioEngine.ready();audioEngine.background(place)}
 if(b.id==='settings'){$('settingsDialog').showModal?.();return}
 if(b.dataset.character){characterSpeech(b.dataset.character);return}
 if(b.id==='read'){speech();return}
 if(place==='bridge'&&(b.dataset.board||b.id==='test')){stopVoice();audioEngine.background(place);if(bridgeGame.press(b,bits=>{travel=bits;persist();go(storyRoute?'arrival':'home')}))return}
 if(place==='band'&&(b.dataset.track||b.id==='startBand'||b.id==='resetBand')){stopVoice();if(rainBand.press(b))return;}
 const dest=chapterOne.routeFor[b.id];if(dest){if(dest[0]==='bridge')bridgeGame.reset();go(...dest);return}
 if(b.id==='back'){go(storyRoute?'intro':'home');return}
 if(b.id==='returnSong'){if(storyRoute){if(rainBand.chosen().length){rainBand.lockIn();persist();go('end')}}else go('home');return}
 if(b.id==='playSong'){
  stopVoice();audioEngine.background('band');
  if(rainBand.replay(()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='谢幕啦！你可以换一组再试。'},()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='声音没播出来，再点一次试试。'},$('art')))$('notice').textContent='你的庆典曲正在响。';
 }
}
$('book').addEventListener('click',ev=>{
 const el=ev.target.closest('button,[data-world-action],[data-character]');if(!el)return;
 if(el.dataset?.worldAction)handleAction({id:el.dataset.worldAction,dataset:el.dataset,setAttribute:(...args)=>el.setAttribute(...args)});
 else handleAction(el);
});
$('book').addEventListener('keydown',ev=>{const el=ev.target.closest?.('[data-world-action],[data-character]');if(el&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDialog').open&&!$('installDialog').open&&place!=='home'){e.preventDefault();if(place==='bridge')go(storyRoute?'intro':'home');else if(place==='band')go(storyRoute?'arrival':'home');else go('home')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rainBand.pause();stopVoice();audioEngine.background('band')}else if(!canOrient.matches)audioEngine.background(place)});
function applySettings(){
 const prefs=playSettings.get();bgmOn=prefs.music;
 audioEngine.setMusic(bgmOn);audioEngine.setVolume?.(prefs.bg/100);rainMusic.setVolume?.(prefs.band/100);
 $('music').textContent=bgmOn?'开':'关';$('music').setAttribute('aria-pressed',String(bgmOn));
 $('bgVolume').value=prefs.bg;$('bandVolume').value=prefs.band;
 $('bgValue').textContent=prefs.bg+'%';$('bandValue').textContent=prefs.band+'%';
 $('narrator').textContent=audioEngine.voiceChoice().toUpperCase()+' '+(audioEngine.voiceChoice()==='a'?'女声':'备选');
}
$('settingsDialog').addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.id==='settingsClose'){$('settingsDialog').close();return}
 if(b.id==='install'){$('installDialog').showModal?.();return}
 if(b.id==='music'){playSettings.patch({music:!bgmOn});applySettings();return}
 if(b.id==='narrator'){stopVoice();audioEngine.changeVoice();applySettings();return}
});
$('settingsDialog').addEventListener('input',ev=>{if(ev.target.id==='bgVolume')playSettings.patch({bg:Number(ev.target.value)});else if(ev.target.id==='bandVolume')playSettings.patch({band:Number(ev.target.value)});else return;applySettings()});
applySettings();fit();go('home');

