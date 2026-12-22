'use strict';
// Six canonical silhouettes and fifteen curated unordered pairings.
const gardenCatalog=(()=>{
 const baseFlowers=[
  {id:'daisy',name:'太阳小雏菊',shape:0,color:'#fff2d0',shade:'#d9c8a3',center:'#edbc69',leaf:0},
  {id:'tulip',name:'粉色郁金香',shape:1,color:'#e997a4',shade:'#f8b6b9',center:'#f9dba5',leaf:1},
  {id:'blue',name:'蓝色风轮花',shape:2,color:'#8eabd1',shade:'#b6cce3',center:'#f1d07f',leaf:2},
  {id:'peach',name:'蜜桃火花',shape:3,color:'#f5b298',shade:'#e88f78',center:'#ffe4a0',leaf:0},
  {id:'crystal',name:'紫晶星瓣',shape:4,color:'#c3b0de',shade:'#a490ca',center:'#ffe2a9',leaf:1},
  {id:'moon',name:'月光花',shape:5,color:'#eaa9cd',shade:'#c68ab8',center:'#f5d47b',leaf:2}
 ];
 const names=['蜜糖铃花','晴空糖果花','微光火焰花','星砂花','月牙花','蔷薇风车','蜜桃灯花','紫霞铃花','甜梦花','海蓝火花','银河风轮','蓝莓月花','落日星花','蜜桃月亮','星月双生'];
 const all=[...baseFlowers],pairs={};let n=0;
 // Deliberately varied silhouette layouts, not merely recolors. 0=alternating ring, 1=double corona, 2=long/short rays, 3=butterfly, 4=layered cup.
 const layouts=[4,1,2,2,1,3,4,2,4,3,1,3,2,1,3];
 for(let i=0;i<baseFlowers.length;i++)for(let j=i+1;j<baseFlowers.length;j++){
  const a=baseFlowers[i],b=baseFlowers[j],id='mix-'+a.id+'-'+b.id;
  const hybrid={id,name:names[n],layout:layouts[n++],shape:a.shape,color:a.color,shade:b.color,center:b.center,leaf:b.leaf,parents:[a.id,b.id],second:b.shape};
  all.push(hybrid);pairs[[a.id,b.id].sort().join('|')]=id;
 }
 const index=Object.fromEntries(all.map(f=>[f.id,f]));
 return {base:baseFlowers.map(f=>f.id),all,byId:id=>index[id]||null,cross:(a,b)=>pairs[[a,b].sort().join('|')]||null,target:all[6].id};
})();
