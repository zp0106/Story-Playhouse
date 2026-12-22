'use strict';
// The optional discoveries are tied to story locations, not copied decoration.
const exploration=(()=>{
 const entries={
  fish:{name:'小金鱼',level:1,aria:'河里的小金鱼'},
  hollow:{name:'树洞小黄鸟',level:1,aria:'树洞里的小黄鸟'},
  chime:{name:'彩色风铃',level:2,aria:'广场上的彩色风铃'},
  songbird:{name:'音乐小蓝鸟',level:2,aria:'会唱歌的小蓝鸟'},
  ladybug:{name:'花园小瓢虫',level:3,aria:'花园里的小瓢虫'}
 };
 const bird=(color,wing,belly)=>'<g stroke="#9a765c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M-17 5l-13-10 4 15 12 1Z" fill="'+wing+'"/><ellipse cx="-2" cy="5" rx="19" ry="14" fill="'+color+'"/><g class="bird-head"><circle cx="12" cy="-7" r="13" fill="'+color+'"/><path class="bird-beak" d="M20-8l13 5-12 5Z" fill="#e7a45c"/><g class="bird-eye"><circle cx="15" cy="-10" r="2.7" fill="#524c50" stroke="none"/><circle cx="14" cy="-11" r=".8" fill="#fff" stroke="none"/></g></g><ellipse cx="1" cy="9" rx="12" ry="9" fill="'+belly+'" stroke="none"/><path class="bird-wing" d="M-12 0Q3-6 7 6Q-2 15-12 5Z" fill="'+wing+'"/><path d="M-4 18v5l-5 2m12-7v5l5 2" fill="none"/></g>';
 const shapes={
  fish:'<g stroke="#b47756" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="fish-tail" d="M-16 0L-32-14Q-24-1-32 14L-16 6Z" fill="#eeb670"/><ellipse cx="0" cy="2" rx="21" ry="14" fill="#f6cc79"/><path d="M-6-9Q-3-22 7-13L13-8" fill="#eca16f"/><path class="fish-fin" d="M0 6q-10 4-9 10 8-1 13-7" fill="#e9a56e"/><ellipse cx="9" cy="-2" rx="3.4" ry="4.4" fill="#5d5751" stroke="none"/><circle cx="8" cy="-4" r="1.2" fill="#fff7df" stroke="none"/><path d="M14 6q4 3 7-1" fill="none"/></g>',
  hollow:bird('#f5cf80','#dca45f','#fff0b5'),
  chime:'<g stroke="#927451" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0-29v10" fill="none"/><path d="M-25-15Q0-35 25-15L20-9H-20Z" fill="#e6c189"/><path d="M-17-9v12m0 15v9M0-9v9m0 25v6M17-9v12m0 15v9" fill="none"/><rect x="-23" y="1" width="12" height="22" rx="5" fill="#e2a3a8"/><rect x="-6" y="0" width="12" height="27" rx="5" fill="#8ebbb4"/><rect x="11" y="3" width="12" height="20" rx="5" fill="#f3ce80"/><path d="M0 30l-5 8 5 5 5-5Z" fill="#dba66e"/></g>',
  songbird:bird('#92b7d9','#6e95b9','#deedf1'),
  ladybug:'<g class="ladybug-walk" stroke="#77545a" stroke-width="2"><ellipse rx="14" ry="19" fill="#d9827e"/><circle cy="-18" r="7" fill="#64535a"/><path d="M0-14V18M-13-8l-7-5m7 12h-9m9 8-7 6m33-21 7-5m-7 12h9m-9 8 7 6" fill="none"/><g fill="#64535a" stroke="none"><circle cx="-6" cy="-6" r="3"/><circle cx="6" cy="-6" r="3"/><circle cx="-6" cy="7" r="3"/><circle cx="6" cy="7" r="3"/></g></g>'
 };
 const stump='<g stroke="#957557" stroke-width="2.4" stroke-linecap="round"><path d="M-26 26L-22-24Q-15-30-8-25Q0-33 8-25Q15-30 22-24L26 26Q0 34-26 26Z" fill="#bd9c78"/><ellipse cy="-24" rx="22" ry="8" fill="#e4c59b"/><ellipse cy="-24" rx="12" ry="4" fill="none" stroke="#b9976e"/><path d="M-18-12l-3 30m39-30 3 30" fill="none" stroke="#a28869"/><path d="M-12 19V6Q-12-8 0-8T12 6V19Z" fill="#725b4d"/></g>';
 const ripple='<g class="discovery-ripple" fill="none" stroke="#e1f4dc" stroke-width="2"><ellipse cy="17" rx="28" ry="7"/><path d="M-19 12l-8-9M20 12l8-9M0 13v-13"/></g>';
 function icon(id){return '<svg viewBox="-40 -44 80 90" aria-hidden="true">'+(shapes[id]||'')+'</svg>'}
 function spot(id,x,y){
  const target=entries[id],found=typeof playCollection!=='undefined'&&playCollection.has(id);
  const backdrop=id==='hollow'?stump:id==='fish'?'<ellipse cy="14" rx="28" ry="5" stroke="#d7e7d0" stroke-width="1.4" fill="none" opacity=".6"/>':'';
  if(found)return id==='hollow'?'<g transform="translate('+x+' '+y+')" aria-hidden="true">'+stump+'</g>':'';
  const hit='<rect x="-40" y="-38" width="80" height="78" rx="18" fill="#fff" fill-opacity="0"/>';
  const stars='<g class="surprise-stars" fill="#fff1ac"><path d="M-30-24l3 5 5 3-5 2-3 5-2-5-5-2 5-3ZM32-28l3 5 5 3-5 2-3 5-2-5-5-2 5-3Z"/></g>';
  const object='<g class="discovery-object">'+shapes[id]+'</g>';
  let content;
  if(id==='fish')content='<g class="fish-travel">'+hit+'<g class="fish-facing"><g class="swim-wake" fill="none" stroke="#dcefd9" stroke-width="1.4"><ellipse cy="17" rx="30" ry="5"/><path d="M-37 0h-15m17 7-9 1"/></g>'+object+ripple+stars+'</g></g>';
  else if(id==='hollow')content=hit+stump+'<g class="hollow-peek">'+object+'</g>'+stars;
  else if(id==='songbird')content='<g class="bird-travel">'+hit+'<g class="bird-facing">'+object+'<g class="sing-note" fill="#f7d29d"><path d="M22-25v-14l9-4v13M22-25q-7-4-7 1t7-1m9-5q-7-4-7 1t7-1"/></g>'+stars+'</g></g>';
  else content=hit+backdrop+object+stars;
  return '<g class="scene-surprise discovery-'+id+'" data-surprise="'+id+'" role="button" tabindex="0" aria-label="'+target.aria+'" transform="translate('+x+' '+y+')">'+content+'</g>';
 }
 function markup(page){if(page==='garden')return spot('ladybug',168,463);if(['intro','bridge','arrival'].includes(page))return spot('fish',385,443)+spot('hollow',654,479);if(['puzzle','band','end'].includes(page))return spot('chime',596,182)+spot('songbird',64,285);return ''}
 function activate(el){
  if(!el)return false;const id=el.dataset.surprise;if(!entries[id]||!playCollection.discover(id))return false;
  const target=document.getElementById('openCollection');el.classList.add('discovery-caught');el.setAttribute('aria-disabled','true');el.removeAttribute('tabindex');el.style.pointerEvents='none';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const land=()=>{if(!playCollection.has(id))return;if(el.isConnected){if(id==='hollow'){el.innerHTML=stump;el.removeAttribute('data-surprise');el.removeAttribute('role');el.removeAttribute('aria-label')}else el.remove()}target?.classList.remove('collection-arrival');if(target){void target.offsetWidth;target.classList.add('collection-arrival')}updateBadge();if(document.getElementById('collectionDialog')?.open)document.getElementById('collectionBody').innerHTML=playCollection.markup()};
  const fly=()=>{
    if(!playCollection.has(id))return;if(!el.isConnected||!target||reduced){land();return}
    const moving=el.querySelector('.discovery-object');const a=moving?.getBoundingClientRect?.()||el.getBoundingClientRect(),b=target.getBoundingClientRect();
    const token=document.createElement('div');token.className='discovery-flight';token.innerHTML=icon(id);
    token.style.left=(a.left+a.width/2-32)+'px';token.style.top=(a.top+a.height/2-32)+'px';
    token.style.setProperty('--fly-x',(b.left+b.width/2-a.left-a.width/2)+'px');token.style.setProperty('--fly-y',(b.top+b.height/2-a.top-a.height/2)+'px');
    document.body.appendChild(token);el.querySelector('.discovery-object')?.classList.add('discovery-gone');
    let done=false;const end=()=>{if(done)return;done=true;token.remove();land()};token.addEventListener('animationend',end,{once:true});setTimeout(end,1100);
  };
  if(reduced)land();else setTimeout(fly,520);return true
 }
 function updateBadge(){const b=typeof document!=='undefined'?document.getElementById('discoveryCount'):null;if(b)b.textContent=playCollection.discoveries().length+'/'+Object.keys(entries).length}
 return {entries,markup,activate,icon,updateBadge};
})();
