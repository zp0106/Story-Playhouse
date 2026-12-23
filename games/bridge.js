'use strict';
const bridgeGame=(()=>{
 const boards=[['长木板',1,'long'],['桥墩',2,'pier'],['左短板',4,'left'],['右短板',8,'right'],['吊索',16,'sling']];
 const crossing=mask=>mask&1?'long':(mask&12)===12?(mask&16?'suspension':mask&2?'pier':null):null;
 let mask=0,travelling=false,timer,art,notice,test,root;
 const leave=()=>{clearTimeout(timer);timer=null;travelling=false};
 const reset=()=>{leave();mask=0};
 function markup(){return '<div class="grid" aria-label="搭桥零件">'+boards.map(([s,b,icon])=>'<button class="tool pictogram" type="button" aria-label="'+s+'" data-board="'+b+'" aria-pressed="'+Boolean(mask&b)+'">'+playIcons.picture(icon)+'</button>').join('')+'</div>'}
 function draw(cls=''){if(art){art.innerHTML=scene('bridge',mask,cls);test=art.querySelector?.('#world-test')||test}}
 function mount(nodes){({art,notice,test,root}=nodes);notice.textContent='长板、桥墩或吊索，都能帮小车过河。';draw()}
 function press(b,onSolved,onFeedback=()=>{}){
  if(b.dataset.board){
   if(travelling)return true;
   clearTimeout(timer);timer=null;
   const bit=Number(b.dataset.board);mask^=bit;if(bit===1&&(mask&1))mask&=~12;
   if((bit===4||bit===8)&&(mask&bit))mask&=~1;
   if(bit===16&&(mask&16))mask&=~2;
   if(bit===2&&(mask&2))mask&=~16;
   for(const p of root.querySelectorAll('[data-board]'))p.setAttribute('aria-pressed',String(Boolean(mask&Number(p.dataset.board))));
   draw();onFeedback(bit===16&&(mask&16)?'sling':'board');notice.textContent=crossing(mask)?'看起来搭好了，试车吧。':(mask&12)===12?'短板需要桥墩或吊索托住。':'看看哪一段还没有接上。';return true;
  }
  if(b.id!=='test')return false;
  if(travelling)return true;
  if(!crossing(mask)){clearTimeout(timer);draw('roll-short');onFeedback('retry');notice.textContent='小车先停在这里，你可以继续搭。';timer=setTimeout(()=>{if(!travelling)draw()},850);return true}
  travelling=true;draw('roll');onFeedback('solved');notice.textContent=({long:'长木板很平稳，小车过桥啦！',pier:'桥墩托稳两块短板，小车过桥啦！',suspension:'吊索拉紧木板，小车轻轻晃过河啦！'})[crossing(mask)];if(test){test.disabled=true;test.setAttribute('aria-disabled','true');test.classList?.add('travelling')}
  timer=setTimeout(()=>{if(travelling)onSolved(mask)},window.matchMedia('(prefers-reduced-motion: reduce)').matches?180:2550);return true;
 }
 return {mount,press,markup,leave,reset,crossing,busy:()=>travelling,isReady:()=>Boolean(crossing(mask))};
})();

