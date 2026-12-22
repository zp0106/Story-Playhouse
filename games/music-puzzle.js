'use strict';
// The same signature is heard from an animal and its instrument. Preview never consumes a guess.
const musicPuzzle=(()=>{
 const targets={rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'};
 const names={rabbit:'小兔',tiger:'小虎',monkey:'小猴',dog:'小狗'};
 const icons=['bottle','bell','drum','block'];
 let matches={},selected=null,candidate=null,attempts=0,assist=null,nodes=null;
 const correct=(animal,id)=>targets[animal]===id;
 const complete=(m)=>Object.entries(targets).every(([a,id])=>m[a]===id);
 function reset(initial={}){matches={};for(const [a,id] of Object.entries(initial||{}))if(correct(a,id))matches[a]=id;selected=null;candidate=null;attempts=0;assist=null;nodes=null}
 function chosen(){return Object.values(matches)}
 function markup(){return '<div class="grid puzzle-palette" aria-label="试听乐器">'+icons.map(id=>{const it=rainScore.instruments.find(x=>x.id===id);return '<button type="button" class="tool pictogram" data-match="'+id+'" aria-label="'+it.label+'，试听" aria-pressed="false" '+(chosen().includes(id)?'disabled':'')+'>'+playIcons.picture(it.icon)+'</button>'}).join('')+'</div><div class="puzzle-confirm-row"><button class="pictogram replay-clue" id="replayClue" aria-label="重听线索" disabled><svg class="play-icon" viewBox="0 0 64 42"><path d="M33 5a16 16 0 1 1-15 22" fill="none" stroke="#537c73" stroke-width="5" stroke-linecap="round"/><path d="M13 10v15h16Z" fill="#7ba69a"/><path d="M37 14v12" stroke="#65867b" stroke-width="4" stroke-linecap="round"/></svg></button><button class="pictogram confirm-match" id="confirmMatch" aria-label="送给伙伴" disabled><svg class="play-icon" viewBox="0 0 64 42"><circle cx="32" cy="21" r="18" fill="#72b397"/><path d="M22 22l7 7 14-17" fill="none" stroke="#fffce9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="puzzle-progress" aria-label="找到的乐器">'+Array.from({length:4},(_,i)=>'<i class="'+(i<chosen().length?'found':'')+'"></i>').join('')+'</div>'}
 function refresh(){if(!nodes)return;const root=nodes.root;for(const el of root.querySelectorAll?.('[data-character]')||[]){const a=el.getAttribute('data-character');el.classList.toggle('seeking',a===selected&&!matches[a]);el.classList.toggle('matched',!!matches[a]);const slot=el.querySelector?.('.match-medallion');if(slot){const id=matches[a]||(a===selected?candidate:null);const item=rainScore.instruments.find(x=>x.id===id);slot.innerHTML=item?'<svg class="'+(matches[a]?'held-instrument':'trial-instrument')+'" x="-23" y="-2" width="46" height="35" viewBox="0 0 64 42">'+playIcons.picture(item.icon).replace(/<svg[^>]*>|<\/svg>/g,'')+'</svg>'+(matches[a]?'<ellipse cx="-23" cy="14" rx="6" ry="8" fill="#eee0bc" stroke="#536960" stroke-width="2"/><ellipse cx="23" cy="14" rx="6" ry="8" fill="#eee0bc" stroke="#536960" stroke-width="2"/>':''):''}}
  for(const b of root.querySelectorAll?.('[data-match]')||[]){b.disabled=chosen().includes(b.dataset.match);b.classList.toggle('hinted',assist===b.dataset.match);b.setAttribute('aria-pressed',String(candidate===b.dataset.match))}
  const confirm=root.querySelector?.('#confirmMatch'),replay=root.querySelector?.('#replayClue');if(confirm)confirm.disabled=!selected||!candidate;if(replay)replay.disabled=!selected;
  root.querySelectorAll?.('.puzzle-progress i')?.forEach((x,i)=>x.classList.toggle('found',i<chosen().length));
  nodes.notice.textContent=complete(matches)?'四个伙伴都拿到乐器啦！':candidate?'试听过了？点绿色勾送给伙伴。':selected?'帮'+names[selected]+'找出一样的声音。':'点一个小动物，听听它的线索。';
 }
 function mount(refs){nodes=refs;refresh()}
 function choose(a){if(!targets[a])return null;if(selected!==a){attempts=0;assist=null}selected=matches[a]?null:a;candidate=null;refresh();return {kind:matches[a]?'solved':'clue',animal:a,id:targets[a]}}
 function clue(){return selected?{animal:selected,id:targets[selected]}:null}
 function preview(id){if(!icons.includes(id)||chosen().includes(id))return {kind:'unavailable'};if(!selected)return {kind:'need-animal'};candidate=id;refresh();return {kind:'preview',animal:selected,id}}
 function confirm(){if(!selected)return {kind:'need-animal'};if(!candidate)return {kind:'need-instrument'};const a=selected,id=candidate;if(!correct(a,id)){attempts++;candidate=null;if(attempts>=2)assist=targets[a];refresh();return {kind:'retry',animal:a,id,hint:assist}}matches[a]=id;selected=null;candidate=null;attempts=0;assist=null;refresh();return {kind:complete(matches)?'complete':'correct',animal:a,id}}
 return {targets,names,reset,chosen,markup,mount,choose,clue,preview,confirm,correct,complete};
})();
