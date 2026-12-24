'use strict';
const shadowGame=(()=>{
 const page={k:'第六关 · 光影剧场',title:'小虎的影子魔术',text:'舞台灯亮啦！把正确的道具放进影子的空缺，小虎就能变出漂亮的影子。'};
 const colors=['#ffe6a9','#bce7f2','#dfc5ff','#fbc9d0','#d8edab'];
 const motifs={oval:'<ellipse rx="43" ry="27"/>',triangle:'<path d="M0-41 39 30H-39Z"/>',circle:'<circle r="34"/>',square:'<rect x="-31" y="-31" width="62" height="62" rx="3"/>',diamond:'<path d="M0-43 33 0 0 43-33 0Z"/>',star:'<path d="M0-40 12-13 39-13 19 6 25 35 0 19-25 35-19 6-39-13-12-13Z"/>',arch:'<path d="M-57 19V5a57 47 0 0 1 114 0v14Z"/>',rect:'<rect x="-40" y="-16" width="80" height="32" rx="4"/>',leaf:'<path d="M-42 0Q0-44 42 0Q0 44-42 0Z"/>',crescent:'<path d="M13-41A43 43 0 1 0 13 41A34 34 0 0 1 13-41Z"/>'};
 const names={oval:'椭圆',triangle:'三角形',circle:'圆形',square:'正方形',diamond:'菱形',star:'星星',arch:'半圆',rect:'长方形',leaf:'叶形',crescent:'月牙'};
 let refs=null,free=false,made=false,round=0,puzzle=null,placed=[],picked=null,angle=0,light=0,size=1,creative=[],serial=0,drag=null,done=false,last='',lastHelp=0,advanceTimer=null;
 const choose=(arr,i)=>arr[(i+arr.length)%arr.length];
 function shape(type,x,y,s=1,a=0,fill='#644d78',stroke='none',attrs=''){return '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2" '+attrs+'>'+motifs[type]+'</g>'}
 function scene(){return '<svg class="shadow-scene" viewBox="0 0 760 400" role="group" aria-label="光影剧场"><defs><radialGradient id="shadowGlow"><stop stop-color="#fff9d9"/><stop offset="1" stop-color="#e5b77c"/></radialGradient><linearGradient id="shadowCurtain"><stop stop-color="#693c65"/><stop offset=".45" stop-color="#ab5f8a"/><stop offset="1" stop-color="#6f3e70"/></linearGradient></defs><rect width="760" height="400" rx="16" fill="#3b344e"/><rect x="33" y="24" width="522" height="321" rx="21" fill="#bc8c60" stroke="#f0c783" stroke-width="5"/><rect id="shadowScreen" x="48" y="40" width="492" height="286" rx="12" fill="url(#shadowGlow)"/><path d="M0 0H577V36Q500 62 430 32Q350 60 288 30Q211 59 140 32Q65 61 0 39ZM0 0H45Q91 195 34 340H0ZM566 0H530Q495 195 546 340H566Z" fill="url(#shadowCurtain)" stroke="#dda67e" stroke-width="3"/><path d="M0 346H760V400H0Z" fill="#8a604e"/><path d="M0 369H760M0 393H760" stroke="#b68b6c" stroke-width="2"/><g id="shadowPicture" transform="translate(42 18)"></g><g id="shadowPalette"></g><g id="shadowDrag" pointer-events="none"></g><g id="shadowSpark" hidden fill="#fff5c0"><path d="M90 64l6 16 17 6-17 6-6 17-6-17-17-6 17-6zM490 68l5 13 14 5-14 5-5 14-5-14-14-5 14-5zM458 289l4 10 11 4-11 4-4 11-4-11-11-4 11-4z"/></g>'+animal('tiger',94,339,.90,'<g pointer-events="none" transform="translate(0 -39)"><path d="M-18 0H19L14-29H-13Z" fill="#65538e" stroke="#e6bf76" stroke-width="2"/><ellipse rx="26" ry="5" fill="#7662a2" stroke="#e6bf76" stroke-width="2"/><text y="-7" text-anchor="middle" font-size="13" fill="#fff0ae">★</text></g>')+'<text id="shadowLabel" x="320" y="365" text-anchor="middle" fill="#fff0d3" font-size="22" font-weight="700"></text></svg>'}
 const el=id=>refs?.art.querySelector('#'+id);
 function palette(){if(made)return shadowPuzzles.shapes.slice(0,10);const missing=[...new Set(puzzle.missing.filter(p=>!placed.includes(p.id)).map(p=>p.shape))],choices=missing.concat(shadowPuzzles.shapes.filter(s=>!missing.includes(s)).sort((a,b)=>((a.charCodeAt(0)+round*7)%13)-((b.charCodeAt(0)+round*7)%13)).slice(0,Math.max(0,3-missing.length)));return choices.sort((a,b)=>((a.charCodeAt(0)+round*5+puzzle.id.length*7)%17)-((b.charCodeAt(0)+round*5+puzzle.id.length*7)%17))}
 function humanLabel(){return made?'自由创作':done?'演出成功！':puzzle.name+' · '+(free?'随机谜题':(round+1)+'/3')}
 function draw(){
  if(!refs)return;
  el('shadowScreen').setAttribute('fill',colors[light]);el('shadowLabel').textContent=humanLabel();
  const picture=el('shadowPicture');
  if(made){picture.innerHTML=creative.map(p=>shape(p.shape,p.x,p.y,p.s,p.a,p.id===picked?'#8068a7':'#524262',p.id===picked?'#ffd87c':'none','data-shadow-creative="'+p.id+'" tabindex="0" role="button" aria-label="'+names[p.shape]+'"')).join('')}
  else picture.innerHTML=puzzle.parts.map(p=>{const ok=!puzzle.missing.some(m=>m.id===p.id)||placed.includes(p.id);return shape(p.shape,p.x,p.y,p.s,p.a,ok?(puzzle.id==='fish'&&p.id===2?'#fce9bc':'#5d4d73'):'#eedab7',ok?'none':'#957eaa',ok?'':'tabindex="0" role="button" aria-label="影子空缺" stroke-dasharray="6 5" data-shadow-target="'+p.id+'"')}).join('');
  const list=palette(),cols=made?2:1,rows=Math.ceil(list.length/cols);
  el('shadowPalette').innerHTML='<text x="653" y="28" text-anchor="middle" fill="#fce9bc" font-size="18" font-weight="bold">道具箱</text>'+list.map((t,i)=>{const x=made?605+(i%2)*94:653,y=made?66+Math.floor(i/2)*55:82+i*96;return '<g class="shadow-pick" data-shadow-pick="'+t+'" tabindex="0" role="button" aria-label="'+names[t]+'"><rect x="'+(x-(made?40:70))+'" y="'+(y-(made?24:41))+'" width="'+(made?80:140)+'" height="'+(made?48:82)+'" rx="11" fill="'+(picked===t?'#fbe5a1':'#f1e5d4')+'" stroke="'+(picked===t?'#ffd36e':'#ba9f8c')+'" stroke-width="3"/>'+shape(t,x,y,made?.45:.72,picked===t?angle:0,'#80649c')+'</g>'}).join('');
  el('shadowSpark').toggleAttribute('hidden',!done);
  refs.panel.querySelector('#shadowProgress').textContent=made?'你可以随意组合图形':free?'已完成 '+placed.length+'/'+puzzle.missing.length+' 块':Array.from({length:3},(_,i)=>i<round||done?'★':i===round?'◆':'○').join('  ');
 }
 function panel(){
  if(!refs)return;
  refs.panel.innerHTML='<div class="shadow-progress" id="shadowProgress" aria-live="polite"></div>'+(free?'<div class="shadow-tabs"><button id="shadowRandom" aria-pressed="'+!made+'">🎲 随机拼图</button><button id="shadowCreate" aria-pressed="'+made+'">✨ 自由创作</button></div>':'')+
  '<div class="shadow-actions"><button id="shadowRotate" aria-label="旋转选中道具">↻ 旋转</button>'+(free?'<button id="shadowColor">🌈 灯光</button>'+ (made?'<button id="shadowSize">◉ 大小</button>':'')+'':'<button id="shadowHint">💡 提示</button>')+'</div>'+
  (made?'<div class="shadow-actions"><button id="shadowUndo">↶ 撤回</button><button id="shadowClear">🧹 清空</button><button id="shadowShow">🎭 表演</button></div>':free?'<div class="shadow-actions"><button id="shadowNew">🎲 换一题</button><button id="shadowHint">💡 提示</button></div>':'')+
  '<p id="shadowStatus" role="status" class="shadow-status">'+(made?'拖道具到舞台，点中后旋转或放大。':done?'演出成功！':'拖动正确图形到虚线处。也可以先点道具，再点虚线。')+'</p>'+
  (!free&&done?'<div class="shadow-award">'+princessWardrobe.thumbnail('shadow-outfit')+'<strong>获得星光小魔术师！</strong><button id="shadowWardrobe">换装</button><button id="shadowFree">🎭 自由光影</button><button id="shadowNext">下一关 · 敬请期待</button></div>':'');
  draw()
 }
 function start(id,n){clearTimeout(advanceTimer);puzzle=shadowPuzzles.make(id,n);placed=[];picked=null;angle=0;done=false;drag=null;panel()}
 function newPuzzle(){const p=shadowPuzzles.random(last);last=p.id;made=false;start(p.id,1+Math.floor(Math.random()*3))}
 function help(){return {text:made?'我是小虎魔术师！你可以把各种道具拖上舞台，再换灯光颜色，变出自己的影子。':done?'真厉害！影子演出成功啦！': '看一看'+puzzle?.name+'的影子，找到和虚线一样的道具，拖过去吧！',native:true,fixed:true}}
 const narration=()=>({text:'小姑娘走进光影剧场，小老虎点亮了舞台。找到合适的图形，把影子补完整，看看小虎的魔术吧！',native:true});
 function tiger(){
  const node=refs?.art.querySelector('[data-character="tiger"]');if(node){node.classList.remove('shadow-wave','dancing');void node.getBoundingClientRect();node.classList.add(lastHelp++%2?'dancing':'shadow-wave')}
  refs?.speak?.(help(),'tiger')
 }
 function state(msg){const e=refs?.panel.querySelector('#shadowStatus');if(e)e.textContent=msg}
 function celebrate(){el('shadowSpark')?.removeAttribute('hidden');const n=refs?.art.querySelector('[data-character="tiger"]');n?.classList.remove('dancing');if(n){void n.getBoundingClientRect();n.classList.add('dancing')}refs?.speak?.({text:'哇！太棒啦！影子变出来了！',native:true,fixed:true},'tiger')}
 function drop(type,x,y,creativeId=null){
  if(!refs||done&&!made)return;
  if(made){if(x<35||x>495||y<22||y>307){state('把道具放在亮亮的舞台里哦。');return}let p=creative.find(z=>z.id===creativeId);if(p){p.x=x;p.y=y}else{p={id:'c'+(++serial),shape:type,x,y,s:size,a:angle};if(creative.length>=40){state('舞台满啦，撤回一个道具再试。');return}creative.push(p)}picked=p.id;draw();return}
  const target=puzzle.missing.find(t=>!placed.includes(t.id)&&shadowPuzzles.match({shape:type},t,x,y));
  if(!target){state('再看看虚线的形状，换一个试试！');return}
  placed.push(target.id);picked=null;angle=0;draw();state('拼对啦！★');
  if(placed.length===puzzle.missing.length){done=true;celebrate();if(free){draw();state('演出成功！试试下一张影子。')}else if(round===2){refs.complete?.();panel();el('shadowSpark')?.removeAttribute('hidden')}else{draw();state('拼对啦！下一幕就要开始。');advanceTimer=setTimeout(()=>{if(!refs)return;round++;start(shadowPuzzles.main[round],1)},1100)}}
 }
 function coord(e){const s=refs.art.querySelector('.shadow-scene'),p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(s.getScreenCTM().inverse())}
 function down(e){if(e.button!==0&&e.pointerType==='mouse')return;const a=e.target.closest('[data-shadow-pick],[data-shadow-creative]');if(!a)return;e.preventDefault();const p=coord(e),id=a.dataset.shadowCreative,z=creative.find(x=>x.id===id);picked=id||a.dataset.shadowPick;drag={type:z?.shape||a.dataset.shadowPick,id,x:p.x,y:p.y,active:false,pointer:e.pointerId};e.currentTarget.setPointerCapture?.(e.pointerId);draw()}
 function move(e){if(!drag||drag.pointer!==e.pointerId)return;const p=coord(e);if(Math.hypot(p.x-drag.x,p.y-drag.y)>7)drag.active=true;if(drag.active)el('shadowDrag').innerHTML=shape(drag.type,p.x,p.y,.85,angle,'#9579bb','#fff1ba')}
 function up(e){const p=coord(e);if(drag){const d=drag;drag=null;el('shadowDrag').innerHTML='';if(d.active)drop(d.type,p.x-42,p.y-18,d.id);return}if(picked&&p.x<540&&p.y<310&&p.y>40){const z=creative.find(q=>q.id===picked);drop(z?.shape||picked,p.x-42,p.y-18,z?.id)}}
 function cancel(){drag=null;if(el('shadowDrag'))el('shadowDrag').innerHTML=''}
 function key(e){if(e.key!=='Enter'&&e.key!==' ')return;const a=e.target.closest('[data-shadow-pick],[data-shadow-target],[data-shadow-creative]');if(!a)return;e.preventDefault();if(a.dataset.shadowPick){picked=a.dataset.shadowPick;draw()}else if(a.dataset.shadowTarget&&picked){const p=puzzle.missing.find(z=>z.id===Number(a.dataset.shadowTarget));if(p)drop(picked,p.x,p.y)}else if(a.dataset.shadowCreative){picked=a.dataset.shadowCreative;draw()}}
 function mount(opts){refs=opts;if(opts.free){const h=opts.panel.closest('.panel')?.querySelector('#title');if(h)h.textContent='自由光影剧场';const copy=opts.panel.closest('.panel')?.querySelector('.copy');if(copy)copy.textContent='每次都有新谜题，也可以自由搭建、变换灯光和大小。'}round=0;free=opts.free;made=false;creative=[];done=false;size=1;light=0;lastHelp=0;const s=refs.art.querySelector('.shadow-scene');s.addEventListener('pointerdown',down);s.addEventListener('pointermove',move);s.addEventListener('pointerup',up);s.addEventListener('pointercancel',cancel);s.addEventListener('keydown',key);if(free)newPuzzle();else start(shadowPuzzles.main[0],1)}
 function leave(){clearTimeout(advanceTimer);if(refs){const s=refs.art.querySelector('.shadow-scene');s?.removeEventListener('pointerdown',down);s?.removeEventListener('pointermove',move);s?.removeEventListener('pointerup',up);s?.removeEventListener('pointercancel',cancel);s?.removeEventListener('keydown',key)}refs=null;drag=null}
 function press(b){if(!refs)return false;switch(b.id){
 case 'shadowRandom':case 'shadowNew':newPuzzle();return true;
 case 'shadowCreate':clearTimeout(advanceTimer);made=true;done=false;picked=null;panel();return true;
 case 'shadowRotate':{angle=(angle+45)%360;const p=creative.find(z=>z.id===picked);if(made&&p){p.a=(p.a+45)%360;draw()}else{draw();state('道具转了转，放对位置会自动对齐。')}return true}
 case 'shadowColor':light=(light+1)%colors.length;draw();return true;
 case 'shadowSize':{size=choose([.65,1,1.35,1.65],([.65,1,1.35,1.65].indexOf(size)+1));const p=creative.find(z=>z.id===picked);if(made&&p){p.s=size;draw()}return true}
 case 'shadowUndo':creative.pop();picked=null;draw();return true;
 case 'shadowClear':creative=[];picked=null;draw();return true;
 case 'shadowShow':celebrate();state('小虎为你的作品表演啦！');return true;
 case 'shadowHint':tiger();return true;
 case 'shadowWardrobe':if(done)refs.wardrobe?.();return true;
 case 'shadowFree':if(done)refs.freeMode?.();return true;
 case 'shadowNext':if(done)state('第七关还在准备中，先去自由光影剧场玩吧！');return true;
 default:return false}}
 return {page,scene,mount,leave,press,help,narration,tiger};
})();
