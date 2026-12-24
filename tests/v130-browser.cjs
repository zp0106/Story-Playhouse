const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
for(const [w,h] of [[1440,850],[844,390],[667,260]]){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<900,isMobile:w<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.TEST_URL);assert.equal(await p.locator('#version').innerText(),'V1.4.1');await p.evaluate(()=>go('bridge',true));
 const board=k=>p.locator('[data-board="'+k+'"]').click();
 await board(4);await board(8);await p.locator('#world-test').click({force:true});assert.match(await p.locator('#notice').innerText(),/先停/);await board(16);
 assert.equal(await p.locator('.bridge-sling').count(),1);assert.equal(await p.locator('.bridge-gap').count(),0);
 if(w===844)await p.screenshot({path:'/tmp/story130-bridge.png'});
 await p.locator('#world-test').click({force:true});await p.waitForFunction(()=>storyProgress.get().stage==='puzzle',{},{timeout:5000});assert.equal(await p.evaluate(()=>storyProgress.get().bridge),28);
 await p.reload();assert.equal(await p.evaluate(()=>storyProgress.get().bridge),28);
 await p.evaluate(()=>go('garden',true));
 const plot=i=>p.locator('[data-world-action="gardenPlot'+i+'"] > rect').click({force:true});
 const seed=async(id,i)=>{await p.locator('[data-garden-seed="'+id+'"]').click();await plot(i)};
 await seed('daisy',0);await seed('tulip',1);await seed('blue',2);
 for(let s=2;s<=5;s++){await p.locator('#gardenTogether').click();assert.deepEqual(await p.evaluate(()=>gardenState.get().plots.map(p=>p.stage)),[s,s,s]);}
 assert.equal(await p.locator('#gardenTogether').isDisabled(),true);assert.equal(await p.evaluate(()=>gardenState.get().discovered.length),3);
 if(w===844)await p.screenshot({path:'/tmp/story130-garden.png'});
 const tool=id=>p.locator('[data-garden-tool="'+id+'"]').click();await tool('clear');await plot(2);await tool('bee');await plot(0);await plot(1);await plot(2);for(let i=0;i<4;i++)await p.locator('#gardenTogether').click();
 await tool('clear');await plot(2);await tool('clear');await plot(1);await p.locator('#gardenPrev').click();await seed('blue',1);for(let i=0;i<4;i++)await p.locator('#gardenTogether').click();await tool('bee');await plot(0);await plot(1);await plot(2);for(let i=0;i<4;i++)await p.locator('#gardenTogether').click();
 await p.waitForFunction(()=>document.querySelector('#stage').className==='view-mechanism',{},{timeout:5000});assert.equal(await p.evaluate(()=>gardenState.get().complete),true);
 const at=async(x,y)=>p.evaluate(([x,y])=>{const m=document.querySelector('#mechanism-board').getScreenCTM();return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]},[x,y]);const touch=async(x,y)=>{const a=await at(x,y);if(w<900)await p.touchscreen.tap(...a);else await p.mouse.click(...a)};
 await p.locator('#mechHint').click();assert.equal(await p.locator('[data-mechanism-ghost="spring"]').count(),1);await touch(250,125);assert.equal(await p.locator('#mechanism-parts [data-mechanism-part]').count(),1);
 if(w===844)await p.screenshot({path:'/tmp/story130-mechanism.png'});
 await p.locator('#mechRun').click();await p.waitForFunction(()=>storyProgress.get().stage==='chapterComplete',{},{timeout:10000});assert.equal(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('mechanic-outfit')),true);
 await p.locator('#mechFree').click();if(w===1440){await p.locator('#mechanism-board').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');assert.equal(await p.locator('#mechanism-parts [data-mechanism-part]').count(),1)}
 if(w===1440){const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));await p.locator('#settings').click();for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();await p.locator('[data-gm-module="2"]').click();await p.locator('#gmOpenSandbox').click();await p.waitForURL(/gmtest=1/);await p.locator('#settings').click();for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();await p.locator('[data-gm-module="2"]').click();for(const id of ['bridge:28','physics:spring','physics:bumper','physics:combo','physics:angled']){await p.locator('[data-gm-action="'+id+'"]').click();assert.match(await p.locator('#gmTestResult').innerText(),/可通关|敲铃成功/)}await p.locator('[data-gm-action="music:bell,cup"]').click();assert.match(await p.locator('#gmTestResult').innerText(),/2 个声部/);await p.locator('[data-gm-action="music:stop"]').click();await p.locator('[data-gm-action="garden:batch"]').click();assert.match(await p.locator('#gmTestResult').innerText(),/本次照顾/);assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),before)}
 assert.equal(await p.locator('.panel').evaluate(e=>e.scrollWidth-e.clientWidth),0);assert.deepEqual(errors,[]);console.log('PASS',w,h,'third bridge stored, three plants batch-care, two hybrids, spring wins, keyboard free mode');await p.close()
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
