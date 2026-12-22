'use strict';
const idleHints=(()=>{
 const cues={bridge:[
 {target:'board',asset:'character-idle-bridge-1-v070',text:'你看，河中间有个空缺。试试右边的木板。'},
 {target:'car',asset:'character-idle-bridge-2-v070',text:'搭好以后，点一下小车，让它试试吧。'}],
 puzzle:[
 {target:'animal',asset:'character-idle-puzzle-1-v070',text:'点一只还没有乐器的小动物，听听它的线索吧。'},
 {target:'instrument',asset:'character-idle-puzzle-2-v070',text:'听过线索后，试试右边的乐器。找到一样的声音，就点绿色的勾。'}]};
 function next(place,step){const c=cues[place];return c?c[Math.min(Math.max(step,0),c.length-1)]:null}
 return {next};
})();
