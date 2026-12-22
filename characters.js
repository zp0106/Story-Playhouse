'use strict';
const worldActors=(()=>{
 const names={rabbit:'小兔',hero:'小英雄',tiger:'小虎',monkey:'小猴',dog:'小狗'};
 const lines={
 'rabbit-wait':'你好呀！我在对岸等你。帮小车搭座桥吧！',
 hero:'别担心！我们一起搭桥，让小车安全过河。',
 'rabbit-arrive':'太棒啦！你把乐器送过来了。谢谢你！',
 'rabbit-band':'我喜欢亮晶晶的小铃铛。我们一起跳舞吧！',
 tiger:'吼！小小指挥家，给乐队加个鼓声吧！',
 monkey:'嘿嘿，换个顺序试一试，听听音乐有什么变化！',
 dog:'汪汪！好听的曲子可以带到庆典，大家一起听！'
 };
 const key=(kind,page)=>kind==='rabbit'?(page==='arrival'?'rabbit-arrive':page==='band'||page==='end'?'rabbit-band':'rabbit-wait'):kind;
 const cue=(kind,page)=>{const k=key(kind,page);return lines[k]?{asset:'character-'+k,text:lines[k],name:names[k]}:null};
 function wrap(kind,x,y,s,content){return '<g transform="translate('+x+' '+y+') scale('+s+')" class="world-character" data-character="'+kind+'" role="button" tabindex="0" aria-label="'+names[kind]+'，点我说话"><rect class="character-touch" x="-56" y="-83" width="112" height="139" rx="18" fill="#fff" fill-opacity="0"/><g class="character-body character-'+kind+'">'+content+'</g></g>'}
 function react(root,kind){const el=root?.querySelector?.('[data-character="'+kind+'"]');if(!el)return;el.classList.remove('talking');void el.getBoundingClientRect?.();el.classList.add('talking')}
 function stop(root){root?.querySelectorAll?.('.world-character')?.forEach(el=>el.classList.remove('talking','dancing'))}
 function beat(root,step,hits){if(!root)return;const active=hits.length>0;root.querySelectorAll?.('.world-character')?.forEach((el,i)=>{el.classList.remove('dancing');if(active&&((step+i)%2===0||step%4===0)){void el.getBoundingClientRect?.();el.classList.add('dancing')}})}
 function voiceEnd(root,kind){root?.querySelector?.('[data-character="'+kind+'"]')?.classList.remove('talking')}
 return {cue,wrap,react,stop,beat,voiceEnd,names};
})();
