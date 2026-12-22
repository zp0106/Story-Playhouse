'use strict';
// Matching is independent of music synthesis and navigation.
const musicPuzzle=(()=>{
 const targets={rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'};
 const names={rabbit:'小兔',tiger:'小虎',monkey:'小猴',dog:'小狗'};
 let matches={},selected=null,nodes=null;
 const correct=(animal,id)=>targets[animal]===id;
 const complete=(m)=>Object.entries(targets).every(([a,id])=>m[a]===id);
 function reset(initial={}){matches={};for(const [a,id] of Object.entries(initial||{}))if(correct(a,id))matches[a]=id;selected=null;nodes=null}
 function chosen(){return Object.values(matches)}
 function markup(){
  const icons=['bottle','bell','drum','block'];
  return '<div class="grid puzzle-palette" aria-label="选择乐器">'+icons.map(id=>{let item=rainScore.instruments.find(x=>x.id===id);return '<button type="button" class="tool pictogram" data-match="'+id+'" aria-label="'+item.label+'" '+(chosen().includes(id)?'disabled':'')+'>'+playIcons.picture(item.icon)+'</button>'}).join('')+'</div><div class="puzzle-progress" aria-label="找到的乐器">'+Array.from({length:4},(_,i)=>'<i class="'+(i<chosen().length?'found':'')+'"></i>').join('')+'</div>'
 }
 function refresh(){if(!nodes)return;const root=nodes.root;for(const el of root.querySelectorAll?.('[data-character]')||[]){const a=el.getAttribute('data-character');el.classList.toggle('seeking',a===selected&&!matches[a]);el.classList.toggle('matched',!!matches[a]);const slot=el.querySelector?.('.match-medallion');if(slot){const id=matches[a],item=rainScore.instruments.find(x=>x.id===id);slot.innerHTML=item?'<rect x="-30" y="-4" width="60" height="45" rx="10" fill="#ffedc6" stroke="#628d7e" stroke-width="2"/><svg x="-27" y="-2" width="54" height="39" viewBox="0 0 64 42">'+playIcons.picture(item.icon).replace(/<svg[^>]*>|<\/svg>/g,'')+'</svg>':''}}
  for(const b of root.querySelectorAll?.('[data-match]')||[]){b.disabled=chosen().includes(b.dataset.match);b.setAttribute('aria-pressed',String(b.disabled))}
  const dots=root.querySelectorAll?.('.puzzle-progress i')||[];dots.forEach((x,i)=>x.classList.toggle('found',i<chosen().length));
  nodes.notice.textContent=complete(matches)?'四件乐器找齐啦！':selected?'帮'+names[selected]+'找乐器。':'点一个小动物，听听它的线索。';
 }
 function mount(refs){nodes=refs;refresh()}
 function choose(a){if(!targets[a])return null;if(matches[a]){selected=null;refresh();return {kind:'solved',animal:a,id:matches[a]}};selected=a;refresh();return {kind:'clue',animal:a,id:targets[a]}}
 function press(id){if(!selected)return {kind:'need-animal'};if(!correct(selected,id))return {kind:'retry',animal:selected,id};const a=selected;matches[a]=id;selected=null;refresh();return {kind:complete(matches)?'complete':'correct',animal:a,id}}
 return {targets,names,reset,chosen,markup,mount,choose,press,correct,complete};
})();
