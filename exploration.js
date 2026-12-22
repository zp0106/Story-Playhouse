'use strict';
const exploration=(()=>{
 const labels={flower:'会开花的小野花',butterfly:'彩色蝴蝶',hollow:'树洞小惊喜'};
 const shapes={
 flower:'<g class="surprise-art"><path d="M0 17V-3M0 13Q-15 4-17 12Q-8 18 0 13M0 10Q12-2 17 6Q8 13 0 10" stroke="#65875b" stroke-width="3" fill="#a8ba88"/><g class="surprise-flower" fill="#f5b1be" stroke="#c68091" stroke-width="1.6"><ellipse cy="-15" rx="7" ry="10"/><ellipse cx="9" cy="-7" rx="9" ry="7"/><ellipse cy="1" rx="7" ry="9"/><ellipse cx="-9" cy="-7" rx="9" ry="7"/><circle cy="-7" r="6" fill="#f4d17d"/></g></g>',
 butterfly:'<g class="surprise-art"><g class="surprise-wing"><path d="M0 0Q-23-28-24-5Q-23 14 0 2Q-16 28-22 10Q-23 2 0 0M0 0Q23-28 24-5Q23 14 0 2Q16 28 22 10Q23 2 0 0" fill="#e7bbeb" stroke="#a985b2" stroke-width="2"/><path d="M0-7v19" stroke="#906881" stroke-width="3" stroke-linecap="round"/></g></g>',
 hollow:'<g class="surprise-art"><path d="M-24 25L-21-25Q-8-33 0-27Q9-34 20-23L25 25Z" fill="#b39575" stroke="#866b55" stroke-width="2"/><ellipse cy="5" rx="14" ry="17" fill="#735a51"/><g class="surprise-bird"><ellipse cy="5" rx="10" ry="9" fill="#f7d085"/><circle cx="-2" cy="0" r="2" fill="#6b514d"/><path d="M9 2l7 4-7 3Z" fill="#d99366"/></g></g>'
 };
 function spot(id,x,y){return '<g class="scene-surprise" data-surprise="'+id+'" role="button" tabindex="0" aria-label="'+labels[id]+'" transform="translate('+x+' '+y+')"><rect x="-34" y="-36" width="68" height="69" rx="16" fill="#fff" fill-opacity="0"/>'+shapes[id]+'<g class="surprise-stars" fill="#fff1ac"><path d="M-30-24l3 5 5 3-5 2-3 5-2-5-5-2 5-3ZM32-28l3 5 5 3-5 2-3 5-2-5-5-2 5-3Z"/></g></g>'}
 function markup(page){const river=['intro','bridge','arrival'].includes(page);return spot('flower',river?45:62,470)+spot('butterfly',river?655:610,river?192:156)+spot('hollow',river?660:56,river?470:322)}
 function activate(el){if(!el)return;el.classList.remove('surprised');void el.getBoundingClientRect();el.classList.add('surprised')}
 return {markup,activate};
})();
