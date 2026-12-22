'use strict';
const $=id=>document.getElementById(id),stage=$('stage');
let place='home',storyRoute=true,travel=storyProgress.get().bridge,bgmOn=playSettings.get().music,audioStarted=false,pageTimer=null,activeCharacter=null,playAfterNarration=false,rewardFresh=false,candidatePrompt=false,restartMode="story",bridgeGiftFresh=false,narrating=false, lastInteraction=Date.now(),idleStep=0;
function measureViewport(){const vv=window.visualViewport,h=Math.min(window.innerHeight,vv?.height||Infinity);if(Number.isFinite(h))document.documentElement.style.setProperty('--play-height',Math.floor(h)+'px')}
window.visualViewport?.addEventListener('resize',measureViewport);window.addEventListener('resize',measureViewport);measureViewport();
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){rainBand.pause();stopVoice();audioEngine.background('band')}else if(audioStarted)audioEngine.background(place==='puzzle'&&rainMusic.running()?'band':place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=([id,label,cls=''])=>'<button type="button" id="'+id+'" class="'+cls+' pictogram" aria-label="'+label+'">'+playIcons.picture(playIcons.action[id])+'</button>';
function unlock(){if(!audioStarted){audioStarted=audioEngine.ready();audioEngine.background(place)}}
function stopVoice(){narrating=false;audioEngine.stopSpeech();rainMusic.stopPreview?.();rainMusic.setDucking?.(false);if(activeCharacter){worldActors.voiceEnd($('art'),activeCharacter);activeCharacter=null}$('audioStatus').textContent=''}
function say(cue,after,kind){
 stopVoice();if(kind){activeCharacter=kind;worldActors.react($('art'),kind)}
 rainMusic.setDucking?.(true);narrating=true;
 audioEngine.speak(cue.asset,cue.text,msg=>{
  $('audioStatus').textContent=(cue.name?cue.name+'：':'')+msg;
  if(msg!=='正在读故事'){narrating=false;
   if(kind)worldActors.voiceEnd($('art'),kind);activeCharacter=null;rainMusic.setDucking?.(false);after?.();
  }
 },kind||cue.fixed?{voice:'a'}:{});
}
function speech(after){const cue=place==='end'&&!princessWardrobe.get().unlocked.includes('mint')?{asset:'guide-end-v040',text:'音乐会开始啦！听听小姑娘和伙伴们的合奏吧！'}:narrationGuide.forPage(place);say(cue,after)}
function preview(id,after){rainMusic.setDucking?.(true);audioEngine.background('band');const done=()=>{rainMusic.setDucking?.(false);if(place==='puzzle'&&!rainMusic.running())audioEngine.background('puzzle');after?.()};const ok=rainMusic.preview?.(audioEngine.musicContext(),id,done);if(!ok)done()}
function fx(kind){playFeedback.play(audioEngine.musicContext(),kind,playSettings.get().band/100)}
function bridgeFeedback(kind){fx(kind);if(kind==='retry')say({asset:'character-bridge-retry-v050',text:'小车还过不去。看看河上亮起来的缺口，再试一试！',fixed:true});if(kind==='solved')say({asset:'character-bridge-good-v050',text:'搭好了！我们坐车出发吧！',fixed:true});}
function puzzleJam(){audioEngine.background('band');if(!rainMusic.running())rainMusic.play(audioEngine.musicContext(),()=>musicPuzzle.chosen(),{seed:0,onStep:(hits,combo,step)=>{if(place==='puzzle')worldActors.beat($('art'),step||0,hits)}})}
function clueAgain(){const clue=musicPuzzle.clue();if(clue)say(worldActors.cue(clue.animal,place),()=>{if(place==='puzzle')preview(clue.id)},clue.animal)}

function characterSpeech(kind){
 playCollection.meet(kind);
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
 if(route){rewardFresh=princessWardrobe.reward('mint');applySettings()}
 rainBand.select(order,0);playAfterNarration=true;
 go('end',route);
}
function go(to,route=storyRoute){
 if(!chapterOne.pages[to])return;
 if($('collectionDialog').open)$('collectionDialog').close();if($('childWardrobeDialog').open)$('childWardrobeDialog').close();
 clearTimeout(pageTimer);pageTimer=null;bridgeGame.leave();rainBand.leave();stopVoice();
 place=to;storyRoute=route;audioEngine.background(to);lastInteraction=Date.now();idleStep=0;
 if(to==='puzzle'||to==='band'||to==='end')for(const k of ['rabbit','tiger','monkey','dog'])playCollection.meet(k);
 if(to==='puzzle'){candidatePrompt=false;musicPuzzle.reset(route?storyProgress.get().matches:{})}
 if(route&&to==='bridge')storyProgress.advance('bridge');
 const v=chapterOne.view(to,route,travel,rainBand.names(rainBand.selection().soundSet)),p=v.page;
 $('crumb').textContent=to==='home'?'第一章 · 雨天庆典':p.k;
 const module=to==='bridge'?bridgeGame.markup():to==='puzzle'?musicPuzzle.markup():to==='band'?rainBand.markup():'';
 const gameButtons=to==='band'?v.buttons:[];
 const navButtons=to==='bridge'||to==='end'?v.buttons:[];
 stage.className='view-'+to;
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+v.art+(to==='band'?'<div id="lineup"></div>':'')+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+p.k+'</p><div class="panel-top"><h1 id="title">'+p.title+'</h1></div><p class="copy">'+p.text+'</p><div class="game-tools">'+module+'<p class="hint" id="notice" role="status">'+v.notice+'</p>'+(to==='arrival'&&bridgeGiftFresh?'<div class="reward-toast" role="status"><span aria-hidden="true">🎀</span> 获得小兔蝴蝶结！</div>':'')+(to==='end'&&rewardFresh?'<div class="reward-toast" role="status"><span aria-hidden="true">★</span> 获得公主裙、皇冠和蓝色小鞋！</div>':'')+(gameButtons.length?'<div class="actions">'+gameButtons.map(button).join('')+'</div>':'')+'</div>'+(navButtons.length?'<nav class="story-nav" aria-label="故事导航">'+navButtons.map(button).join('')+'</nav>':'')+'</section></div>';
 if(to==='bridge')bridgeGame.mount({root:stage,art:$('art'),notice:$('notice'),test:$('world-test')});
 if(to==='puzzle')musicPuzzle.mount({root:stage,art:$('art'),notice:$('notice')});
 if(to==='band')rainBand.mount({root:stage,lineup:$('lineup'),art:$('art'),notice:$('notice'),back:$('world-returnSong'),storyRoute:route});
 stage.focus({preventScroll:true});
 if(to==='arrival')pageTimer=setTimeout(()=>arrivalNext(route),2800);
 if(audioStarted&&to!=='home'){
  if(to==='arrival'){if(bridgeGiftFresh){fx('reward');say({asset:'character-bridge-gift-v090',text:'小兔送你蝴蝶结啦！',fixed:true},null,'rabbit')}else say({asset:'character-bridge-arrive-v090',text:'到啦，我们去找乐器！',fixed:true})}
  else if(to==='end'&&playAfterNarration){playAfterNarration=false;pageTimer=setTimeout(()=>{if(place==='end')playCelebration()},14000);const done=()=>{if(place==='end'){clearTimeout(pageTimer);playCelebration()}};if(rewardFresh){fx('reward');say({asset:'character-reward-v060',text:'恭喜你！赢得了公主裙、皇冠和小蓝鞋！点开礼物盒，想怎么搭配都可以。',fixed:true},done)}else speech(done)}
  else speech();
 }
}
function solveBridge(bits){travel=bits;bridgeGiftFresh=false;if(storyRoute){storyProgress.bridge(bits);bridgeGiftFresh=princessWardrobe.reward('bridge');playCollection.meet('rabbit');applySettings()}go('arrival',storyRoute)}
function audition(id){
 const result=musicPuzzle.preview(id);
 if(result.kind==='need-animal'){say({asset:'character-match-need-v050',text:'先找一个小伙伴，听听它的声音吧。',fixed:true});return}
 if(result.kind!=='preview')return;
 stopVoice();preview(id,()=>{if(place==='puzzle'&&!candidatePrompt){candidatePrompt=true;say({asset:'character-match-preview-v050',text:'听听这个声音，选好了就点绿色的勾。',fixed:true})}});
}
function handleMatch(){
 const result=musicPuzzle.confirm();
 if(result.kind==='need-animal'){characterSpeech('hero');return}
 if(result.kind==='need-instrument')return;
 if(result.kind==='retry'){
  fx('retry');const cue=result.hint?{asset:'character-hint-v050',text:'这个声音不太一样。没关系，试试正在发光的乐器。',fixed:true}:{asset:'character-match-retry',text:'再听听我的声音，换一个试试吧。',fixed:true};
  say(cue,()=>{if(place==='puzzle')preview(musicPuzzle.targets[result.animal])},result.animal);return;
 }
 if(storyRoute)storyProgress.match(result.animal,result.id);
 fx('match');puzzleJam();
 if(result.kind==='complete'){say({asset:'character-match-good',text:'找到了，谢谢你！',fixed:true},()=>{if(place==='puzzle')finishPuzzle()},result.animal);pageTimer=setTimeout(()=>{if(place==='puzzle')finishPuzzle()},2300);return}
 say({asset:'character-match-good',text:'找到了，谢谢你！',fixed:true},null,result.animal);
}
function showWardrobe(){applySettings();$('childWardrobeDialog').showModal?.()}
function handleAction(b){
 lastInteraction=Date.now();
 unlock();
 if(b.id==='openCollection'){$('collectionBody').innerHTML=playCollection.markup();$('collectionDialog').showModal?.();return}
 if(b.id==='settings'){applySettings();$('settingsDialog').showModal?.();return}
 if(b.dataset.character){characterSpeech(b.dataset.character);return}
 if(b.id==='wardrobe'){showWardrobe();return}
 if(b.id==='read'){if(place==='end')clearTimeout(pageTimer);speech();return}
 if(b.id==='begin'){rewardFresh=false;restoreMainSelection();if(storyProgress.get().stage==='bridge')bridgeGame.reset();go(storyProgress.get().stage,true);return}
 if(b.id==='gameBridge'){bridgeGame.reset();go('bridge',storyRoute);bridgeGame.press({id:'test',dataset:{}},solveBridge);return}
 if(place==='bridge'&&(b.dataset.board||b.id==='test')){stopVoice();audioEngine.background(place);if(bridgeGame.press(b,solveBridge,bridgeFeedback))return}
 if(place==='puzzle'&&b.dataset.match){audition(b.dataset.match);return}
 if(place==='puzzle'&&b.id==='confirmMatch'){handleMatch();return}
 if(place==='puzzle'&&b.id==='replayClue'){clueAgain();return}
 if(place==='band'&&(b.dataset.track||b.id==='startBand'||b.id==='resetBand')){stopVoice();if(rainBand.press(b))return}
 if(b.id==='home'||b.id==='againHome'){rewardFresh=false;go('home',true);return}
 if(b.id==='back'){go(storyRoute?'intro':'home',storyRoute);return}
 if(b.id==='againBand'){rewardFresh=false;rainBand.select(rainBand.selection().soundSet,rainBand.selection().bandSeed);go('band',false);return}
 if(b.id==='returnSong'&&rainBand.chosen().length){rainBand.lockIn();playAfterNarration=true;go('end',false);return}
 if(b.id==='playSong'){clearTimeout(pageTimer);playCelebration()}
}
$('book').addEventListener('click',ev=>{const el=ev.target.closest('button,[data-world-action],[data-character],[data-surprise]');if(!el)return;if(el.dataset?.surprise){lastInteraction=Date.now();unlock();const discovery=el.dataset.surprise;if(exploration.activate(el))fx('discover-'+discovery);return}if(el.dataset?.worldAction)handleAction({id:el.dataset.worldAction,dataset:el.dataset,setAttribute:(...args)=>el.setAttribute(...args)});else handleAction(el)});
$('book').addEventListener('keydown',ev=>{const el=ev.target.closest?.('[data-world-action],[data-character],[data-surprise]');if(el&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDialog').open&&!$('installDialog').open&&!$('childWardrobeDialog').open&&!$('restartDialog').open&&!$('collectionDialog').open&&place!=='home'){e.preventDefault();go('home',true)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rainBand.pause();stopVoice();audioEngine.background('band')}else if(!canOrient.matches)audioEngine.background(place==='puzzle'&&rainMusic.running()?'band':place)});
function applySettings(){const prefs=playSettings.get();bgmOn=prefs.music;audioEngine.setMusic(bgmOn);audioEngine.setVolume?.(prefs.bg/100);rainMusic.setVolume?.(prefs.band/100);$('music').textContent=bgmOn?'开':'关';$('music').setAttribute('aria-pressed',String(bgmOn));$('bgVolume').value=prefs.bg;$('bandVolume').value=prefs.band;$('bgValue').textContent=prefs.bg+'%';$('bandValue').textContent=prefs.band+'%';$('narrator').textContent=audioEngine.voiceChoice().toUpperCase()+' '+(audioEngine.voiceChoice()==='a'?'女声':'备选');$('wardrobe').innerHTML=princessWardrobe.wardrobeMarkup();$('childWardrobe').innerHTML=princessWardrobe.wardrobeMarkup()}
function refreshOutfit(){const node=$('art')?.querySelector?.('[data-character="hero"]');if(!node)return;const m=node.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/);if(m)node.outerHTML=princessWardrobe.render(+m[1],+m[2],+m[3])}
$('settingsDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id==='restartMain'||b.id==='restartAll'){restartMode=b.id==='restartAll'?'all':'story';$('restartTitle').textContent=restartMode==='all'?'完全重置游戏？':'重新开始主线？';$('restartCopy').textContent=restartMode==='all'?'清空所有关卡进度、乐器配对、已解锁的服装、伙伴图鉴、隐藏发现及当前穿着，恢复普通小姑娘。音量和旁白设置保留。此操作会清空已有收藏。':'清空故事进度，从第一关重新开始。已获得的衣服和音量设置会保留。';$('restartConfirm').textContent=restartMode==='all'?'确认全新开始':'确认重新开始';$('restartDialog').showModal?.();return}
 if(b.id==='settingsClose'){$('settingsDialog').close();return}
 if(b.id==='install'){$('installDialog').showModal?.();return}
 if(b.id==='music'){playSettings.patch({music:!bgmOn});applySettings();return}
 if(b.id==='narrator'){stopVoice();audioEngine.changeVoice();applySettings();return}
 if(b.dataset.outfit){if(princessWardrobe.equip(b.dataset.outfit)){refreshOutfit();applySettings()}return}
 if(b.id==='resumeMain'||b.id==='replayBridge'||b.id==='replayPuzzle'||b.id==='freeMusic'){
  $('settingsDialog').close();unlock();
  if(b.id==='resumeMain'){restoreMainSelection();if(storyProgress.get().stage==='bridge')bridgeGame.reset();go(storyProgress.get().stage,true)}
  else if(b.id==='replayBridge'){rewardFresh=false;bridgeGame.reset();travel=0;go('bridge',false)}
  else if(b.id==='replayPuzzle'){rewardFresh=false;go('puzzle',false)}
  else{rainBand.select([],0);go('band',false)}
 }
});
$('restartDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='restartCancel'){$('restartDialog').close();return}if(b.id==='restartConfirm'){$('restartDialog').close();$('settingsDialog').close();storyProgress.reset();if(restartMode==='all'){princessWardrobe.reset();playCollection.reset();exploration.updateBadge();try{localStorage.removeItem('playhouse-ch1')}catch{};}bridgeGame.reset();musicPuzzle.reset();rainBand.select([],0);travel=0;rewardFresh=false;playAfterNarration=false;applySettings();unlock();go('intro',true)}});
$('childWardrobeDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='childWardrobeClose'){$('childWardrobeDialog').close();return}if(b.dataset.outfit&&princessWardrobe.equip(b.dataset.outfit)){refreshOutfit();applySettings();fx('match')}});
$('settingsDialog').addEventListener('input',ev=>{if(ev.target.id==='bgVolume')playSettings.patch({bg:Number(ev.target.value)});else if(ev.target.id==='bandVolume')playSettings.patch({band:Number(ev.target.value)});else return;applySettings()});
$('collectionDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='collectionClose'){stopVoice();$('collectionDialog').close();return}if(b.dataset.friend&&!b.disabled){unlock();say({asset:'character-friend-'+b.dataset.friend+'-v070',text:worldActors.names[b.dataset.friend]+'，你好呀！',fixed:true})}});
const checkIdle=()=>{
 if(!audioStarted||document.hidden||canOrient.matches||narrating||activeCharacter||$('settingsDialog').open||$('childWardrobeDialog').open||$('collectionDialog').open||$('restartDialog').open||$('installDialog').open||Date.now()-lastInteraction<20000||idleStep>=2)return;
 if(place==='bridge'&&bridgeGame.busy?.()||place==='puzzle'&&musicPuzzle.chosen().length===4)return;
 let h=idleHints.next(place,idleStep);if(!h)return;
 if(place==='bridge'&&bridgeGame.isReady?.())h=idleHints.next(place,1);
 if(place==='puzzle'&&musicPuzzle.clue())h=idleHints.next(place,1);
 const root=$('art');const target=h.target==='board'?stage.querySelector?.('[data-board="1"]'):h.target==='car'?root?.querySelector?.('#world-test'):h.target==='animal'?root?.querySelector?.('[data-character]:not([data-character="hero"]):not(.matched)'):stage.querySelector?.(musicPuzzle.candidate?.()?'#confirmMatch':'[data-match]:not(:disabled)');
 target?.classList?.add('idle-nudge');setTimeout(()=>target?.classList?.remove('idle-nudge'),2400);
 lastInteraction=Date.now();idleStep++;say({...h,fixed:true});
};
if(typeof setInterval==='function')setInterval(checkIdle,1000);
const savedStage=storyProgress.get().stage;if(savedStage==='puzzle'||savedStage==='end'){princessWardrobe.reward('bridge');playCollection.meet('rabbit')}if(savedStage==='end'){princessWardrobe.reward('mint');for(const k of ['tiger','monkey','dog'])playCollection.meet(k)}

applySettings();fit();exploration.updateBadge();go('home');
