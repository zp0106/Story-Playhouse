'use strict';
// Fifth-level station simulator. Reuses the existing Matter engine.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.marblePhysics=factory(root.Matter)})(globalThis,function(M){
 function screenTilt(beta,gamma,angle){
  const a=((Number(angle)%360)+360)%360,r=Math.PI/180;
  if(a===90||a===270){if(!Number.isFinite(beta))return null;return Math.asin(Math.max(-1,Math.min(1,Math.sin(beta*r)*(a===90?1:-1))))/r}
  if(!Number.isFinite(gamma))return null;const g=Math.sin(gamma*r)*(Number.isFinite(beta)?Math.cos(beta*r):1)*(a===180?-1:1);return Math.asin(Math.max(-1,Math.min(1,g)))/r
 }
 const names=['坡道','跷跷板','弹射踏板','移动平台','摆动挡杆'], mountainNames=['山腰刹车','飞跃山谷','山间升降梯','回声洞寻宝','山顶停车'], namesFor=r=>r?mountainNames:names,W=760,H=400;
 function goalSurface(parts,x=695){
  const floors=parts.filter(p=>p.id==='floor'&&Math.abs(Math.cos(p.a))>.1&&Math.abs(x-p.x)<=p.w*Math.abs(Math.cos(p.a))/2);
  if(!floors.length)return null;
  return Math.min(...floors.map(p=>p.y+Math.tan(p.a)*(x-p.x)-p.h/2/Math.cos(p.a)));
 }
 function freeChallenge(random=Math.random,previous=[]){
  const deck=[];for(let route=0;route<2;route++)for(let level=0;level<5;level++)deck.push({route,level});
  for(let i=deck.length-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));[deck[i],deck[j]]=[deck[j],deck[i]]}
  const picked=deck.slice(0,5);if(picked.every(x=>x.route===picked[0].route))picked[4]=deck.find(x=>x.route!==picked[0].route);
  if(picked.every((x,i)=>x.route===previous[i]?.route&&x.level===previous[i]?.level))picked.push(picked.shift());
  return picked;
 }
 function create(level,route=0){
  const {Engine,Bodies,Body,Composite,Events}=M;const engine=Engine.create({enableSleeping:false});engine.gravity.y=.95;
  const world=engine.world,parts=[],hits=new Set();let frame=0,won=false,stars=0,ride=false,used=false,charged=false,waitFrames=0,dockRequested=false,platformReady=false,failures=0,brakeDone=false,liftDone=false,keyFound=false,keyReturned=false,stopFrames=0,star={x:route?560:620,y:180,got:false};
  const add=(x,y,w,h,a=0,id='floor',extra={})=>{const body=Bodies.rectangle(x,y,w,h,{isStatic:true,angle:a,friction:.03,restitution:0,...extra});Composite.add(world,body);parts.push({id,body,w,h});return body};
  const line=(x1,y1,x2,y2,id='floor')=>{const a=Math.atan2(y2-y1,x2-x1),w=Math.hypot(x2-x1,y2-y1);return add((x1+x2)/2-Math.sin(a)*8,(y1+y2)/2+Math.cos(a)*8,w+3,16,a,id)};
  let platform=null,seesaw=null,gate=null,spring=null,lift=null,barrier=null;
  if(!route){
  if(level===0){const h=route?298:281;line(20,225,160,225);line(160,225,335,h);line(335,h,530,234);line(530,234,740,234);star={x:345,y:h-18,got:false}}
  if(level===1){line(20,248,242,248);seesaw=add(350,256,224,15,0,'seesaw');line(458,248,740,248);star={x:350,y:224,got:false}}
  if(level===2){const gap=route?500:478;line(20,248,315,248);spring=add(338,256,46,16,0,'spring');line(gap,248,740,248);star={x:425,y:140,got:false}}
  if(level===3){line(20,248,282,248);platform=add(440,256,105,16,0,'platform');line(488,248,740,248);star={x:400,y:231,got:false}}
  if(level===4){line(20,248,740,248);gate=add(420,194,18,108,0,'gate');star={x:450,y:230,got:false}}
  }else{
   if(level===0){line(20,205,150,205);line(150,205,255,268);line(255,268,740,268);barrier=add(445,216,16,104,0,'barrier');star={x:315,y:245,got:false}}
   if(level===1){line(20,248,270,248);line(270,248,350,204,'ramp');line(425,248,740,248);star={x:390,y:165,got:false}}
   if(level===2){line(20,248,280,248);lift=add(333,256,106,16,0,'lift');line(386,180,740,180);star={x:333,y:159,got:false}}
   if(level===3){line(20,248,740,248);barrier=add(575,195,16,106,0,'barrier');star={x:430,y:227,got:false}}
   if(level===4){line(20,220,175,220);line(175,220,435,278);line(435,278,740,278);star={x:675,y:255,got:false}}
  }
  add(7,200,16,360,0,'wall');add(753,200,16,360,0,'wall');
  const startY=route?(level===0?175:level===4?190:218):(level===0?195:218);const ball=Bodies.circle(72,startY,14,{friction:.02,frictionAir:.035,restitution:.04,density:.002});Composite.add(world,ball);
  function reset(){Body.setPosition(ball,{x:72,y:startY});Body.setVelocity(ball,{x:0,y:0});Body.setAngularVelocity(ball,0);ride=false;used=false;charged=false;waitFrames=0;dockRequested=false;platformReady=false;brakeDone=liftDone=keyFound=keyReturned=false;stopFrames=0;failures++;hits.clear();if(platform)Body.setPosition(platform,{x:440,y:256});if(lift)Body.setPosition(lift,{x:333,y:256});if(barrier)Body.setPosition(barrier,{x:level===0?445:575,y:level===0?216:195})}
  function snapshot(){return {frame,won,failures,stars,brakeDone,liftDone,keyFound,keyReturned,stopFrames,charged,platformReady,dockRequested,waitFrames,ride,used,star:{...star},hits:[...hits],ball:{x:ball.position.x,y:ball.position.y,a:ball.angle},parts:parts.map(({id,body,w,h})=>({id,x:body.position.x,y:body.position.y,w,h,a:body.angle}))}}
  function step(input=0){
   if(won)return snapshot();frame++;input=Math.max(-1,Math.min(1,Number(input)||0));
   const p=ball.position,v=ball.velocity;
   if(seesaw){const target=p.x>235&&p.x<465&&p.y<280?Math.max(-.055,Math.min(.055,(p.x-350)/1850)):0;Body.setAngle(seesaw,seesaw.angle+(target-seesaw.angle)*.12);if(p.x>250&&p.x<450&&p.y<265)hits.add('跷跷板')}
   if(gate){const open=frame%230>75;Body.setAngle(gate,gate.angle+((open?-1.45:0)-gate.angle)*.14);Body.setPosition(gate,{x:420-Math.sin(gate.angle)*54,y:140+Math.cos(gate.angle)*54});if(p.x>400)hits.add('摆动挡杆')}
   if(spring&&!used&&p.x<=45&&p.y>170&&p.y<260&&input<-.15)charged=true;
   if(platform){
    if(!ride&&!used&&!dockRequested){if(p.x>=188&&p.x<=270&&Math.abs(input)<.1&&Math.abs(v.x)<1.3)waitFrames++;else waitFrames=0;if(waitFrames>=16)dockRequested=true}
    if(dockRequested&&!platformReady&&!ride&&!used){const x=Math.max(333,platform.position.x-2.2);Body.setPosition(platform,{x,y:256});if(x<=333)platformReady=true}
    if(platformReady&&!ride&&!used&&p.x>=281&&p.x<=380&&p.y>190&&p.y<260&&platform.position.x<340){ride=true;hits.add('移动平台')}
    if(ride){const x=Math.min(440,platform.position.x+(route?1.35:1.8));Body.setPosition(platform,{x,y:256});Body.setPosition(ball,{x:x+15,y:230});Body.setVelocity(ball,{x:0,y:0});if(x>=440){ride=false;used=true;Body.setVelocity(ball,{x:4.8,y:0})}}
    
   }
   if(route){
    const stopped=Math.abs(input)<.1&&Math.abs(v.x)<1.3;
    if(level===0&&!brakeDone){stopFrames=stopped&&p.x>=260&&p.x<=380?stopFrames+1:0;if(stopFrames>=16){brakeDone=true;hits.add(mountainNames[0]);Body.setPosition(barrier,{x:445,y:65})}}
    if(level===2&&!liftDone&&!ride){stopFrames=stopped&&p.x>=299&&p.x<=372&&p.y>185&&p.y<260?stopFrames+1:0;if(stopFrames>=14){ride=true;hits.add(mountainNames[2])}}
    if(level===2&&ride){const y=Math.max(188,lift.position.y-1.6);Body.setPosition(lift,{x:333,y});Body.setPosition(ball,{x:348,y:y-24});Body.setVelocity(ball,{x:0,y:0});if(y<=188){ride=false;liftDone=true}}
    if(level===3){if(!keyFound&&p.x>=416&&p.x<=465){keyFound=true}if(keyFound&&!keyReturned&&p.x<=180){keyReturned=true;hits.add(mountainNames[3]);Body.setPosition(barrier,{x:575,y:54})}}
    if(level===4){stopFrames=stopped&&p.x>=635&&p.x<=710?stopFrames+1:0;if(stopFrames>=20){hits.add(mountainNames[4]);won=true}}
   }
   if(!ride){
    const speed=Math.max(-6,Math.min(6,v.x+input*.48));Body.setVelocity(ball,{x:Math.abs(input)<.03?speed*.89:speed,y:v.y});
    if(route&&level===1&&!used&&p.x>=300&&p.x<=354&&p.y<245&&speed>=3.8){used=true;hits.add(mountainNames[1]);Body.setVelocity(ball,{x:Math.max(5.5,speed),y:-6.8})}
    if(spring&&charged&&!used&&p.x>=315&&p.x<=362&&p.y>=208&&p.y<=248){used=true;hits.add('弹射踏板');Body.setVelocity(ball,{x:Math.max(4.8,speed),y:-8.2})}
   }
   if(!route&&level===0&&p.x>290)hits.add('坡道');
   Engine.update(engine,1000/60);
   if(!star.got&&Math.hypot(ball.position.x-star.x,ball.position.y-star.y)<35){star.got=true;stars++}
   if(ball.position.y>H||ball.position.x<0||ball.position.x>W)reset();
   if(!(route&&level===4)&&ball.position.x>=672&&ball.position.y>110&&ball.position.y<310&&hits.has(namesFor(route)[level]))won=true;
   return snapshot()
  }
  return {step,snapshot,reset}
 }
 return {create,names,namesFor,screenTilt,goalSurface,freeChallenge};
});
