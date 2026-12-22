'use strict';
const $=id=>document.getElementById(id),stage=$('stage');
let place='home',storyRoute=true,travel=storyProgress.get().bridge,bgmOn=playSettings.get().music,audioStarted=false,pageTimer=null,activeCharacter=null,playAfterNarration=false;
function measureViewport(){const vv=window.visualViewport,h=Math.min(window.innerHeight,vv?.height||Infinity);if(Number.isFinite(h))document.documentElement.style.setProperty('--play-height',Math.floor(h)+'px')}
window.visualViewport?.addEventListener('resize',measureViewport);window.addEventListener('resize',measureViewport);measureViewport();
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){rainBand.pause();stopVoice();audioEngine.background('band')}else if(audioStarted)audioEngine.background(place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=([id,label,cls=''])=>'<button type="button" id="'+id+'" class="'+cls+' pictogram" aria-label="'+label+'">'+playIcons.picture(playIcons.action[id])+'</button>';
function unlock(){if(!audioStarted){audioStarted=audioEngine.ready();audioEngine.background(place)}}
function stopVoice(){audioEngine.stopSpeech();rainMusic.setDucking?.(false);if(activeCharacter){worldActors.voiceEnd($('art'),activeCharacter);activeCharacter=null}$('audioStatus').textContent=''}
function say(cue,after,kind){
 stopVoice();if(kind){activeCharacter=kind;worldActors.react($('art'),kind)}
 rainMusic.setDucking?.(true);
 audioEngine.speak(cue.asset,cue.text,msg=>{
  $('audioStatus').textContent=(cue.name?cue.name+'：':'')+msg;
  if(msg!=='正在读故事'){
   if(kind)worldActors.voiceEnd($('art'),kind);activeCharacter=null;rainMusic.setDucking?.(false);after?.();
  }
 },kind||cue.fixed?{voice:'a'}:{});
}
function speech(after){say(narrationGuide.forPage(place),after)}
function preview(id){rainMusic.preview?.(audioEngine.musicContext(),id)}
function characterSpeech(kind){
 if(place==='puzzle'&&kind!=='hero'){
  const pick=musicPuzzle.choose(kind);if(!pick)return;
  const cue=worldActors.cue(kind,place);say(cue,()=>{if(place==='puzzle')preview(pick.id)},kind);return;
 }
 const cue=worldActors.cue(kind,place);if(cue)say(cue,null,kind)
}
function playCelebration(){
 stopVoice();audioEngine.background('band');
 if(rainBand.replay(()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='谢幕啦！还可以自己编一首新曲。'},()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='声音没播出来，再点一次试试。'},$('art')))$('notice').textContent='你的庆典曲正在响。';
}
function restoreMainSelection(){const p=storyProgress.get();travel=p.bridge;rainBand.select(p.soundSet,p.bandSeed)}
function arrivalNext(expected){if(place!=='arrival'||storyRoute!==expected)return;clearTimeout(pageTimer);go('puzzle',expected)}
function finishPuzzle(){
 const route=storyRoute,order=musicPuzzle.chosen();
 if(route){princessWardrobe.reward('mint');applySettings()}
 rainBand.select(order,0);playAfterNarration=true;
 go('end',route);
}
function go(to,route=storyRoute){
 if(!chapterOne.pages[to])return;
 clearTimeout(pageTimer);pageTimer=null;bridgeGame.leave();rainBand.leave();stopVoice();
 place=to;storyRoute=route;audioEngine.background(to);
 if(to==='puzzle')musicPuzzle.reset(route?storyProgress.get().matches:{});
 if(route&&to==='bridge')storyProgress.advance('bridge');
 const v=chapterOne.view(to,route,travel,rainBand.names(rainBand.selection().soundSet)),p=v.page;
 $('crumb').textContent=to==='home'?'第一章 · 雨天庆典':p.k;
 const module=to==='bridge'?bridgeGame.markup():to==='puzzle'?musicPuzzle.markup():to==='band'?rainBand.markup():'';
 const gameButtons=to==='band'?v.buttons:[];
 const navButtons=to==='bridge'||to==='end'?v.buttons:[];
 stage.className='view-'+to;
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+v.art+(to==='band'?'<div id="lineup"></div>':'')+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+p.k+'</p><div class="panel-top"><h1 id="title">'+p.title+'</h1></div><p class="copy">'+p.text+'</p><div class="game-tools">'+module+'<p class="hint" id="notice" role="status">'+v.notice+'</p>'+(gameButtons.length?'<div class="actions">'+gameButtons.map(button).join('')+'</div>':'')+'</div>'+(navButtons.length?'<nav class="story-nav" aria-label="故事导航">'+navButtons.map(button).join('')+'</nav>':'')+'</section></div>';
 if(to==='bridge')bridgeGame.mount({root:stage,art:$('art'),notice:$('notice'),test:$('world-test')});
 if(to==='puzzle')musicPuzzle.mount({root:stage,art:$('art'),notice:$('notice')});
 if(to==='band')rainBand.mount({root:stage,lineup:$('lineup'),art:$('art'),notice:$('notice'),back:$('world-returnSong'),storyRoute:route});
 stage.focus({preventScroll:true});
 if(audioStarted&&to!=='home'){
  if(to==='arrival'){pageTimer=setTimeout(()=>arrivalNext(route),12500);speech(()=>arrivalNext(route))}
  else if(to==='end'&&playAfterNarration){playAfterNarration=false;pageTimer=setTimeout(()=>{if(place==='end')playCelebration()},21000);speech(()=>{if(place==='end'){clearTimeout(pageTimer);playCelebration()}})}
  else speech();
 }
}
function solveBridge(bits){travel=bits;if(storyRoute)storyProgress.bridge(bits);go('arrival',storyRoute)}
function handleMatch(id){
 const result=musicPuzzle.press(id);
 if(result.kind==='need-animal'){characterSpeech('hero');return}
 if(result.kind==='retry'){say({asset:'character-match-retry',text:'再听听我的声音，换一个试试吧。',fixed:true},()=>{if(place==='puzzle')preview(musicPuzzle.targets[result.animal])},result.animal);return}
 if(storyRoute)storyProgress.match(result.animal,id);
 if(result.kind==='complete'){say({asset:'character-match-good',text:'找到了，谢谢你！',fixed:true},()=>{if(place==='puzzle')finishPuzzle()},result.animal);pageTimer=setTimeout(()=>{if(place==='puzzle')finishPuzzle()},2300);return}
 say({asset:'character-match-good',text:'找到了，谢谢你！',fixed:true},()=>{if(place==='puzzle')preview(id)},result.animal);
}
function handleAction(b){
 unlock();
 if(b.id==='settings'){applySettings();$('settingsDialog').showModal?.();return}
 if(b.dataset.character){characterSpeech(b.dataset.character);return}
 if(b.id==='read'){if(place==='end')clearTimeout(pageTimer);speech();return}
 if(b.id==='begin'){restoreMainSelection();if(storyProgress.get().stage==='bridge')bridgeGame.reset();go(storyProgress.get().stage,true);return}
 if(b.id==='gameBridge'){bridgeGame.reset();go('bridge',storyRoute);bridgeGame.press({id:'test',dataset:{}},solveBridge);return}
 if(place==='bridge'&&(b.dataset.board||b.id==='test')){stopVoice();audioEngine.background(place);if(bridgeGame.press(b,solveBridge))return}
 if(place==='puzzle'&&b.dataset.match){handleMatch(b.dataset.match);return}
 if(place==='band'&&(b.dataset.track||b.id==='startBand'||b.id==='resetBand')){stopVoice();if(rainBand.press(b))return}
 if(b.id==='home'||b.id==='againHome'){go('home',true);return}
 if(b.id==='back'){go(storyRoute?'intro':'home',storyRoute);return}
 if(b.id==='againBand'){rainBand.select(rainBand.selection().soundSet,rainBand.selection().bandSeed);go('band',false);return}
 if(b.id==='returnSong'&&rainBand.chosen().length){rainBand.lockIn();playAfterNarration=true;go('end',false);return}
 if(b.id==='playSong'){clearTimeout(pageTimer);playCelebration()}
}
$('book').addEventListener('click',ev=>{const el=ev.target.closest('button,[data-world-action],[data-character]');if(!el)return;if(el.dataset?.worldAction)handleAction({id:el.dataset.worldAction,dataset:el.dataset,setAttribute:(...args)=>el.setAttribute(...args)});else handleAction(el)});
$('book').addEventListener('keydown',ev=>{const el=ev.target.closest?.('[data-world-action],[data-character]');if(el&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDialog').open&&!$('installDialog').open&&place!=='home'){e.preventDefault();go('home',true)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rainBand.pause();stopVoice();audioEngine.background('band')}else if(!canOrient.matches)audioEngine.background(place)});
function applySettings(){const prefs=playSettings.get();bgmOn=prefs.music;audioEngine.setMusic(bgmOn);audioEngine.setVolume?.(prefs.bg/100);rainMusic.setVolume?.(prefs.band/100);$('music').textContent=bgmOn?'开':'关';$('music').setAttribute('aria-pressed',String(bgmOn));$('bgVolume').value=prefs.bg;$('bandVolume').value=prefs.band;$('bgValue').textContent=prefs.bg+'%';$('bandValue').textContent=prefs.band+'%';$('narrator').textContent=audioEngine.voiceChoice().toUpperCase()+' '+(audioEngine.voiceChoice()==='a'?'女声':'备选');$('wardrobe').innerHTML=princessWardrobe.wardrobeMarkup()}
function refreshOutfit(){const node=$('art')?.querySelector?.('[data-character="hero"]');if(!node)return;const m=node.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/);if(m)node.outerHTML=princessWardrobe.render(+m[1],+m[2],+m[3])}
$('settingsDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id==='settingsClose'){$('settingsDialog').close();return}
 if(b.id==='install'){$('installDialog').showModal?.();return}
 if(b.id==='music'){playSettings.patch({music:!bgmOn});applySettings();return}
 if(b.id==='narrator'){stopVoice();audioEngine.changeVoice();applySettings();return}
 if(b.dataset.outfit){if(princessWardrobe.equip(b.dataset.outfit)){refreshOutfit();applySettings()}return}
 if(b.id==='resumeMain'||b.id==='replayBridge'||b.id==='replayPuzzle'||b.id==='freeMusic'){
  $('settingsDialog').close();unlock();
  if(b.id==='resumeMain'){restoreMainSelection();if(storyProgress.get().stage==='bridge')bridgeGame.reset();go(storyProgress.get().stage,true)}
  else if(b.id==='replayBridge'){bridgeGame.reset();travel=0;go('bridge',false)}
  else if(b.id==='replayPuzzle'){go('puzzle',false)}
  else{rainBand.select([],0);go('band',false)}
 }
});
$('settingsDialog').addEventListener('input',ev=>{if(ev.target.id==='bgVolume')playSettings.patch({bg:Number(ev.target.value)});else if(ev.target.id==='bandVolume')playSettings.patch({band:Number(ev.target.value)});else return;applySettings()});
if(storyProgress.get().stage==='end')princessWardrobe.reward('mint');
applySettings();fit();go('home');
