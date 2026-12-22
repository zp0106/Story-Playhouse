'use strict';
const worldActors=(()=>{
 const names={rabbit:'小兔',hero:'小姑娘',tiger:'小虎',monkey:'小猴',dog:'小狗',pig:'小猪'};
 const lines={
 'rabbit-wait':'你好呀！我在对岸等你。帮小车搭座桥吧！',
 hero:'你好！我是小小探险家，一起帮小兔搭桥吧！',
 'rabbit-arrive':'太棒啦！你把乐器送过来了。谢谢你！',
 'rabbit-band':'我喜欢亮晶晶的小铃铛。我们一起跳舞吧！',
 tiger:'吼！小小指挥家，给乐队加个鼓声吧！',
 monkey:'嘿嘿，换个顺序试一试，听听音乐有什么变化！',
 dog:'汪汪！好听的曲子可以带到庆典，大家一起听！'
 };
 const roleCues={
 'princess':'你好！我是小小探险家，一起帮小兔搭桥吧！',
 'princess-puzzle':'先点一个小伙伴，听它想要什么，再选乐器。别着急，慢慢来。',
 'princess-end':'我们一起完成了音乐会！你想再编一首新曲子吗？',
 'rabbit-wait-v040':'你好呀，小姑娘！我在对岸等你，帮小车过河吧！',
 'rabbit-arrive-v040':'欢迎你，小姑娘！谢谢你把乐器送过来。',
 'rabbit-clue-v120':'我喜欢观察小细节。我想要叮叮响、亮晶晶的声音。听听看！',
 'tiger-clue-v120':'吼！我来给大家打气！我想要咚咚响的声音。仔细听！',
 'monkey-clue-v120':'我最喜欢试新点子！我喜欢清脆的哒哒声。听听看！',
 'dog-clue-v120':'我把乐器运来啦！汪汪！我喜欢像水滴一样清脆的声音。听听看！'
 };
 const key=(kind,page)=>kind==='hero'?(page==='puzzle'?'princess-puzzle':page==='band'||page==='end'?'princess-end':'princess'):page==='puzzle'?kind+'-clue-v120':kind==='rabbit'?(page==='arrival'?'rabbit-arrive-v040':page==='band'||page==='end'?'rabbit-band':'rabbit-wait-v040'):kind;
 const cue=(kind,page)=>{const k=key(kind,page),text=roleCues[k]||lines[k];return text?{asset:'character-'+k,text,name:names[kind]}:null};
 function wrap(kind,x,y,s,content){return '<g transform="translate('+x+' '+y+') scale('+s+')" class="world-character" data-character="'+kind+'" role="button" tabindex="0" aria-label="'+names[kind]+'，点我说话"><ellipse class="ground-shadow" cy="59" rx="32" ry="7" fill="#435c55" opacity=".22"/><rect class="character-touch" x="-56" y="-83" width="112" height="139" rx="18" fill="#fff" fill-opacity="0"/><g class="character-body character-'+kind+'">'+content+'</g><g class="match-medallion" transform="translate(0 19)" pointer-events="none"></g></g>'}
 function react(root,kind){const el=root?.querySelector?.('[data-character="'+kind+'"]');if(!el)return;el.classList.remove('talking');void el.getBoundingClientRect?.();el.classList.add('talking')}
 function stop(root){root?.querySelectorAll?.('.world-character')?.forEach(el=>el.classList.remove('talking','dancing'))}
 function beat(root,step,hits){if(!root)return;const active=hits.length>0;root.querySelectorAll?.('.world-character')?.forEach((el,i)=>{el.classList.remove('dancing');if(active&&((step+i)%2===0||step%4===0)){void el.getBoundingClientRect?.();el.classList.add('dancing')}})}
 function voiceEnd(root,kind){root?.querySelector?.('[data-character="'+kind+'"]')?.classList.remove('talking')}
 return {cue,wrap,react,stop,beat,voiceEnd,names};
})();
