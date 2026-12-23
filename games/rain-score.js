'use strict';
// Eight bars in 4/4; an eighth-note clock keeps auditions and replay deterministic.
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
 const songSteps=64;
 // [eighth note in the bar, MIDI pitch, duration in eighth notes]. A motif, answer, lift, then home.
 const tune=[
  [[0,64,2],[2,67,1],[3,69,1],[4,67,3],[7,64,1]],
  [[0,62,2],[2,67,2],[4,69,2],[6,67,2]],
  [[0,64,2],[2,67,1],[3,69,1],[4,72,3],[7,69,1]],
  [[0,67,2],[2,65,2],[4,64,3]],
  [[0,67,2],[2,69,1],[3,72,1],[4,74,2],[6,72,2]],
  [[0,69,2],[2,65,2],[4,67,2],[6,69,2]],
  [[0,71,2],[2,74,2],[4,72,2],[6,71,1],[7,67,1]],
  [[0,64,2],[2,62,2],[4,60,4]]
 ];
 // Alternate phrases stay over the same eight-bar harmonic form, so swapping instruments is seamless.
 const variations=[
  {},
  {0:[[0,64,1],[1,67,1],[2,69,2],[4,72,2],[6,67,2]],1:[[0,71,2],[2,67,1],[3,62,1],[4,67,3]],4:[[0,72,2],[2,74,1],[3,76,1],[4,72,2],[6,67,2]],6:[[0,74,2],[2,71,2],[4,69,2],[6,67,2]]},
  {0:[[0,67,3],[3,64,1],[4,62,2],[6,64,2]],1:[[0,67,2],[2,71,2],[4,69,3],[7,67,1]],4:[[0,64,2],[2,67,2],[4,72,3],[7,67,1]],6:[[0,67,2],[2,69,1],[3,71,1],[4,74,2],[6,71,2]]},
  {0:[[0,60,2],[2,64,1],[3,67,1],[4,72,3],[7,67,1]],1:[[0,67,3],[3,71,1],[4,74,2],[6,71,2]],4:[[0,76,2],[2,72,2],[4,74,1],[5,72,1],[6,67,2]],6:[[0,71,3],[3,74,1],[4,72,2],[6,67,2]]}
 ];
 const style=order=>order.reduce((sum,id)=>sum+Math.max(0,instruments.findIndex(v=>v.id===id)),0)%variations.length;
 const roomierAnswer=[[0,69,2],[2,67,1],[3,65,1],[4,64,3]];
 // C  G/B  Am  Fmaj7  C/E  Dm7  G7sus/G  C
 const chords=[[48,55,64],[47,55,62],[45,52,60],[41,53,60],[40,55,60],[50,57,65],[43,55,62],[48,55,64]];
 function pos(step){const n=((step%songSteps)+songSteps)%songSteps;return [Math.floor(n/8),n%8]}
 function cuePitch(step){return chords[pos(step)[0]][2]}
 function finale(order,step,cycle,seed){return combo(order)&&pos(step)[0]>=6&&(cycle+seed)%2===0}
 function notes(order,step,cycle=Math.floor(step/songSteps),seed=0){
  if(!order.length)return [];
  const [bar,beat]=pos(step), leader=bar%2===0||order.length===1?0:1, lead=order[leader];
  const lines=bar===3&&(cycle+seed)%2===1?roomierAnswer:(variations[style(order)][bar]||tune[bar]);
  const n=lines.find(x=>x[0]===beat), chord=chords[bar], result=[];
  if(n)result.push({instrument:lead,note:n[1],hold:n[2],strength:beat===0?1:.86,role:'lead'});
  if(order[1]&&(beat===0||beat===4)){
   const reply=order[1-leader];
   result.push({instrument:reply,note:chord[beat===0?1:2]-12,hold:beat===0?2:1.25,strength:.27,role:'support'});
  }
  if(order[2]&&(beat===0||(beat===4&&bar!==7)))
   result.push({instrument:order[2],note:chord[beat===0?0:1],hold:2.7,strength:.39,role:'bass'});
  if(order[3]&&bar!==7&&((beat===2||beat===6)||(bar>3&&beat===4&&(cycle+seed)%2===1)))
   result.push({instrument:order[3],note:chord[2],hold:.45,strength:.24,role:'pulse'});
  return result;
 }
 return {instruments,clean,combo,notes,cuePitch,songSteps,finale,style};
})();
