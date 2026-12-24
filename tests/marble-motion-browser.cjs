const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});try{
for(const angle of [90,-90,270]){
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 await p.addInitScript(a=>{localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'chapterComplete'}));Object.defineProperty(DeviceOrientationEvent,'requestPermission',{value:async()=> 'granted',configurable:true});Object.defineProperty(window,'orientation',{get:()=>a===270?-90:a,configurable:true});Object.defineProperty(screen.orientation,'angle',{get:()=>a,configurable:true})},angle);
 await p.goto(process.env.TEST_URL);await p.locator('[data-world-action="begin"] > rect').click({force:true});
 const prevented=await p.locator('#marbleRight').evaluate(b=>['contextmenu','selectstart','dragstart'].map(type=>!b.dispatchEvent(new Event(type,{bubbles:true,cancelable:true}))));
 assert.deepEqual(prevented,[true,true,true],'long press gestures must be suppressed');
 const x=()=>p.evaluate(()=>Number(document.querySelector('#marbleBallNode').getAttribute('transform').match(/translate\(([-\d.]+)/)[1]));
 let before=await x();const box=await p.locator('#marbleRight').boundingBox();const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await p.waitForTimeout(850);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert((await x())>before+10,'held button moves');await p.click('#marbleReset');
 await p.click('#marbleMotion');await p.evaluate(a=>{window.testSensor=d=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:a===90?d:-d,gamma:0}));testSensor(0)},angle);
 before=await x();await p.evaluate(()=>testSensor(22));await p.waitForTimeout(600);let right=await x();assert(right>before+10,'physical right-down tilt moves right '+angle);await p.evaluate(()=>testSensor(-22));await p.waitForTimeout(1200);assert((await x())<right,'left-down tilt moves left '+angle);
 await p.click('#marbleMotion');await p.evaluate(()=>go('home',true));assert.equal(await p.locator('#marbleBallNode').count(),0);console.log('PASS long-press prevention, motion mapping and exit',angle);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
