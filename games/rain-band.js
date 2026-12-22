'use strict';
const rainBand=(()=>{
 const all=rainScore.instruments, get=id=>all.find(i=>i.id===id);
 let draft=[], saved=[], seed=0, savedSeed=0,nodes;
 const randomSeed=()=>Math.floor(Math.random()*20);
 function chosen(){return draft.slice()}
 function selection(){return {soundSet:saved.slice(),bandSeed:savedSeed}}
 function select(order,initialSeed){saved=rainScore.clean(order);savedSeed=Number.isInteger(initialSeed)?initialSeed:0;draft=[];seed=randomSeed()}
 function lockIn(){saved=draft.slice();savedSeed=seed}
 function names(order){return order.map(id=>get(id)?.label).filter(Boolean)}
 function markup(){return '<div class="grid band-palette" aria-label="八件乐器">'+all.map((i,n)=>'<button class="tool pictogram" aria-label="'+i.label+'" id="instrument'+n+'" type="button" data-track="'+i.id+'" aria-pressed="'+draft.includes(i.id)+'">'+playIcons.picture(i.icon)+'</button>').join('')+'</div>'}
 function stage(){return '<div class="band-stage" aria-label="演奏顺序">'+Array.from({length:4},(_,i)=>{
  const id=draft[i],ins=get(id);
  return '<div class="band-slot'+(ins?' filled':'')+'" data-slot="'+i+'" data-performer="'+(id||'')+'" aria-label="第'+(i+1)+'个位置'+(ins?'：'+ins.label:'，空')+'"><div class="slot-dots" aria-hidden="true">'+('<i></i>'.repeat(i+1))+'</div>'+(ins?playIcons.picture(ins.icon):'<div class="slot-empty" aria-hidden="true"></div>')+'</div>';
 }).join('')+'</div>'}
 function refresh(){
  if(!nodes)return;
  const lineup=nodes.lineup;if(lineup){lineup.innerHTML=stage();lineup.classList.remove('full')}
  for(const p of nodes.root?.querySelectorAll('[data-track]')||[])p.setAttribute('aria-pressed',String(draft.includes(p.dataset.track)));
  if(nodes.back){nodes.back.disabled=nodes.storyRoute&&!draft.length;nodes.back.setAttribute('aria-disabled',String(nodes.back.disabled));}
  nodes.notice.textContent=draft.length?'正在排队：'+names(draft).join('、'):'只有雨声。点一件乐器加入。';
 }
 function mount(refs){nodes=refs;refresh()}
 function start(){
  if(!nodes)return;
  const c=audioEngine.musicContext();
  if(!c){nodes.notice.textContent='声音没有启动，再点一下音符。';return}
  if(rainMusic.running())return;
  rainMusic.play(c,()=>draft,{seed,onStep:(hits,combo,step)=>{
   if(!nodes)return;
   for(const slot of nodes.lineup?.querySelectorAll('[data-performer]')||[])slot.classList.toggle('playing',hits.includes(slot.dataset.performer));
   nodes.art.classList.toggle('combo',combo);worldActors.beat(nodes.art,step||0,hits);
  }});
 }
 function press(button){
  if(button.id==='startBand'){start();return true}
  if(button.id==='resetBand'){draft=[];seed=randomSeed();refresh();nodes?.art.classList.remove('combo');start();return true}
  const id=button.dataset.track;if(!get(id))return false;
  if(draft.includes(id))draft=draft.filter(v=>v!==id);
  else if(draft.length<4){draft=[...draft,id];if(rainMusic.running())rainMusic.cue(id);}
  else{nodes?.lineup?.classList.add('full');nodes.notice.textContent='四个位置都坐满了，先点掉一件。';return true}
  refresh();start();return true;
 }
 function replay(onDone,onError,art){
  const c=audioEngine.musicContext();if(!c||!saved.length){onError();return false}
  return rainMusic.play(c,()=>saved,{once:true,seed:savedSeed,onDone:()=>{worldActors.stop(art);onDone()},onStep:(hits,combo,step)=>worldActors.beat(art,step||0,hits)});
 }
 function pause(){rainMusic.stop();worldActors.stop(nodes?.art||document.getElementById('art'))}
 function leave(){pause();nodes=null}
 return {mount,select,selection,lockIn,chosen,markup,stage,press,leave,replay,pause,names};
})();

