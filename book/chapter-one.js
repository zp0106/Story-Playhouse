'use strict';
const chapterOne={
 pages:{
 home:{k:'绘本游戏合集',title:'翻翻游乐房',text:'跟小姑娘一起去雨天庆典。'},
 intro:{k:'第一关 · 过不去的小车',title:'桥不见了',text:'细心的小兔发现桥不见了，小狗的小车还载着大家的乐器。'},
 bridge:{k:'第一关 · 小小工程队',title:'让小车过河',text:'帮小姑娘搭好桥，再点小车。'},
 arrival:{k:'第一关 · 乐器到站',title:'小姑娘到啦！',text:'小兔和小狗来迎接你。大家一起把乐器送到庆典上。'},
 puzzle:{k:'第二关 · 乐器去哪了',title:'帮伙伴找乐器',text:'听伙伴的声音，试听乐器，再点绿色勾送给它。'},
 band:{k:'庆典 · 自由乐队',title:'你来指挥',text:'点一下加入，再点一次拿走。'},
 end:{k:'第一章 · 庆典开始',title:'音乐会开始啦',text:'小兔、小猴、小狗和小老虎都来参加音乐庆典啦！'}
 },
 view(page,route,travel,selected){
  const buttons={
   home:[],intro:[],bridge:[['back','回故事']],arrival:[],puzzle:[],
   band:[['startBand','让乐队响起来','primary'],['resetBand','清空演奏台']],
   end:[['againBand','自由组乐队'],['againHome','回首页']]
  };
  return {page:this.pages[page],buttons:buttons[page],art:scene(page,page==='arrival'?travel:0,page==='arrival'?'arrived':'',route),notice:page==='end'?'你选的乐器：'+selected.join(' · '):''};
 },
 routeFor:{gameBridge:['bridge',true],againHome:['home']},
};
