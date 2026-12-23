'use strict';
// Fixed-step Matter.js simulation; design coordinates in a 620 x 380 board.
const mechanismPhysics=(()=>{
 const W=620,H=380,TAU=Math.PI/180;
 const kinds={ramp:{w:180,h:15,label:'斜坡'},block:{w:52,h:42,label:'积木'},bumper:{w:85,h:14,label:'挡板'},spring:{w:66,h:20,label:'弹簧'},domino:{w:14,h:48,label:'骨牌'},bell:{w:38,h:42,label:'小铃铛'}};
 const fixed=[{id:'start-ramp',kind:'ramp',x:100,y:97,a:14},{id:'end-ramp',kind:'ramp',x:455,y:220,a:14},{id:'goal-ledge',kind:'bumper',x:575,y:294,a:0}];
 const goal={x:580,y:259,w:38,h:47};
 const solution=()=>[{id:'p1',kind:'ramp',x:278,y:158,a:14}];
 // Five reproducible starting ideas, not a whitelist: goal is always the real sensor.
 const designs=()=>[
 {id:'ramp',label:'斜坡滑行',parts:solution()},
 {id:'spring',label:'弹簧跳跃',parts:[{id:'p1',kind:'spring',x:250,y:125,a:0}]},
 {id:'bumper',label:'双挡板接力',parts:[{id:'p1',kind:'bumper',x:215,y:125,a:15},{id:'p2',kind:'bumper',x:300,y:150,a:15}]},
 {id:'combo',label:'弹簧和挡板',parts:[{id:'p1',kind:'spring',x:210,y:115,a:0},{id:'p2',kind:'bumper',x:290,y:120,a:15}]},
 {id:'angled',label:'斜向弹簧',parts:[{id:'p1',kind:'spring',x:195,y:110,a:30}]}
 ];
 const normalize=p=>({...p,x:Math.max(15,Math.min(W-15,p.x)),y:Math.max(15,Math.min(H-15,p.y)),a:Number.isFinite(p.a)?p.a:0});
 function create(parts,onEvent=()=>{},free=false){
  const {Engine,Bodies,Body,Composite,Events}=Matter, engine=Engine.create({enableSleeping:false,positionIterations:8,velocityIterations:8});engine.gravity.y=1;
  const objs=new Map();let won=false,frames=0,settled=0;const hit=new Set();
  const ball=Bodies.circle(39,57,12,{label:'ball',friction:0.02,frictionAir:.004,restitution:.16,density:.004});
  Composite.add(engine.world,ball);Body.setVelocity(ball,{x:2.1,y:0});
  const floor=Bodies.rectangle(W/2,H+5,W,14,{isStatic:true,label:'floor',friction:.24});Composite.add(engine.world,floor);
  const walls=[Bodies.rectangle(-8,H/2,16,H,{isStatic:true}),Bodies.rectangle(W+8,H/2,16,H,{isStatic:true})];Composite.add(engine.world,walls);
  const g=Bodies.circle(goal.x,goal.y,18,{label:'goal',isStatic:true,isSensor:true});Composite.add(engine.world,g);
  function add(p,isFixed=false){
   const k=kinds[p.kind];if(!k)return;const b=Bodies.rectangle(p.x,p.y,k.w,k.h,{isStatic:p.kind!=='domino',isSensor:p.kind==='bell',angle:p.a*TAU,label:p.id,friction:p.kind==='ramp'?.03:.25,restitution:p.kind==='spring'?.93:.14,density:.003});objs.set(p.id,{body:b,part:p,isFixed});Composite.add(engine.world,b);
  }
  fixed.forEach(p=>add(p,true));parts.map(normalize).forEach(p=>add(p));
  Events.on(engine,'collisionStart',e=>{for(const pair of e.pairs){
   const a=pair.bodyA,b=pair.bodyB;if(a!==ball&&b!==ball){if(objs.get(a.label)?.part.kind==='domino'||objs.get(b.label)?.part.kind==='domino')onEvent('domino');continue;}
   const other=a===ball?b:a,p=objs.get(other.label)?.part;
   if(other===g){if(!won){won=true;onEvent('goal')}continue}
   if(!p)continue;if(p.kind==='spring'){const angle=other.angle,forward=Math.max(2.1,ball.velocity.x);Body.setVelocity(ball,{x:forward*Math.cos(angle)+9*Math.sin(angle),y:forward*Math.sin(angle)-9*Math.cos(angle)});onEvent('spring')}
   else if(p.kind==='bell'){if(!hit.has(p.id)){hit.add(p.id);onEvent('bell',p.id)}}
   else onEvent(p.kind);
  }});
  function step(){Engine.update(engine,1000/60);frames++;if(ball.position.y>H-30&&ball.speed<.35)settled++;else settled=0;return snapshot()}
  function snapshot(){return {won,frames,ball:{x:ball.position.x,y:ball.position.y,a:ball.angle},parts:[...objs.values()].filter(x=>!x.isFixed).map(({body,part})=>({...part,x:body.position.x,y:body.position.y,a:body.angle/TAU})),done:frames>=600||ball.position.y>H+35||settled>=50||(!free&&frames>90&&ball.position.y>H-22)}}
  return {step,snapshot};
 }
 function simulate(parts){const s=create(parts);let f;for(let i=0;i<600;i++){f=s.step();if(f.won||f.done)break}return f}
 return {W,H,kinds,fixed,goal,solution,designs,normalize,create,simulate};
})();
