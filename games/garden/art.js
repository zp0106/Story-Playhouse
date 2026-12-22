'use strict';
// Composable SVG flower art. GM and real garden share this renderer.
const gardenArt=(()=>{
 const P=(d,fill,stroke='#9e8c77',w=1.8)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const E=(x,y,rx,ry,c,st='none',w=1.8)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+st+'" stroke-width="'+w+'"/>';
 const petal=['M0 5Q-18-1-13-21Q0-41 13-21Q18-1 0 5Z','M0 5Q-17-7-13-29L0-18 13-29Q17-7 0 5Z','M0 5Q-21-5-15-23Q-6-36 9-25Q23-13 0 5Z','M0 6Q-25-7-11-30Q0-19 11-30Q25-7 0 6Z','M0 2Q-12-10 0-32Q12-10 0 2Z','M0 7Q-23-9-14-23Q-4-34 0-22Q5-34 15-23Q23-9 0 7Z'];
 const leaves=[
 ['M0 25Q-33 21-32 2Q-9 4 0 25Z','M0 12Q20-9 30-11Q38 9 0 18Z'],
 ['M0 30Q-32 16-19-16Q-8 10 0 30Z','M0 23Q34 7 20-19Q8 1 0 23Z'],
 ['M0 30Q-29 32-29 14Q-9 7 0 30Z','M0 18Q18-12 30 1Q40 22 0 18Z']];
 function flower(f){
  const hybrid=!!f.parents;let s='';
  if(!hybrid&&f.shape===1){s=P('M-24-20Q-28 7 0 11Q28 7 24-20L10-11L0-28L-10-11Z',f.color,'#af7c83',2.2)+P('M0-28Q-16-5 0 11Q17-5 0-28Z',f.shade,'#b7838a',1.5)}
  else if(hybrid){
   const draw=(shape,color,count,offset=0,scale=1)=>Array.from({length:count},(_,k)=>'<g transform="rotate('+(k*360/count+offset)+') scale('+scale+')">'+P(petal[shape],color,'#9a8b85',1.7)+'</g>').join('');
   if(f.layout===1){s+=draw(f.second,f.shade,7,12,1.08)+draw(f.shape,f.color,5,0,.65)}
   else if(f.layout===2){s+=draw(f.second,f.shade,6,0,1.16)+draw(f.shape,f.color,6,30,.74)}
   else if(f.layout===3){s+=draw(f.shape,f.color,4,45,1.1)+draw(f.second,f.shade,4,0,.8)}
   else if(f.layout===4){s+=draw(f.second,f.shade,5,0,.98)+P('M-22-12Q-23 14 0 20Q23 14 22-12L8-5L0-14L-8-5Z',f.color,'#9a8b85',1.8)+P('M0-14Q-11 4 0 20Q11 4 0-14Z',f.shade,'#a58c86',1.3)}
   else{s+=draw(f.shape,f.color,4,0)+draw(f.second,f.shade,4,45)}
   s+=E(0,0,8,8,f.center,'#b29b6e',1.6)+E(-2,-3,3,2,'#fff6d9');
  }
  else {let n=[5,6,6,5,6,5][f.shape];for(let k=0;k<n;k++){const blend=hybrid&&k%2===1,shape=blend?f.second:f.shape,fill=blend?f.shade:f.color;s+='<g transform="rotate('+k*360/n+')">'+P(petal[shape],fill,'#9a8b85',1.6)+'</g>'}s+=E(0,0,10,10,f.center,'#b29b6e',1.6);if(hybrid)s+=E(-2,-3,3,2,'#fff6d9')}
  return s;
 }
 // local origin is soil level. Different phase silhouettes, no separate raster files.
 function plant(id,stage=5){const f=gardenCatalog.byId(id);if(!f||!stage)return '';let s='<g data-flower="'+id+'" data-stage="'+stage+'" class="garden-plant">';
  if(stage===1)s+=E(0,-4,9,5,'#a07a59','#765d48',1.7)+P('M-3-6Q0-12 6-10','none','#e0bb83',1.5);
  else if(stage===2)s+=P('M0 0Q-4-15 0-24','none','#668e64',3.5)+P('M0-16Q-24-24-18-34Q-4-36 0-16Z','#a8c28c','#658968')+P('M0-21Q11-42 21-33Q20-21 0-21Z','#91ad7e','#658968');
  else {const stem=stage===3?43:66;s+=P('M0 0Q-4-'+Math.round(stem*.6)+' 0-'+stem,'none','#648c6d',4);s+='<g transform="translate(0 -38) scale(.88)">'+P(leaves[f.leaf][0],'#89a979','#64856b')+P(leaves[f.leaf][1],'#a6be86','#64856b')+'</g>';
   if(stage===4)s+='<g transform="translate(0 -64)">'+P('M0 11Q-24 1-15-13Q-10-23 0-26Q10-23 15-13Q24 1 0 11Z',f.color,'#9a8b85',2)+P('M-13 2L0 12 13 2Q7 13 0 15Q-6 12-13 2Z','#82a17c','#64856b')+'</g>';
   if(stage===5)s+='<g class="garden-flower-head" transform="translate(0 -67)">'+flower(f)+'</g>';
  }
  return s+'</g>';
 }
 function icon(id,stage=5){return '<svg viewBox="-45 -104 90 112" aria-hidden="true">'+plant(id,stage)+'</svg>'}
 function pig(x,y,scale=1){return '<g class="world-character garden-pig" data-character="pig" role="button" tabindex="0" aria-label="小猪，点我聊天" transform="translate('+x+' '+y+') scale('+scale+')"><ellipse cy="78" rx="57" ry="9" fill="#668569" opacity=".28"/><g stroke="#9b716a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M-28 42Q-34 56-31 71L-46 76Q-51 88-23 86Q-11 85-10 67L-7 44Z M13 43Q11 62 18 76Q11 87 37 87Q51 84 43 73L36 47Z" fill="#e6a0a0"/><path d="M-46 76Q-48 87-23 85L-14 77L-21 70 M18 76Q10 87 37 87L43 76L35 69" fill="#bf837c"/><path d="M37 27Q73 27 63 5Q55-5 49 5Q46 14 57 16" fill="none" stroke-width="5"/><ellipse cy="24" rx="46" ry="49" fill="#efb7ac"/><g class="pig-wave"><path d="M-31 6Q-55 9-62-10Q-70-18-75-10Q-82 3-66 18Q-48 35-36 27" fill="#f6c6b7"/></g><path d="M37 9Q54 13 55 35Q58 48 44 50Q35 44 35 31" fill="#f6c6b7"/><path d="M-36 21L-26-3L-15-1L-19 22H19L16-2L26-3L36 21L39 48Q34 66 0 66Q-34 66-39 48Z" fill="#89a98e" stroke="#648573"/><rect x="-14" y="33" width="28" height="18" rx="5" fill="#a6c0a1" stroke="#648573" stroke-width="2"/><circle cx="-22" cy="20" r="3.5" fill="#f1d48d" stroke="none"/><circle cx="22" cy="20" r="3.5" fill="#f1d48d" stroke="none"/><path d="M-42-41Q-65-60-51-74Q-36-78-20-53 M27-53Q43-78 54-70Q68-55 47-35" fill="#f4bdaf"/><path d="M-39-53Q-53-65-48-67Q-37-66-29-52 M36-52Q47-68 53-63Q53-55 44-45" fill="#df9a9b" stroke="none"/><path d="M-49-34Q-52-66-15-69Q18-77 43-57Q61-41 51-16Q50 6 25 14Q-5 23-34 11Q-55 1-49-34Z" fill="#f7c7b8"/><path d="M-25-38q7-6 14-2 M17-40q7-4 13 2" fill="none" stroke="#a37c74" stroke-width="2"/><g class="cute-eye" fill="#5a4a4c" stroke="none"><ellipse cx="-17" cy="-26" rx="5.2" ry="7.3"/><ellipse cx="23" cy="-26" rx="5.2" ry="7.3"/><circle cx="-18.5" cy="-29" r="1.8" fill="#fff8e7"/><circle cx="21.5" cy="-29" r="1.8" fill="#fff8e7"/></g><ellipse cx="-36" cy="-11" rx="9" ry="5" fill="#e89b99" stroke="none"/><ellipse cx="40" cy="-10" rx="8" ry="5" fill="#e89b99" stroke="none"/><ellipse cx="3" cy="-6" rx="24" ry="15" fill="#efa9a8" stroke="#b77b79" stroke-width="2.4"/><g fill="#b8797b" stroke="none"><ellipse cx="-5" cy="-6" rx="3.5" ry="4.5"/><ellipse cx="11" cy="-6" rx="3.5" ry="4.5"/></g><path d="M-7 13Q4 22 16 12 M-1-65Q-5-76 4-78Q12-78 13-69" fill="none" stroke="#a47270" stroke-width="2.5"/></g></g>'}
 const tools={
 water:'<path d="M-27-9q-23-17-23 6 0 14 20 14M25 2l21-22 12 4-26 33" fill="none" stroke="#648f95" stroke-width="7" stroke-linecap="round"/><path d="M-33-21Q0-31 30-20L35 16Q0 37-36 16Z" fill="#8eb9bd" stroke="#688f91" stroke-width="3"/><ellipse cy="-21" rx="30" ry="8" fill="#a7c7c5" stroke="#688f91" stroke-width="3"/>',
 fertilizer:'<path d="M-22-29H22L32 24Q0 38-32 24Z" fill="#e9ca92" stroke="#a68b64" stroke-width="3"/><path d="M0 20V-12M0 8Q-25 0-19-11Q-6-12 0 8M0 1Q23-18 23-3Q19 10 0 9" fill="#8dac79" stroke="#6e8d68" stroke-width="2"/>',
 bee:'<g stroke="#a18b64" stroke-width="2"><ellipse cx="-10" cy="-15" rx="11" ry="19" fill="#fff1d0" transform="rotate(-27 -10 -15)"/><ellipse cx="12" cy="-15" rx="11" ry="19" fill="#fff1d0" transform="rotate(27 12 -15)"/><ellipse rx="29" ry="17" fill="#eac776"/><path d="M-12-15Q-21 0-10 15M5-16Q-3 0 7 16" stroke="#8b7351" stroke-width="7" fill="none"/><circle cx="18" cy="-4" r="3" fill="#5a514d"/><path d="M17 7q4 3 7-1" fill="none"/></g>',
 clear:'<path d="M-23-9H23L19 28H-19Z" fill="#d5ac80" stroke="#92765e" stroke-width="3"/><path d="M-28-13H28M-12-21H12" stroke="#92765e" stroke-width="5" stroke-linecap="round"/><path d="M-8-2v20M8-2v20" stroke="#ae8a65" stroke-width="2"/>'
 };
 const tool=id=>'<svg viewBox="-62 -42 124 82" aria-hidden="true">'+(tools[id]||'')+'</svg>';
 return {plant,icon,pig,tool,flower};
})();
