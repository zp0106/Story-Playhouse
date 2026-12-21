'use strict';
// One 8-eighth-note phrase. Slots preserve insertion order.
const rainScore=(()=>{
 const instruments=[
  {id:'bottle',label:'瓶子',icon:'bottle',type:'glass'},
  {id:'wood',label:'木盒',icon:'box',type:'wood'},
  {id:'bell',label:'小铃',icon:'bell',type:'bell'},
  {id:'tin',label:'铁盆',icon:'basin',type:'metal'},
  {id:'cup',label:'瓷杯',icon:'cup',type:'cup'},
  {id:'drum',label:'手鼓',icon:'drum',type:'drum'},
  {id:'chimes',label:'风铃',icon:'chimes',type:'chimes'},
  {id:'block',label:'木琴',icon:'block',type:'block'}
 ];
 const ids=new Map(instruments.flatMap(v=>[[v.id,v.id],[v.label,v.id]]));
 const clean=order=>[...new Set((Array.isArray(order)?order:[]).map(v=>ids.get(v)).filter(Boolean))].slice(0,4);
 const combo=order=>order.length>=3&&['wood','bell','bottle'].every((id,i)=>order[i]===id);
 const pitches=[60,62,64,67,69,72,74,76];
 const words=[[0,2,3,2],[1,2,3,4],[2,3,4,3],[0,2,4,0],[1,2,3,2]];
 function notes(order,step,cycle=0,seed=0){
  const time=step%8, phrase=words[((cycle+seed)%words.length+words.length)%words.length];
  const result=[];
  for(let slot=0;slot<order.length;slot++){
   if(time===slot*2)result.push({instrument:order[slot],note:pitches[phrase[slot]+(slot===3?1:0)],strength:1});
   if(time===slot*2+1 && order.length>1 && (cycle+slot+seed)%3===1)result.push({instrument:order[slot],note:pitches[phrase[slot]+1],strength:.36});
  }
  if(order.length===1&&(time===3||(time===6&&(cycle+seed)%2===1)))result.push({instrument:order[0],note:pitches[phrase[time===3?1:2]],strength:.59});
  if(time===7&&combo(order)&&(cycle+seed)%4===3)result.push({instrument:'bottle',note:72,strength:.59},{instrument:'bell',note:76,strength:.48});
  return result;
 }
 return {instruments,clean,combo,notes};
})();
