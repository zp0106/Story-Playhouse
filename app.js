'use strict';
const $=id=>document.getElementById(id),stage=$('stage');
let place='home',storyRoute=true,travel=storyProgress.get().bridge,bgmOn=playSettings.get().music,audioStarted=false,pageTimer=null,activeCharacter=null,playAfterNarration=false,rewardFresh=false,candidatePrompt=false,restartMode="story",bridgeGiftFresh=false,narrating=false,dressingReturn=null, lastInteraction=Date.now(),idleStep=0;
function measureViewport(){const vv=window.visualViewport,h=Math.min(window.innerHeight,vv?.height||Infinity);if(Number.isFinite(h))document.documentElement.style.setProperty('--play-height',Math.floor(h)+'px')}
window.visualViewport?.addEventListener('resize',measureViewport);window.addEventListener('resize',measureViewport);measureViewport();
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){rainBand.pause();stopVoice();audioEngine.background('band')}else if(audioStarted)audioEngine.background(place==='puzzle'&&rainMusic.running()?'band':place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=([id,label,cls=''])=>'<button type="button" id="'+id+'" class="'+cls+' pictogram" aria-label="'+label+'">'+playIcons.picture(playIcons.action[id])+'</button>';
function unlock(){if(!audioStarted){audioStarted=audioEngine.ready();audioEngine.background(place)}}
function stopVoice(){narrating=false;audioEngine.stopSpeech();rainMusic.stopPreview?.();rainMusic.setDucking?.(false);if(activeCharacter){worldActors.voiceEnd($('art'),activeCharacter);activeCharacter=null}$('audioStatus').textContent=''}
function say(cue,after,kind){
 if(princessWardrobe.get().equipped.body==='boy'&&cue.name==='小姑娘')cue={...cue,name:'小伙伴'};
 if(princessWardrobe.get().equipped.body==='boy'&&cue.text?.includes('小姑娘')){cue={...cue,text:cue.text.replace(/小姑娘/g,'小伙伴'),asset:typeof avatarVoice!=='undefined'?avatarVoice[cue.asset]:null,native:typeof avatarVoice==='undefined'||!avatarVoice[cue.asset],name:cue.name==='小姑娘'?'小伙伴':cue.name}}
 stopVoice();if(kind){activeCharacter=kind;worldActors.react($('art'),kind)}
 rainMusic.setDucking?.(true);narrating=true;
 audioEngine.speak(cue.asset,cue.text,msg=>{
  $('audioStatus').textContent=(cue.name?cue.name+'：':'')+msg;
  if(msg!=='正在读故事'){narrating=false;
   if(kind)worldActors.voiceEnd($('art'),kind);activeCharacter=null;rainMusic.setDucking?.(false);after?.();
  }
 },cue.native?{voice:'a',native:true}:kind||cue.fixed?{voice:'a'}:{});
}
function speech(after){if(place==='shadow'){say(shadowGame.help(),after,'tiger');return}if(place==='marble'){say(marbleGame.help(),after,'tiger');return}if(place==='mechanism'){say(mechanismGame.help(),after,'monkey');return}if(place==='dressing'){say({asset:'character-dressing-welcome-v110',text:'欢迎来到换装小屋！点衣架、鞋柜和梳妆台，试试喜欢的模样。换好后点门出发吧！',fixed:true},after);return}if(place==='garden'){say(gardenGame.cue(gardenGame.help()),after,'pig');return}const cue=place==='end'&&!princessWardrobe.get().unlocked.includes('mint')?{asset:'guide-end-v040',text:'音乐会开始啦！听听小姑娘和伙伴们的合奏吧！'}:narrationGuide.forPage(place);say(cue,after)}
function preview(id,after){rainMusic.setDucking?.(true);audioEngine.background('band');const done=()=>{rainMusic.setDucking?.(false);if(place==='puzzle'&&!rainMusic.running())audioEngine.background('puzzle');after?.()};const ok=rainMusic.preview?.(audioEngine.musicContext(),id,done);if(!ok)done()}
function fx(kind){playFeedback.play(audioEngine.musicContext(),kind,playSettings.get().band/100)}
function bridgeFeedback(kind){fx(kind==='sling'?'board':kind);if(kind==='sling')say({text:'吊索会从上面拉住两块短木板。试试把两块短板都接上，再点小车！',native:true,fixed:true},null,'rabbit');if(kind==='retry')say({asset:'character-bridge-retry-v050',text:'小车还过不去。看看河上亮起来的缺口，再试一试！',fixed:true});if(kind==='solved')say({asset:'character-bridge-good-v050',text:'搭好了！我们坐车出发吧！',fixed:true});}
function puzzleJam(){audioEngine.background('band');if(!rainMusic.running())rainMusic.play(audioEngine.musicContext(),()=>musicPuzzle.chosen(),{seed:0,onStep:(hits,combo,step)=>{if(place==='puzzle')worldActors.beat($('art'),step||0,hits)}})}
function clueAgain(){const clue=musicPuzzle.clue();if(clue)say(worldActors.cue(clue.animal,place),()=>{if(place==='puzzle')preview(clue.id)},clue.animal)}

function characterSpeech(kind){
 if(place==='shadow'){shadowGame.tiger();return}
 if(place==='marble'){say({text:kind==='tiger'?'来吧，把弹珠送给小狗！':'我在终点等你哦！',native:true,fixed:true},null,kind);return}
 if(place==='mechanism'){say(kind==='pig'?{text:'我喜欢种花，也喜欢看小猴发明的新机关！',asset:'character-mechanism-pig-v120',fixed:true}:mechanismGame.help(),null,kind==='pig'?'pig':'monkey');return}
 if(place==='garden'){if(kind==='pig')playCollection.meet('pig');say(gardenGame.cue(gardenGame.help()),null,'pig');return}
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
function restoreMainSelection(){const p=storyProgress.get();travel=p.bridge;rainBand.select(p.soundSet,p.bandSeed);return ['marbleComplete','shadowComplete'].includes(p.stage)?'shadow':p.stage==='chapterComplete'?'marble':p.stage==='garden'&&gardenState.get().complete?'mechanism':p.stage==='end'?'garden':p.stage}
function arrivalNext(expected){if(place!=='arrival'||storyRoute!==expected)return;clearTimeout(pageTimer);go('puzzle',expected)}
function finishPuzzle(){
 const route=storyRoute,order=musicPuzzle.chosen();
 if(route){rewardFresh=princessWardrobe.reward('mint');applySettings();rainBand.select(order,0);playAfterNarration=false;go('garden',true);return}
 rainBand.select(order,0);playAfterNarration=true;
 go('end',false);
}
function go(to,route=storyRoute,marbleFree=false){
 if(!chapterOne.pages[to]&&to!=='garden'&&to!=='dressing'&&to!=='mechanism'&&to!=='marble'&&to!=='shadow')return;
 if(to==='marble'&&marbleFree&&!['marbleComplete','shadowComplete'].includes(storyProgress.get().stage))return;
 if(to==='shadow'&&(marbleFree?storyProgress.get().stage!=='shadowComplete':!['marbleComplete','shadowComplete'].includes(storyProgress.get().stage))&&!(typeof gameStore!=='undefined'&&gameStore.sandbox))return;
 if(to==='marble'&&!['chapterComplete','marbleComplete','shadowComplete'].includes(storyProgress.get().stage)&&!(typeof gameStore!=='undefined'&&gameStore.sandbox))return;
 if($('collectionDialog').open)$('collectionDialog').close();if($('levelMapDialog').open)$('levelMapDialog').close();
 clearTimeout(pageTimer);pageTimer=null;bridgeGame.leave();rainBand.leave();gardenGame.leave();dressingHouse.leave();mechanismGame.leave();if(typeof marbleGame!=='undefined')marbleGame.leave();if(typeof shadowGame!=='undefined')shadowGame.leave();stopVoice();
 place=to;storyRoute=route;audioEngine.background(to);lastInteraction=Date.now();idleStep=0;
 if(to==='puzzle'||to==='band'||to==='end')for(const k of ['rabbit','tiger','monkey','dog'])playCollection.meet(k);
 if(to==='puzzle'){candidatePrompt=false;musicPuzzle.reset(route?storyProgress.get().matches:{})}
 if(route&&to==='bridge')storyProgress.advance('bridge');
 if(to==='garden'){if(route)storyProgress.advance('garden');playCollection.meet('pig')}
 if(to==='mechanism'){if(route)storyProgress.advance('mechanism');playCollection.meet('monkey');playCollection.meet('pig');applySettings()}
 if(to==='marble'){playCollection.meet('tiger');playCollection.meet('dog')}
 if(to==='shadow')playCollection.meet('tiger');
 const v=to==='shadow'?{page:shadowGame.page,art:shadowGame.scene(),buttons:[],notice:''}:to==='marble'?{page:marbleGame.page,art:marbleGame.scene(),buttons:[],notice:''}:to==='mechanism'?{page:mechanismGame.page,art:mechanismGame.scene(),buttons:[],notice:''}:to==='dressing'?{page:dressingHouse.page,art:dressingHouse.scene(),buttons:[],notice:''}:to==='garden'?{page:gardenGame.page,art:gardenGame.scene(),buttons:[],notice:''}:chapterOne.view(to,route,travel,rainBand.names(rainBand.selection().soundSet)),p={...v.page};if(princessWardrobe.get().equipped.body==='boy'){p.title=p.title.replace(/小姑娘/g,'小伙伴');p.text=p.text.replace(/小姑娘/g,'小伙伴')}
 $('crumb').textContent=to==='home'?'故事冒险 · 翻翻游乐房':p.k;
 const module=to==='shadow'?'<div id="shadowPanel"></div>':to==='marble'?'<div id="marblePanel"></div>':to==='mechanism'?'<div id="mechanismPanel"></div>':to==='bridge'?bridgeGame.markup():to==='puzzle'?musicPuzzle.markup():to==='band'?rainBand.markup():to==='garden'?'<div id="gardenPanel">'+gardenGame.markup()+'</div>':to==='dressing'?'<div id="dressingPanel">'+dressingHouse.markup()+'</div>':'';
 const gameButtons=to==='band'?v.buttons:[];
 const navButtons=to==='bridge'||to==='end'?v.buttons:[];
 stage.className='view-'+to;
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+v.art+(to==='band'?'<div id="lineup"></div>':'')+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+p.k+'</p><div class="panel-top"><h1 id="title">'+p.title+'</h1></div><p class="copy">'+p.text+'</p><div class="game-tools">'+module+'<p class="hint" id="notice" role="status">'+v.notice+'</p>'+(to==='arrival'&&bridgeGiftFresh?'<div class="reward-toast" role="status"><span aria-hidden="true">🎀</span> 获得小兔蝴蝶结！</div>':'')+((to==='end'||to==='garden')&&rewardFresh?'<div class="reward-toast" role="status"><span aria-hidden="true">★</span> 获得公主裙、皇冠和蓝色小鞋！</div>':'')+(gameButtons.length?'<div class="actions">'+gameButtons.map(button).join('')+'</div>':'')+'</div>'+(navButtons.length?'<nav class="story-nav" aria-label="故事导航">'+navButtons.map(button).join('')+'</nav>':'')+'</section></div>';
 if(to==='dressing')dressingHouse.mount({art:$('art'),panel:$('dressingPanel'),feedback:fx});
 if(to==='garden')gardenGame.mount({art:$('art'),panel:$('gardenPanel'),speak:(cue,kind)=>say(cue,null,kind),feedback:fx,discover:animateGardenDiscovery,reward:syncGardenRewards,complete:finishGarden});
 if(to==='shadow')shadowGame.mount({art:$('art'),panel:$('shadowPanel'),free:marbleFree,speak:(cue,kind)=>say(cue,null,kind),complete:finishShadow,freeMode:()=>go('shadow',false,true),wardrobe:()=>{dressingReturn={place:'shadow',route:storyRoute};go('dressing',storyRoute)}});
 if(to==='marble')marbleGame.mount({art:$('art'),panel:$('marblePanel'),free:marbleFree,freeMode:()=>go('marble',false,true),feedback:fx,speak:(cue,kind)=>say(cue,null,kind),complete:finishMarble,wardrobe:()=>{dressingReturn={place:'marble',route:storyRoute};go('dressing',storyRoute)}});
 if(to==='mechanism')mechanismGame.mount({art:$('art'),panel:$('mechanismPanel'),free:!route||['chapterComplete','marbleComplete','shadowComplete'].includes(storyProgress.get().stage),won:['chapterComplete','marbleComplete','shadowComplete'].includes(storyProgress.get().stage),speak:(cue,kind)=>say(cue,null,kind),feedback:fx,complete:finishMechanism,freeMode:()=>go('mechanism',false)});
 if(to==='bridge')bridgeGame.mount({root:stage,art:$('art'),notice:$('notice'),test:$('world-test')});
 if(to==='puzzle')musicPuzzle.mount({root:stage,art:$('art'),notice:$('notice')});
 if(to==='band')rainBand.mount({root:stage,lineup:$('lineup'),art:$('art'),notice:$('notice'),back:$('world-returnSong'),storyRoute:route});
 stage.focus({preventScroll:true});
 if(to==='arrival')pageTimer=setTimeout(()=>arrivalNext(route),2800);
 if(audioStarted&&to!=='home'){
  if(to==='arrival'){if(bridgeGiftFresh){fx('reward');say({asset:'character-bridge-gift-v090',text:'小兔送你蝴蝶结啦！',fixed:true},null,'rabbit')}else say({asset:'character-arrival-story-v120',text:'小兔找到路了，小狗也把乐器送到啦！快来帮大家准备音乐庆典吧！',fixed:true})}
  else if(to==='end'&&playAfterNarration){playAfterNarration=false;pageTimer=setTimeout(()=>{if(place==='end')playCelebration()},14000);const done=()=>{if(place==='end'){clearTimeout(pageTimer);playCelebration()}};if(rewardFresh){fx('reward');say({asset:'character-reward-v060',text:'恭喜你！赢得了公主裙、皇冠和小蓝鞋！点开礼物盒，想怎么搭配都可以。',fixed:true},done)}else speech(done)}
  else if(to==='shadow')say(shadowGame.narration());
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
function animateGardenDiscovery(i,id){
 fx('flower-'+gardenCatalog.all.findIndex(f=>f.id===id));
 const source=$('art')?.querySelector?.('[data-world-action="gardenPlot'+i+'"] .garden-plant'),target=$('openCollection');if(!source||!target||!document.createElement||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect(),token=document.createElement('div');token.className='discovery-flight';token.innerHTML=gardenArt.icon(id);token.style.left=(a.left+a.width/2-32)+'px';token.style.top=(a.top+a.height/2-32)+'px';token.style.setProperty('--fly-x',(b.left+b.width/2-a.left-a.width/2)+'px');token.style.setProperty('--fly-y',(b.top+b.height/2-a.top-a.height/2)+'px');document.body.appendChild(token);let done=false;const end=()=>{if(done)return;done=true;token.remove();target.classList.remove('collection-arrival');void target.offsetWidth;target.classList.add('collection-arrival')};token.addEventListener('animationend',end,{once:true});setTimeout(end,1100);
}
function finishGarden(){if(!storyRoute)return;clearTimeout(pageTimer);say({asset:'character-garden-next-v120',text:'魔法花开啦！我们去找小猴！',fixed:true},null,'pig');pageTimer=setTimeout(()=>{if(place==='garden'&&storyRoute){rewardFresh=false;go('mechanism',true)}},3900)}
function finishMechanism(){if(!storyRoute)return;storyProgress.advance('chapterComplete');princessWardrobe.reward('mechanism');applySettings();fx('reward')}
function finishShadow(){if(storyRoute){storyProgress.advance('shadowComplete');princessWardrobe.reward('shadow');applySettings()}}
function finishMarble(){if(storyRoute){storyProgress.advance('marbleComplete');princessWardrobe.reward('marble');applySettings()}}
function syncGardenRewards(){const fresh=gardenState.rewardIds().filter(id=>princessWardrobe.reward(id));applySettings();return fresh}
function enterDressing(){if(bridgeGame.busy?.())return;dressingReturn={place,route:storyRoute};go('dressing',storyRoute)}
function leaveDressing(){const back=dressingReturn||{place:'home',route:true};dressingReturn=null;go(back.place,back.route)}
function showWardrobe(){rewardFresh=false;go('intro',false)}
function handleAction(b){
 lastInteraction=Date.now();
 unlock();
 if(b.id==='openCollection'){$('collectionBody').innerHTML=playCollection.markup();$('collectionDialog').showModal?.();return}
 if(b.id==='openLevelMap'){const p=storyProgress.get();$('levelMapCards').innerHTML=levelMap.markup(p.stage,gardenState.get().complete);$('levelMapDialog').showModal?.();return}
 if(b.id==='settings'){applySettings();$('settingsDialog').showModal?.();return}
 if(b.dataset.character){characterSpeech(b.dataset.character);return}
 if(b.id==='wardrobe'){showWardrobe();return}
 if(b.id==='enterDressing'&&['home','intro','bridge'].includes(place)){enterDressing();return}
 if(b.id==='leaveDressing'&&place==='dressing'){leaveDressing();return}
 if(place==='dressing'&&dressingHouse.press(b))return
 if(b.id==='read'){if(place==='end')clearTimeout(pageTimer);speech();return}
 if(b.id==='gameGarden'){if(['end','garden','mechanism','chapterComplete','marbleComplete','shadowComplete'].includes(storyProgress.get().stage))go('garden',true);return}
 if(place==='garden'&&gardenGame.press(b))return
 if(b.id==='marbleNext'){go('shadow',true);return}
 if(place==='shadow'&&shadowGame.press(b))return
 if(b.id==='mechNext'){go('marble',true);return}
 if(place==='marble'&&marbleGame.press(b))return
 if(place==='mechanism'&&mechanismGame.press(b))return
 if(b.id==='begin'||b.id==='resumeStory'){rewardFresh=false;const next=restoreMainSelection();if(next==='bridge')bridgeGame.reset();go(next,true);return}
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDialog').open&&!$('installDialog').open&&!$('restartDialog').open&&!$('collectionDialog').open&&!$('levelMapDialog').open&&!$('gmDialog').open&&place!=='home'){e.preventDefault();if(place==='dressing')leaveDressing();else go('home',true)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rainBand.pause();stopVoice();audioEngine.background('band')}else if(!canOrient.matches)audioEngine.background(place==='puzzle'&&rainMusic.running()?'band':place)});
function applySettings(){const prefs=playSettings.get();bgmOn=prefs.music;audioEngine.setMusic(bgmOn);audioEngine.setVolume?.(prefs.bg/100);rainMusic.setVolume?.(prefs.band/100);$('music').textContent=bgmOn?'开':'关';$('music').setAttribute('aria-pressed',String(bgmOn));$('bgVolume').value=prefs.bg;$('bandVolume').value=prefs.band;$('bgValue').textContent=prefs.bg+'%';$('bandValue').textContent=prefs.band+'%';$('narrator').textContent=audioEngine.voiceChoice().toUpperCase()+' '+(audioEngine.voiceChoice()==='a'?'女声':'备选')}
function refreshOutfit(){const node=$('art')?.querySelector?.('[data-character="hero"]');if(!node)return;const m=node.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/);if(m)node.outerHTML=princessWardrobe.render(+m[1],+m[2],+m[3])}
$('settingsDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id==='gmUnlock'){if(gameGM.tap()){openGM()}return}
 if(b.id==='restartMain'||b.id==='restartAll'){restartMode=b.id==='restartAll'?'all':'story';$('restartTitle').textContent=restartMode==='all'?'完全重置游戏？':'重新开始主线？';$('restartCopy').textContent=restartMode==='all'?'清空所有关卡进度、乐器配对、已解锁的服装、伙伴图鉴、隐藏发现、花卉图鉴及当前穿着，恢复普通小姑娘。音量和旁白设置保留。此操作会清空已有收藏。':'清空故事进度，从第一关重新开始。已获得的衣服和音量设置会保留。';$('restartConfirm').textContent=restartMode==='all'?'确认全新开始':'确认重新开始';$('restartDialog').showModal?.();return}
 if(b.id==='settingsClose'){$('settingsDialog').close();return}
 if(b.id==='install'){$('installDialog').showModal?.();return}
 if(b.id==='music'){playSettings.patch({music:!bgmOn});applySettings();return}
 if(b.id==='narrator'){stopVoice();audioEngine.changeVoice();applySettings();return}
});
$('levelMapDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id==='levelMapClose'){$('levelMapDialog').close();return}
 const ms=storyProgress.get().stage,garden=gardenState.get().complete;if(b.disabled||!levelMap.available(b.id,ms,garden))return;
 $('levelMapDialog').close();unlock();rewardFresh=false;
 switch(b.id){
 case 'resumeMain':{const next=restoreMainSelection();if(next==='bridge')bridgeGame.reset();go(next,true);break}
 case 'wardrobeShortcut':dressingReturn={place,route:storyRoute};go('dressing',false);break;
 case 'freeGarden':go('garden',false);break;
 case 'replayShadow':go('shadow',true);break;
 case 'freeShadow':go('shadow',false,true);break;
 case 'replayBridge':bridgeGame.reset();travel=0;go('bridge',levelMap.current(ms,garden)===0);break;
 case 'replayPuzzle':go('puzzle',levelMap.current(ms,garden)===1);break;
 case 'replayGarden':go('garden',!garden);break;
 case 'replayMechanism':go('mechanism',!['chapterComplete','marbleComplete','shadowComplete'].includes(ms));break;
 case 'freeMechanism':go('mechanism',false);break;
 case 'replayMarble':go('marble',true);break;
 case 'freeMarble':go('marble',false,true);break;
 case 'freeMusic':rainBand.select([],0);go('band',false);break;
 }
});
$('restartDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='restartCancel'){$('restartDialog').close();return}if(b.id==='restartConfirm'){$('restartDialog').close();$('settingsDialog').close();storyProgress.reset();gardenState.reset(restartMode==='all');if(restartMode==='all'){princessWardrobe.reset();playCollection.reset();exploration.updateBadge();try{(typeof gameStore!=='undefined'?gameStore:localStorage).removeItem('playhouse-ch1')}catch{};}bridgeGame.reset();musicPuzzle.reset();rainBand.select([],0);travel=0;rewardFresh=false;playAfterNarration=false;applySettings();unlock();go('intro',true)}});
$('settingsDialog').addEventListener('input',ev=>{if(ev.target.id==='bgVolume')playSettings.patch({bg:Number(ev.target.value)});else if(ev.target.id==='bandVolume')playSettings.patch({band:Number(ev.target.value)});else return;applySettings()});
$('collectionDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='collectionClose'){stopVoice();$('collectionDialog').close();return}if(b.dataset.friend&&!b.disabled){unlock();if(b.dataset.friend==='pig'){say(gardenGame.cue('你好呀！我是爱种花的小猪。'));return}say({asset:'character-friend-'+b.dataset.friend+'-v070',text:worldActors.names[b.dataset.friend]+'，你好呀！',fixed:true})}});
const checkIdle=()=>{
 if(!audioStarted||document.hidden||canOrient.matches||narrating||activeCharacter||$('settingsDialog').open||$('collectionDialog').open||$('levelMapDialog').open||$('restartDialog').open||$('installDialog').open||$('gmDialog').open||Date.now()-lastInteraction<20000||idleStep>=2)return;
 if(place==='bridge'&&bridgeGame.busy?.()||place==='puzzle'&&musicPuzzle.chosen().length===4)return;
 let h=idleHints.next(place,idleStep);if(!h)return;
 if(place==='bridge'&&bridgeGame.isReady?.())h=idleHints.next(place,1);
 if(place==='puzzle'&&musicPuzzle.clue())h=idleHints.next(place,1);
 const root=$('art');const target=h.target==='board'?stage.querySelector?.('[data-board="1"]'):h.target==='car'?root?.querySelector?.('#world-test'):h.target==='animal'?root?.querySelector?.('[data-character]:not([data-character="hero"]):not(.matched)'):stage.querySelector?.(musicPuzzle.candidate?.()?'#confirmMatch':'[data-match]:not(:disabled)');
 target?.classList?.add('idle-nudge');setTimeout(()=>target?.classList?.remove('idle-nudge'),2400);
 lastInteraction=Date.now();idleStep++;say({...h,fixed:true});
};
if(typeof setInterval==='function')setInterval(checkIdle,1000);
const savedStage=storyProgress.get().stage;if(['puzzle','end','garden','mechanism','chapterComplete','marbleComplete','shadowComplete'].includes(savedStage)){princessWardrobe.reward('bridge');playCollection.meet('rabbit')}if(['chapterComplete','marbleComplete','shadowComplete'].includes(savedStage))princessWardrobe.reward('mechanism');if(['marbleComplete','shadowComplete'].includes(savedStage))princessWardrobe.reward('marble');if(savedStage==='shadowComplete')princessWardrobe.reward('shadow');if(['end','garden','mechanism','chapterComplete','marbleComplete','shadowComplete'].includes(savedStage)){princessWardrobe.reward('mint');for(const k of ['tiger','monkey','dog'])playCollection.meet(k)}

// GM is an inspector only. It never calls a gameplay mutation.
let gmStage=5,gmTimer=null,gmModuleIndex=0,gmDraft=null,gmFilter='dress',gmMusicActive=false;
function gmRender(){
 const mods=gameGM.modules(),m=mods[gmModuleIndex];if(!m)return;
 const nav='<div class="gm-toolbar">'+mods.map((mod,i)=>'<button data-gm-module="'+i+'" aria-pressed="'+(i===gmModuleIndex)+'">'+mod.name+'</button>').join('');
 const cards='<div class="gm-grid '+(m.kind==='wardrobe'?'gm-clothes':'')+'">'+m.items.filter(item=>m.kind!=='wardrobe'||item.slot===gmFilter).map(item=>'<article><div class="gm-preview">'+item.preview(gmStage)+'</div><span>'+item.name+'</span>'+(m.kind==='wardrobe'?'<button data-gm-try="'+item.id+'">混搭试穿</button>':'')+'</article>').join('')+'</div>';
 if(m.kind==='wardrobe'){
  if(!gmDraft)gmDraft={...princessWardrobe.get().equipped};
  $('gmBody').innerHTML=nav+'</div><div class="gm-mix"><div class="gm-mix-doll">'+gmDoll(gmDraft)+'</div><div class="gm-mix-fields">'+m.slots.map(slot=>'<label>'+slot.label+'<select data-gm-slot="'+slot.id+'" aria-label="GM '+slot.label+'">'+slot.ids.map(id=>'<option value="'+id+'" '+(gmDraft[slot.id]===id?'selected':'')+'>'+princessWardrobe.items[id].name+'</option>').join('')+'</select></label>').join('')+'<button id="gmMixReset">恢复当前穿着</button><small>仅预览，不保存</small></div></div><div class="gm-toolbar">'+m.slots.map(slot=>'<button data-gm-filter="'+slot.id+'" aria-pressed="'+(gmFilter===slot.id)+'">'+slot.label+'（'+slot.ids.length+'）</button>').join('')+'</div>'+cards;
 }else if(m.kind==='testing')$('gmBody').innerHTML=nav+'</div>'+gmTestMarkup();else if(m.kind==='mechanism')$('gmBody').innerHTML=nav+'</div>'+cards;else $('gmBody').innerHTML=nav+(m.items[0]?.stages||[]).map((name,i)=>'<button data-gm-stage="'+(i+1)+'" aria-pressed="'+(gmStage===i+1)+'">'+name+'</button>').join('')+'<button id="gmAnimate">播放成长</button></div>'+cards;
}
gameGM.register('mechanism',()=>({id:'mechanism',name:'机关道具验收',kind:'mechanism',items:Object.entries(mechanismPhysics.kinds).map(([id,k])=>({id,name:k.label,preview:()=>mechanismArt.icon(id)}))}));
function gmStop(){clearTimeout(gmTimer);gmTimer=null;if(gmMusicActive){gmMusicActive=false;rainMusic.stop();audioEngine.background(place)}}
function openGM(){gmStage=5;gmModuleIndex=0;gmFilter='dress';gmDraft={...princessWardrobe.get().equipped};gmRender();$('gmDialog').showModal()}
function closeGM(){gmStop();gmDraft=null;gameGM.close();if($('gmDialog').open)$('gmDialog').close()}
$('gmDialog').addEventListener('close',()=>{gmStop();gameGM.close()});
$('gmDialog').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='gmClose'){closeGM();return}gmStop();if(b.id==='gmMixReset'){gmDraft={...princessWardrobe.get().equipped};gmRender()}else if(b.dataset.gmTry){const item=princessWardrobe.items[b.dataset.gmTry];if(item){gmDraft[item.slot]=b.dataset.gmTry;gmRender()}}else if(b.dataset.gmFilter){gmFilter=b.dataset.gmFilter;gmRender()}else if(b.id==='gmOpenSandbox'||b.dataset.gmAction){gmTestAction(b)}else if(b.dataset.gmModule!==undefined){gmModuleIndex=Number(b.dataset.gmModule);gmRender()}else if(b.dataset.gmStage){gmStage=Number(b.dataset.gmStage);gmRender()}else if(b.id==='gmAnimate'){gmStage=1;const step=()=>{if(!$('gmDialog').open)return;gmRender();if(gmStage<5){gmStage++;gmTimer=setTimeout(step,800)}};step()}});
$('gmDialog').addEventListener('change',ev=>{const el=ev.target,slot=el.dataset?.gmSlot,item=princessWardrobe.items[el.value];if(gmDraft&&slot&&item?.slot===slot){gmDraft[slot]=el.value;gmRender()}});

function gmTestMarkup(){
 const test=typeof gameStore!=='undefined'&&gameStore.sandbox;
 if(!test)return '<p class="gm-note">测试台会进入独立的测试存档，所有跳关、解锁、收藏和重置都不会影响孩子的正常游戏。</p><button id="gmOpenSandbox" class="primary">进入独立测试模式</button>';
 const b=(id,label)=>'<button data-gm-action="'+id+'">'+label+'</button>';
 return '<p class="gm-note">GM 独立测试档 · 可随时退出，不影响正常存档。</p><h3>关卡及互动</h3><div class="gm-test-grid">'+[['jump:home','首页'],['jump:bridge','第一关搭桥'],['jump:puzzle','第二关配对'],['jump:band','自由乐队'],['jump:garden','第三关花园'],['jump:dressing','换装小屋'],['jump:mechanism','第四关机关'],['jump:mechanism-free','自由机关测试']].map(([id,label])=>b(id,label)).join('')+'</div><h3>搭桥解法校验</h3><div class="gm-test-grid">'+b('bridge:1','长木板')+b('bridge:14','桥墩短板')+b('bridge:28','吊索短板')+b('bridge:12','缺支撑 · 不通关')+'</div><h3>机关物理校验</h3><div class="gm-test-grid">'+b('physics:missing','缺斜坡 · 不通关')+b('physics:solution','标准机关 · 敲铃')+b('physics:wrong','错误摆法 · 不通关')+mechanismPhysics.designs().slice(1).map(d=>b('physics:'+d.id,d.label+' · 敲铃')).join('')+'</div><h3>奖励与收藏</h3><div class="gm-test-grid">'+b('wardrobe','解锁所有服饰')+[['bridge','小兔蝴蝶结'],['mint','庆典奖励'],['garden','种花通关奖励'],['garden-6','六种花奖励'],['garden-10','十种花奖励'],['garden-15','十五种花奖励'],['garden-21','二十一种花奖励'],['mechanism','机关小工匠装']].map(([id,l])=>b('reward:'+id,l)).join('')+b('friends','收齐全部伙伴')+b('discoveries','收齐隐藏收藏')+[0,2,6,10,15,21].map(n=>b('flowers:'+n,'花卉进度 '+n+'/21')).join('')+'</div><h3>单项收藏测试</h3><div class="gm-test-grid">'+Object.keys(exploration.entries).map(id=>b('discover:'+id,exploration.entries[id].name)).join('')+Object.keys(worldActors.names).filter(id=>id!=='hero').map(id=>b('friend:'+id,worldActors.names[id])).join('')+gardenCatalog.all.map(f=>b('flower:'+f.id,f.name)).join('')+'</div><h3>声音及反馈</h3><div class="gm-test-grid">'+b('voice:intro','第一关旁白')+b('voice:puzzle','第二关旁白')+b('voice:garden','小猪旁白')+b('voice:dressing','换装屋旁白')+b('voice:mechanism','机关乐园旁白')+b('sound:match','正确音效')+b('sound:reward','奖励音效')+b('sound:retry','重试音效')+b('sound:board','搭桥音效')+b('sound:solved','搭桥成功')+Object.keys(exploration.entries).map(id=>b('sound:discover-'+id,exploration.entries[id].name+'音效')).join('')+'</div><h3>组合试听</h3><div class="gm-test-grid">'+b('music:bell,cup','铃杯小曲')+b('music:bottle,wood,drum','木鼓合奏')+b('music:chimes,block,tin,cup','风铃四重奏')+b('music:stop','停止试听')+'</div><h3>花园快捷护理</h3><div class="gm-test-grid">'+b('garden:batch','一起照顾成长中的花')+'</div><h3>乐器试听</h3><div class="gm-test-grid">'+rainScore.instruments.map(id=>b('instrument:'+id.id,id.label)).join('')+'</div><p id="gmTestResult" role="status" class="gm-note">测试指令结果显示在这里</p><button data-gm-action="reset" class="restart-all">仅重置 GM 测试档</button><button data-gm-action="exit">退出测试模式</button>';
}
function gmTestAction(b){
 const test=typeof gameStore!=='undefined'&&gameStore.sandbox;
 if(b.id==='gmOpenSandbox'){window.location.href='?v=150&gmtest=1';return}
 if(!test)return;const [action,arg]=String(b.dataset.gmAction||'').split(':');unlock();
 if(action==='exit'){window.location.href='?v=150';return}
 if(action==='jump'){closeGM();$('settingsDialog').close();if(arg==='bridge')bridgeGame.reset();if(arg==='dressing'){dressingReturn={place:'home',route:false};go('dressing',false)}else if(arg==='mechanism-free'){go('mechanism',false)}else{go(arg,true)}return}
 if(action==='bridge'){$('gmTestResult').textContent='搭桥规则实测：'+(bridgeGame.crossing(Number(arg))?'可通关':'不能通关')+'。';return}
 if(action==='music'){rainMusic.stop();if(arg==='stop'){$('gmTestResult').textContent='已停止试听。';return}stopVoice();const order=rainScore.clean(arg.split(','));gmMusicActive=rainMusic.play(audioEngine.musicContext(),()=>order,{once:true,seed:0,onDone:()=>{gmMusicActive=false;audioEngine.background(place)}});$('gmTestResult').textContent='试听：'+order.length+' 个声部。';return}
 if(action==='garden'&&arg==='batch'){const changed=gardenState.careTogether();syncGardenRewards();$('gmTestResult').textContent='本次照顾 '+changed.length+' 株成长中的花。';return}
 if(action==='physics'){const parts=arg==='solution'?mechanismPhysics.solution():arg==='wrong'?mechanismPhysics.solution().map(p=>({...p,y:p.y+100})):(mechanismPhysics.designs().find(d=>d.id===arg)?.parts||[]);const out=mechanismPhysics.simulate(parts);$('gmTestResult').textContent='物理实测：'+(out.won?'敲铃成功':'小球没有触碰铃铛')+'。';return}
 if(action==='wardrobe')princessWardrobe.debugUnlockAll();
 if(action==='reward')princessWardrobe.reward(arg);
 if(action==='friends')for(const id of Object.keys(worldActors.names))playCollection.meet(id);
 if(action==='discoveries')for(const id of Object.keys(exploration.entries))playCollection.discover(id);
 if(action==='discover'&&exploration.entries[arg])playCollection.discover(arg);
 if(action==='friend')playCollection.meet(arg);
 if(action==='flower'){gardenState.debugDiscoverOne(arg);syncGardenRewards()}
 if(action==='flowers'){gardenState.debugDiscover(Number(arg));syncGardenRewards()}
 if(action==='voice'){const cue=arg==='mechanism'?mechanismGame.help():arg==='garden'?gardenGame.cue(gardenGame.help()):arg==='dressing'?{asset:'character-dressing-welcome-v110',text:'欢迎来到换装小屋！',fixed:true}:narrationGuide.forPage(arg);say(cue)}
 if(action==='sound')fx(arg);
 if(action==='instrument'){stopVoice();rainMusic.preview(audioEngine.musicContext(),arg,()=>audioEngine.background(place))}
 if(action==='reset'){storyProgress.reset();gardenState.reset(true);princessWardrobe.reset();playCollection.reset();bridgeGame.reset();musicPuzzle.reset();rainBand.select([],0);travel=0;closeGM();$('settingsDialog').close();go('home',true)}
 applySettings();exploration.updateBadge();if($('gmTestResult'))$('gmTestResult').textContent='测试档：服饰 '+princessWardrobe.get().unlocked.length+' 项，花卉 '+gardenState.get().discovered.length+'/21，隐藏 '+playCollection.discoveries().length+'/'+Object.keys(exploration.entries).length+'。';
}
if(typeof gameStore!=='undefined'&&gameStore.sandbox){$('gmSandboxExit').hidden=false;$('gmSandboxExit').addEventListener('click',()=>window.location.href='?v=150');document.body.classList.add('is-gm-sandbox')}

syncGardenRewards();fit();exploration.updateBadge();go('home');
