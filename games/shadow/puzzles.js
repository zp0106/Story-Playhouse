'use strict';
const shadowPuzzles=(()=>{
 const shapes=['oval','triangle','circle','square','diamond','star','arch','rect','leaf','crescent'];
 // Each picture is assembled from real reusable geometric props, not a flat illustration.
 const raw=[
 ['fish','小鱼',[['oval',250,165,1.38,0],['triangle',153,165,1.04,90],['circle',285,151,.24,0]]],
 ['boat','小帆船',[['arch',245,206,1.55,180],['triangle',245,132,1.34,0],['rect',245,171,.55,0]]],
 ['flower','太阳花',[['circle',250,120,.72,0],['oval',250,77,.76,90],['oval',297,120,.78,0],['oval',203,120,.78,0],['oval',250,158,.76,90],['rect',250,210,1.05,90],['leaf',282,207,.8,-35]]],
 ['rabbit','小兔',[['oval',250,210,1.08,90],['circle',250,130,.9,0],['oval',220,63,.7,90],['oval',280,63,.7,90]]],
 ['cat','小猫',[['oval',251,210,1.15,90],['circle',250,127,.85,0],['triangle',216,76,.56,0],['triangle',284,76,.56,0],['crescent',322,213,.8,-70]]],
 ['butterfly','蝴蝶',[['oval',250,169,.92,90],['oval',197,130,1,45],['oval',303,130,1,-45],['oval',198,206,.81,-40],['oval',302,206,.81,40]]],
 ['house','小房子',[['square',250,190,1.27,0],['triangle',250,111,1.65,0],['rect',250,217,.7,90]]],
 ['rocket','小火箭',[['oval',250,155,1.35,90],['triangle',250,72,.9,0],['triangle',196,210,.74,0],['triangle',304,210,.74,0],['star',250,248,.63,0]]],
 ['tree','大树',[['rect',250,215,1.04,90],['circle',250,128,1.5,0],['circle',194,163,.89,0],['circle',306,163,.89,0]]],
 ['train','小火车',[['rect',245,180,2,0],['square',202,126,.8,0],['rect',310,117,.55,90],['circle',195,224,.55,0],['circle',295,224,.55,0]]],
 ['bird','小鸟',[['oval',240,178,1.3,0],['circle',290,122,.8,0],['triangle',340,132,.5,90],['leaf',230,175,.7,15]]],
 ['umbrella','雨伞',[['arch',250,130,1.9,0],['rect',250,196,1.1,90],['crescent',275,241,.62,90]]],
 ['turtle','小乌龟',[['arch',250,164,1.5,0],['circle',337,190,.61,0],['oval',196,214,.5,-20],['oval',294,214,.5,20]]],
 ['snowman','雪人',[['circle',250,214,1.13,0],['circle',250,137,.85,0],['rect',250,83,.92,0],['square',250,53,.67,0]]],
 ['kite','风筝',[['diamond',250,127,1.45,0],['rect',250,209,.86,90],['triangle',250,255,.5,180]]],
 ['car','小汽车',[['rect',250,190,1.9,0],['arch',250,145,1.2,0],['circle',188,223,.55,0],['circle',312,223,.55,0]]],
 ['icecream','冰淇淋',[['triangle',250,210,1.22,180],['circle',250,123,1.12,0],['circle',250,71,.6,0]]],
 ['castle','城堡',[['rect',250,196,1.55,0],['rect',173,166,1,90],['rect',327,166,1,90],['triangle',173,93,.92,0],['triangle',327,93,.92,0]]],
 ['duck','小鸭',[['oval',239,204,1.45,0],['circle',291,131,.86,0],['triangle',338,141,.48,90],['oval',239,194,.7,-12]]],
 ['mushroom','蘑菇',[['arch',250,134,1.65,0],['rect',250,208,1.15,90],['circle',210,117,.25,0],['circle',280,115,.25,0]]],
 ['moon','月亮星星',[['crescent',230,160,1.8,0],['star',331,95,.65,0],['star',331,217,.5,0]]],
 ['sail','热气球',[['oval',250,117,1.35,90],['rect',250,190,.75,90],['square',250,235,.70,0]]],
 ['crab','小螃蟹',[['oval',250,190,1.25,0],['circle',206,125,.43,0],['circle',294,125,.43,0],['crescent',153,151,.76,-45],['crescent',347,151,.76,45]]],
 ['pine','圣诞树',[['triangle',250,105,1.25,0],['triangle',250,167,1.65,0],['rect',250,236,.72,90],['star',250,44,.58,0]]]
 ];
 const all=raw.map(([id,name,parts])=>({id,name,parts:parts.map(([shape,x,y,s,a],i)=>({id:i,shape,x,y,s,a}))}));
 const main=['fish','boat','flower'];
 function make(id,n=1,random=Math.random){const p=all.find(x=>x.id===id)||all[0],pool=p.parts.map(x=>({...x})),missing=[];n=Math.min(n,pool.length);if(n===1&&main.includes(id)){missing.push(pool.splice(id==='fish'?1:id==='boat'?1:2,1)[0])}else while(missing.length<n)missing.push(pool.splice(Math.floor(random()*pool.length),1)[0]);return {...p,parts:p.parts.map(x=>({...x})),missing,base:pool}}
 function random(last,rand=Math.random){const pool=all.filter(x=>x.id!==last);return pool[Math.floor(rand()*pool.length)]}
 function match(piece,target,x,y){return piece.shape===target.shape&&Math.hypot(x-target.x,y-target.y)<=43}
 return {all,main,shapes,make,random,match};
})();
