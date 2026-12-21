'use strict';
const pages={
 home:{k:'绘本游戏合集',title:'翻翻游乐房',speech:'欢迎来到翻翻游乐房。第一章，雨天庆典。今天，小镇要在雨声里开一场音乐会。',text:'雨天庆典。小镇的灯亮了，音乐会就要开场。'},
 intro:{k:'第一章 · 过不去的小车',title:'桥不见了',speech:'溪水涨起来，把通往广场的桥冲走了。小兔在对岸等着，乐器还在这辆小车上。来搭一座桥，让小车过去吧。',text:'溪水涨起来，把桥冲走了。小兔在对岸等着，乐器还在这辆小车上。'},
 bridge:{k:'小小工程队',title:'让小车过河',speech:'点木板和桥墩，再点试车。长板可以一次搭过去，也可以先放桥墩，再放两块短板。没有搭好，小车会停下来等你。',text:'搭好桥，请小车试试。'},
 arrival:{k:'第一章 · 乐器到站',title:'小车过来了！',speech:'你的桥搭好了！小狗把乐器搬到屋檐下，小猴举起了指挥棒。小虎说，今晚第一首歌，请你来指挥。',text:'小狗搬来乐器，小猴举起指挥棒。小虎说：「第一首歌，请你来指挥。」'},
 band:{k:'下雨乐队',title:'你来指挥',speech:'点一下，让一件乐器加入乐队。再点一次，它就停下来。试试让瓶子、木盒和小铃一起响，听它们怎么接话。',text:'点一下加入，再点一次拿走。没有摆错。'},
 end:{k:'第一章 · 庆典开始',title:'这首歌是你的',speech:'桥还在，灯亮了。小兔、小老虎、小猴和小狗在屋檐下等你的乐队开场。点一下，听你自己选出的那首庆典曲。',text:'桥还在，灯亮了。四位朋友都在等你的乐队开场。'}
};
const chapterOne={
 pages,
 view(page,route,travel,selected){
  const buttons={
   home:[['begin','打开故事','primary'],['resume','直接搭桥'],['directBand','直接玩乐队']],
   intro:[['gameBridge','去搭桥','primary']],
   bridge:[['test','请小车试桥','primary'],['back',route?'回故事':'回首页']],
   arrival:[['gameBand','去指挥乐队','primary'],['againBridge','再搭一种桥']],
   band:[['startBand','让乐队响起来','primary'],['resetBand','清空演奏台'],['returnSong',route?'带回庆典':'回首页']],
   end:[['playSong','听我的庆典曲','primary'],['againBand','再摆一次'],['againHome','回首页']]
  };
  return {page:pages[page],buttons:buttons[page],art:page==='home'?scene('intro'):page==='arrival'?scene('bridge',travel,'roll'):scene(page),notice:page==='end'?'你选的乐器：'+selected.join(' · '):''}
 },
 routeFor:{begin:['intro',true],resume:['bridge',false],directBand:['band',false],gameBridge:['bridge',true],againBridge:['bridge',true],gameBand:['band',true],againBand:['band',true],home:['home'],againHome:['home']}
};
