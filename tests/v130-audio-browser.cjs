const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});try{const page=await browser.newPage();const source=fs.readFileSync('games/rain-score.js','utf8'),music=fs.readFileSync('games/rain-music.js','utf8');const result=await page.evaluate(async({source,music})=>{
const score=new Function(source+'\nreturn rainScore')(),out=[];
for(const order of [['bell','cup'],['bottle','wood','drum'],['chimes','block','tin','cup'],['wood','bell','bottle']]){
 let now=0,pump;const context=new OfflineAudioContext(1,48000*20,48000);const proxy=new Proxy(context,{get(t,k){if(k==='currentTime')return now;if(k==='state')return 'running';const v=t[k];return typeof v==='function'?v.bind(t):v}});
 const player=new Function('rainScore','setInterval','clearInterval','setTimeout','clearTimeout',music+'\nreturn rainMusic')(score,fn=>{pump=fn;return 1},()=>{},()=>1,()=>{});
 player.play(proxy,()=>order,{once:true});for(now=.025;now<18.6;now+=.025)pump();
 const audio=await context.startRendering(),a=audio.getChannelData(0);let peak=0,sum=0;for(const n of a){peak=Math.max(peak,Math.abs(n));sum+=n*n}out.push({order:order.join(','),style:score.style(order),peak,rms:Math.sqrt(sum/a.length)});
}
return out},{source,music});for(const s of result){assert.ok(s.peak<1&&s.rms>.015,JSON.stringify(s));console.log('PASS rendered',s.order,'style',s.style,'peak',s.peak.toFixed(3),'RMS',s.rms.toFixed(3))}assert.ok(new Set(result.map(s=>s.style)).size>=3)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
