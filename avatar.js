'use strict';
// Reusable shape library. All components share the same anchors as the original paper doll.
const avatarDesign=(()=>{
 const slots=[
 {id:'body',label:'角色',ids:['girl','boy']},
 {id:'face',label:'脸型',ids:['face-round','face-oval','face-soft']},
 {id:'eyes',label:'眼睛',ids:['eyes-round','eyes-smile','eyes-bright']},
 {id:'mouth',label:'嘴巴',ids:['mouth-smile','mouth-open','mouth-soft']},
 {id:'skin',label:'肤色',ids:['skin-light','skin-peach','skin-tan','skin-deep']}
 ];
 const items={
 girl:{slot:'body',name:'小女孩'},boy:{slot:'body',name:'小男孩'},
 'face-round':{slot:'face',name:'圆圆脸'},'face-oval':{slot:'face',name:'鹅蛋脸'},'face-soft':{slot:'face',name:'软方脸'},
 'eyes-round':{slot:'eyes',name:'圆眼睛'},'eyes-smile':{slot:'eyes',name:'笑眼'},'eyes-bright':{slot:'eyes',name:'亮晶晶'},
 'mouth-smile':{slot:'mouth',name:'微笑'},'mouth-open':{slot:'mouth',name:'开心笑'},'mouth-soft':{slot:'mouth',name:'甜甜笑'},
 'skin-light':{slot:'skin',name:'浅肤色',color:'#ffe2c0',blush:'#e99f99'},'skin-peach':{slot:'skin',name:'暖肤色',color:'#efc297',blush:'#d98e85'},'skin-tan':{slot:'skin',name:'金棕肤色',color:'#c99165',blush:'#b77268'},'skin-deep':{slot:'skin',name:'深棕肤色',color:'#8c5b43',blush:'#b77c70'},
 'pigtail':{slot:'hair',name:'双马尾'},'braid':{slot:'hair',name:'麻花辫'},'bun':{slot:'hair',name:'丸子头'},'crop':{slot:'hair',name:'清爽短发'},'curly':{slot:'hair',name:'蓬松卷发'},'sidepart':{slot:'hair',name:'利落侧分'},
 'trail-shirt':{slot:'dress',name:'晴日衬衫短裤'},'adventure-vest':{slot:'dress',name:'小冒险家'},'comfy-set':{slot:'dress',name:'云朵运动服'},'sneaker':{slot:'shoes',name:'奶油运动鞋'}
 };
 const P=(d,f,s='#9a7465',w=2.2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const E=(x,y,rx,ry,f,s='none',w=2.2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const skin=e=>items[e.skin]||items['skin-light'];
 function face(e){const sk=skin(e),s=sk.color,shape=e.face||'face-round',edge=e.body==='boy'&&shape==='face-round'?'M-28-43Q-28-69 0-70Q28-69 28-43Q27-23 14-14Q0-8-14-14Q-27-23-28-43Z':shape==='face-oval'?'M-25-42Q-26-70 0-72Q26-70 25-42Q23-16 0-10Q-23-16-25-42Z':shape==='face-soft'?'M-27-44Q-26-68 0-69Q26-68 27-44L25-26Q23-12 0-11Q-23-12-25-26Z':null;
 let f='<g data-layer="skin-base"><g data-layer="face">'+(edge?P(edge,s):E(0,-40,28,30,s,'#9a7465'))+E(-28,-39,5,8,s,'#9a7465')+E(28,-39,5,8,s,'#9a7465')+'</g></g>';
 let eyes=e.eyes==='eyes-smile'?P('M-16-40q6-8 12 0m8 0q6-8 12 0','none','#59494b',2.7):e.eyes==='eyes-bright'?E(-10,-40,4.6,6.2,'#574b51')+E(10,-40,4.6,6.2,'#574b51')+E(-11,-42,1.7,1.7,'#fffaf2')+E(9,-42,1.7,1.7,'#fffaf2')+E(-8,-37,1,1,'#fffaf2')+E(12,-37,1,1,'#fffaf2'):E(-10,-40,4.1,5.9,'#574b51')+E(10,-40,4.1,5.9,'#574b51')+E(-11.2,-42,1.4,1.4,'#fffaf2')+E(8.8,-42,1.4,1.4,'#fffaf2');
 f+='<g data-layer="eyes" class="cute-eye">'+eyes+'</g>'+E(-15,-31,4.1,4.1,sk.blush)+E(15,-31,4.1,4.1,sk.blush);
 let m=e.mouth==='mouth-open'?P('M-7-30Q0-27 7-30Q6-20 0-21Q-6-20-7-30Z','#87514c','#6f4845',1.5)+P('M-5-29Q0-27 5-29L4-27Q0-24-4-27Z','#fff0d3','none')+P('M-3-23q3-2 6 0','none','#e6aaa4',2):e.mouth==='mouth-soft'?P('M-5-29Q0-25 5-29','none','#a26766',2.1):P('M-5-29q5 6 10 0','none','#a26766',2);
 return f+'<g data-layer="mouth">'+m+'</g>';
 }
 const back={
 pigtail:P('M-25-50Q-45-77-26-79Q-13-79-9-65M25-50Q45-77 26-79Q13-79 9-65','#a2715b')+P('M-22-57Q-43-57-39-15Q-50 3-34 6Q-18-4-22-57M22-57Q43-57 39-15Q50 3 34 6Q18-4 22-57','#a2715b'),
 braid:P('M-30-38Q-38-76-9-82Q26-87 32-55L31-15Q23-3 12-13H-12Q-27-4-31-16Z','#a2715b')+P('M21-30Q37-33 35-14Q44-4 34 5Q42 16 32 21Q37 31 27 36Q15 30 21 20Q13 13 22 4Q13-7 23-12Z','#ae785e')+P('M22 25q8 5 14 0','none','#edc787',3),
 bun:E(0,-81,21,16,'#a2715b','#9a7465')+P('M-28-35Q-38-72-9-80Q23-88 32-55L26-23Q15-13 10-24H-10Q-22-16-28-35Z','#a2715b'),
 crop:P('M-27-34Q-35-66-20-76Q0-92 25-74Q35-65 30-35L26-31Q20-46 0-46Q-20-46-25-31Z','#9b6b55'),
 curly:P('M-30-31Q-43-46-33-60Q-39-77-22-78Q-18-92 0-84Q15-92 22-78Q40-79 35-59Q43-44 28-31Z','#966b54'),
 sidepart:P('M-28-36Q-32-67-20-76Q12-89 29-62L29-34Q18-47 1-50Q-19-44-24-34Z','#8f634f')
 };
 const front={
 pigtail:P('M-28-38Q-35-74-9-79Q19-88 30-57L28-35Q19-48 10-56Q-6-43-27-45Z','#a2715b')+E(-31,-56,4,5,'#e7a5ad','#ad7d81')+E(31,-56,4,5,'#e7a5ad','#ad7d81'),
 braid:P('M-29-39Q-38-72-11-78Q19-87 31-56L29-35Q21-46 10-56Q-6-43-27-45Z','#a2715b')+P('M-22-67Q-5-75 8-71','none','#c08b72',3),
 bun:P('M-29-39Q-38-72-11-78Q19-87 31-56L29-35Q21-46 10-56Q-6-43-27-45Z','#a2715b')+P('M-13-86Q0-94 12-86','none','#c08b72',2.3),
 crop:P('M-29-41Q-35-66-18-76Q0-88 19-77L27-70 33-59 27-40 17-52 12-63 3-52-4-61-12-50-20-55-27-42Z','#9b6b55')+P('M-19-70q14-8 29-3','none','#c08b72',2.6),
 curly:P('M-29-40Q-43-51-29-59Q-41-72-25-76Q-28-88-11-82Q-4-92 8-81Q24-89 28-73Q42-68 30-58Q39-45 28-41Q21-53 14-57Q4-46-4-57Q-18-47-23-56L-29-40Z','#966b54')+P('M-20-69q4-8 11-4m17-4q8-5 13 3','none','#b88b6a',2),
 sidepart:P('M-29-40Q-38-69-14-79Q20-88 30-61L28-38Q18-49 15-63Q-5-50-26-47Z','#8f634f')+P('M-20-68Q0-78 12-67','none','#b68c70',2.5)
 };
 const outfits={
 'trail-shirt':P('M-16-15Q-27-17-32-6L-25 5-16 3H16L25 5 32-6Q27-17 16-15Z','#eee1b8')+P('M-16-15Q0-8 16-15L17 13H-17Z','#f4e6c0')+P('M-16-15L-7-5 0-9 7-5 16-15','none','#b0a184',2)+P('M-17 11H17L24 33Q15 39 5 35L0 21-5 35Q-15 39-24 33Z','#7fa4ba','#6b899b')+P('M-9-1h8v7h-8Z','#e3ca98','#b6a079',1.4)+P('M0-9V9','none','#b7a381',1.4)+E(0,-2,1.5,1.5,'#9b8968')+E(0,5,1.5,1.5,'#9b8968'),
 'adventure-vest':P('M-16-14Q-24-18-31-6L-25 4-16 3H16L25 4 31-6Q24-18 16-14Z','#d4b37e')+P('M-16-14L-8-3 0-8 8-3 16-14L19 13H-19Z','#90ae89','#748b70')+P('M0-8V15M-14 2h10v7h-10ZM4 2h10v7H4Z','none','#6d8b70',1.5)+P('M-19 11H19L22 39Q12 43 5 39L0 23-5 39Q-12 43-22 39Z','#bba17b','#967f61')+P('M-21 12H21V16H-21Z','#926f56')+P('M-4 11H4V18H-4Z','#f4d18d','#a68c63',1.5)+P('M-19 29l8 2m30-2-8 2','none','#a68c63',1.8),
 'comfy-set':P('M-16-13Q-30-20-34-7L-28 5-17 3 17 3 28 5 34-7Q30-20 16-13Z','#b8c9de','#839db2')+P('M-15-14Q0-24 15-14L19 14H-19Z','#95abc9','#788eae')+P('M-13-14Q0-2 13-14L8-17Q0-9-8-17Z','#d2dfdf','#839db2',1.5)+P('M-9-1Q-7-8 0-4Q6-9 9-1Q11 6 0 6Q-11 6-9-1Z','#f9e7be','#a9b7b8',1.4)+P('M-18 12H18L25 34Q15 41 5 36L0 22-5 36Q-15 41-25 34Z','#8ca99e','#718f85')+P('M-20 21l-2 10m42-10 2 10','none','#d3e1ce',4)
 };
 const sneaker=P('M-17 43Q-10 42-5 47L-2 53Q-10 57-26 55Q-29 50-17 43ZM10 43Q17 42 22 47L26 53Q19 57 5 55Q2 50 10 43Z','#f1dfba','#9b8d74')+P('M-25 53H-3M6 53H25M-15 46l7 4m20-4 7 4','none','#7e9d91',2.3);
 return {slots,items,skin,face,back,front,outfits,sneaker};
})();
