'use strict';
const playFeedback=(()=>{
 const patterns={board:[[72,0,.10,.065]],retry:[[62,0,.15,.035],[65,.13,.17,.035]],solved:[[60,0,.22,.11],[64,.13,.24,.09],[67,.26,.35,.085],[72,.42,.45,.09]],match:[[67,0,.14,.06],[72,.12,.25,.07]],reward:[[60,0,.18,.09],[64,.12,.18,.08],[67,.24,.22,.08],[72,.36,.5,.1]]};
 function play(context,type,level=1){if(!context||!patterns[type])return;for(const [n,start,duration,amp] of patterns[type]){const osc=context.createOscillator(),g=context.createGain(),t=context.currentTime+.02+start;osc.type='sine';osc.frequency.value=440*Math.pow(2,(n-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*level),t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(g);g.connect(context.destination);osc.start(t);osc.stop(t+duration+.01);osc.onended=()=>{osc.disconnect();g.disconnect()}}}
 return {play};
})();
