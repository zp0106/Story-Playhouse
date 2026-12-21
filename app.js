'use strict';
const pages={
 home:{k:'绘本游戏合集',title:'翻翻游乐房',speech:'欢迎来到翻翻游乐房。第一章，雨天庆典。今天，小镇要在雨声里开一场音乐会。',text:'雨天庆典。小镇的灯亮了，音乐会就要开场。'},
 intro:{k:'第一章 · 过不去的小车',title:'桥不见了',speech:'溪水涨起来，把通往广场的桥冲走了。小兔在对岸等着，乐器还在这辆小车上。来搭一座桥，让小车过去吧。',text:'溪水涨起来，把桥冲走了。小兔在对岸等着，乐器还在这辆小车上。'},
 bridge:{k:'小小工程队',title:'让小车过河',speech:'点木板和桥墩，再点试车。长板可以一次搭过去，也可以先放桥墩，再放两块短板。没有搭好，小车会停下来等你。',text:'搭好桥，请小车试试。'},
 arrival:{k:'第一章 · 乐器到站',title:'小车过来了！',speech:'你的桥搭好了！小狗把乐器搬到屋檐下，小猴举起了指挥棒。小虎说，今晚第一首歌，请你来指挥。',text:'小狗搬来乐器，小猴举起指挥棒。小虎说：「第一首歌，请你来指挥。」'},
 band:{k:'下雨乐队',title:'你来指挥',speech:'点一下，让一件乐器加入乐队。再点一次，它就停下来。试试让瓶子、木盒和小铃一起响，听它们怎么接话。',text:'点一下加入，再点一次拿走。没有摆错。'},
 end:{k:'第一章 · 庆典开始',title:'这首歌是你的',speech:'桥还在，灯亮了。小兔、小老虎、小猴和小狗在屋檐下等你的乐队开场。点一下，听你自己选出的那首庆典曲。',text:'桥还在，灯亮了。四位朋友都在等你的乐队开场。'}
};
function crossing(mask){return mask&1?'long':(mask&14)===14?'pier':null}
const $=id=>document.getElementById(id), stage=$('stage');let place='home',mask=0,soundSet=['瓶子'],storyRoute=true,travel=0,travelling=false,bandReady=false,bgmOn=true,audioStarted=false;
try{let s=JSON.parse(localStorage.getItem('playhouse-ch1')||'null');if(s&&Number.isInteger(s.mask))travel=s.mask&15;if(s)soundSet=audioEngine.normalize(s.soundSet)}catch{}
if(!soundSet.length)soundSet=['瓶子'];
const canOrient=window.matchMedia('(pointer: coarse) and (orientation: portrait) and (max-width: 680px)');
function fit(){const turn=canOrient.matches;$('turn').hidden=!turn;$('book').hidden=turn;if(turn){audioEngine.bandStop();audioEngine.stopSpeech();audioEngine.background('band');bandReady=false}else if(audioStarted)audioEngine.background(place)}
canOrient.addEventListener?.('change',fit);window.addEventListener('resize',fit);
const button=(id,label,cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+label+'</button>';
const boards=[['长木板',1],['放桥墩',2],['左短板',4],['右短板',8]];
function persist(){try{localStorage.setItem('playhouse-ch1',JSON.stringify({mask:travel,soundSet}))}catch{}}
function speech(){audioEngine.speak(pages[place].speech,msg=>{const read=$('read');if(read){read.dataset.state=msg;read.textContent=msg==='正在读故事'?'重听故事':'读给我听';if(msg.includes('没有')&&$('notice'))$('notice').textContent=msg;}$('audioStatus').textContent=msg})}
function boardMarkup(){return '<div class="grid" aria-label="搭桥零件">'+boards.map(([s,b])=>'<button class="tool" type="button" data-board="'+b+'" aria-pressed="'+Boolean(mask&b)+'">'+s+'</button>').join('')+'</div>'}
function bandMarkup(){return '<div class="grid" aria-label="乐器">'+audioEngine.tracks.map((n,i)=>'<button class="tool" id="instrument'+i+'" type="button" data-track="'+n+'" aria-pressed="'+soundSet.includes(n)+'">'+['♩','▣','♪','✦'][i]+' '+n+'</button>').join('')+'</div>'}
function drawBridge(cls=''){if($('art'))$('art').innerHTML=scene('bridge',mask,cls)}
function go(to,route=storyRoute){if(!pages[to])return;
 audioEngine.bandStop();audioEngine.stopSpeech();$('audioStatus').textContent='';bandReady=false;travelling=false;place=to;storyRoute=route;
 audioEngine.background(place);$('crumb').textContent=place==='home'?'第一章 · 雨天庆典':pages[place].k;
 let tools='',hint='', art='', view=pages[to];
 if(to==='home'){art=scene('intro');tools=button('begin','打开故事','primary')+button('resume','直接搭桥')+button('directBand','直接玩乐队')}
 if(to==='intro'){art=scene('intro');tools=button('gameBridge','去搭桥','primary')}
 if(to==='bridge'){art=scene('bridge',mask);tools=button('test','请小车试桥','primary')+button('back',route?'回故事':'回首页');hint=boardMarkup()}
 if(to==='arrival'){art=scene('bridge',travel,'roll');tools=button('gameBand','去指挥乐队','primary')+button('againBridge','再搭一种桥')}
 if(to==='band'){art=scene('band');tools=button('startBand','让乐队响起来','primary')+button('returnSong',route?'带回庆典':'回首页');hint=bandMarkup()}
 if(to==='end'){art=scene('end');tools=button('playSong','听我的庆典曲','primary')+button('againBand','再摆一次')+button('againHome','回首页')}
 stage.innerHTML='<div class="spread"><div id="art" class="art">'+art+'</div><section class="panel" aria-labelledby="title"><p class="kicker">'+view.k+'</p><h1 id="title">'+view.title+'</h1><p>'+view.text+'</p>'+hint+'<p class="hint" id="notice" role="status"></p><div class="actions">'+button('read','读给我听','listen')+tools+'</div></section></div>';
 if(to==='bridge')$('notice').textContent='试试长板，或试试桥墩配两块短板。';
 if(to==='end')$('notice').textContent='你选的乐器：'+soundSet.join(' · ');
 stage.focus({preventScroll:true});
}
function startBand(){
 if(bandReady)return;
 bandReady=audioEngine.bandPlay(()=>soundSet,{onHit:n=>{const b=$('instrument'+audioEngine.tracks.indexOf(n));if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}},onPhrase:(combo,bar)=>{const art=$('art');if(art)art.classList.toggle('combo',combo&&bar===2);if($('notice'))$('notice').textContent=!soundSet.length?'现在只有安静的雨夜。':combo?'瓶子、木盒和小铃正在一问一答！':'乐队正在演奏。你可以随时加减乐器。'}});
 if(!bandReady)$('notice').textContent='浏览器暂时不能播放实时音乐。';
}
$('book').addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(!audioStarted){audioStarted=audioEngine.ready();audioEngine.background(place)}
 if(b.id==='music'){bgmOn=!bgmOn;audioEngine.setMusic(bgmOn);b.textContent=bgmOn?'配乐：开':'配乐：关';b.setAttribute('aria-pressed',String(bgmOn));return}
 if(b.id==='read'){speech();return}
 if(b.dataset.board){if(travelling)return;const bit=Number(b.dataset.board);mask^=bit;if(bit===1&&(mask&1))mask&=~12;if((bit===4||bit===8)&&(mask&bit))mask&=~1;for(const p of stage.querySelectorAll('[data-board]'))p.setAttribute('aria-pressed',String(Boolean(mask&Number(p.dataset.board))));drawBridge();$('notice').textContent=crossing(mask)?'看起来搭好了，试车吧。':'看看哪一段还没有接上。';return}
 if(b.dataset.track){const n=b.dataset.track;soundSet=soundSet.includes(n)?soundSet.filter(x=>x!==n):audioEngine.normalize([...soundSet,n]);b.setAttribute('aria-pressed',String(soundSet.includes(n)));$('returnSong').disabled=storyRoute&&!soundSet.length;$('notice').textContent=soundSet.length?'你选了：'+soundSet.join('、'):'雨声歇着，你可以再加一件乐器。';startBand();return}
 switch(b.id){
  case 'home':case 'againHome':go('home');break;
  case 'begin':go('intro',true);break;
  case 'resume':mask=0;go('bridge',false);break;
  case 'directBand':go('band',false);break;
  case 'gameBridge':case 'againBridge':mask=0;go('bridge',true);break;
  case 'gameBand':case 'againBand':if(!soundSet.length)soundSet=['瓶子'];go('band',true);break;
  case 'back':go(storyRoute?'intro':'home');break;
  case 'test':{
   if(travelling)return;const sol=crossing(mask);
   if(!sol){drawBridge('roll-short');$('notice').textContent='小车先停在这里，你可以继续搭。';break;}
   travelling=true;travel=mask;persist();drawBridge('roll');$('notice').textContent='小车过桥啦！';b.disabled=true;
   setTimeout(()=>{if(place!=='bridge'||!travelling)return;go(storyRoute?'arrival':'home')},window.matchMedia('(prefers-reduced-motion: reduce)').matches?180:1850);
   break;}
  case 'startBand':startBand();break;
  case 'returnSong':if(storyRoute){if(soundSet.length){persist();go('end')}}else go('home');break;
  case 'playSong':audioEngine.stopSpeech();audioEngine.background('band');audioEngine.bandPlay(()=>soundSet,{repeat:false,onDone:()=>{audioEngine.background('end');if($('notice'))$('notice').textContent='谢幕啦！你可以换一组再试。'}});$('notice').textContent='你的庆典曲正在响。';break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&place!=='home'){e.preventDefault();if(place==='bridge')go(storyRoute?'intro':'home');else if(place==='band')go(storyRoute?'arrival':'home');else go('home')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){audioEngine.bandStop();audioEngine.stopSpeech();audioEngine.background('band');bandReady=false}else if(!canOrient.matches)audioEngine.background(place)});
fit();go('home');
