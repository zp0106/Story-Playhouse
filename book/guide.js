'use strict';
const narrationGuide=(()=>{
 const lines={
 home:'欢迎来到翻翻游乐房！点开故事书，跟小姑娘一起去冒险。',
 intro:'细心的小兔发现桥被雨水冲走了，小狗的小车还载着乐器。点小车，帮它安全过河。',
 bridge:'点那块大木板，再点小车试试。也可以用桥墩和左右两块短木板。别着急，小车会等你。',
 arrival:'到对岸啦！小姑娘，快来帮伙伴们找乐器吧！',
 puzzle:'点一个小动物，先听它发出的声音。再点右边的乐器试听。找到了，就点绿色的勾送给它。我们一起组成乐队！',
 band:'音乐会开始啦！随意点乐器来组乐队。点的顺序会改变音乐。转圈箭头可以清空，小旗子带你回庆典。',
 end:'音乐会开场啦！听听伙伴们的合奏。闪亮的礼物盒里有新衣服，点开它就能试穿。'
 };
 return {forPage(page){return {asset:page==='intro'?'character-intro-story-v120':'guide-'+page+(page==='puzzle'||page==='end'?'-v050':'-v040'),text:lines[page],fixed:page==='intro'}}};
})();
