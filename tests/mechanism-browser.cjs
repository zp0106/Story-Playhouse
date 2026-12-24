const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
for(const [width,height] of [[1440,850],[844,390],[667,260]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(!localStorage.getItem('playhouse-progress-v040')){localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'garden',bridge:1,matches:{rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'}}));localStorage.setItem('playhouse-garden-v100',JSON.stringify({complete:true,runHybrids:['mix-daisy-tulip','mix-daisy-blue'],discovered:['daisy','tulip','blue','mix-daisy-tulip','mix-daisy-blue']}));}});
 await p.goto(process.env.TEST_URL||'http://127.0.0.1:8329');assert.equal(await p.locator('#version').innerText(),'V1.4.3');
 await p.locator('[data-world-action="begin"] > rect').click({force:true});assert.match(await p.locator('#title').innerText(),/一起造机关/);
 const at=async(x,y)=>p.evaluate(([x,y])=>{const m=document.querySelector('#mechanism-board').getScreenCTM();return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]},[x,y]);
 const touch=async(x,y)=>{const a=await at(x,y);if(width<900)await p.touchscreen.tap(...a);else await p.mouse.click(...a)};
 if(width===1440){await touch(278,320);await p.locator('#mechRun').click();await p.waitForFunction(()=>document.querySelector('#mechRun')?.textContent==='▶',{},{timeout:11000});assert.equal(await p.evaluate(()=>storyProgress.get().stage),'mechanism');assert.equal(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('mechanic-outfit')),false);await p.locator('#mechReset').click()}
 await touch(278,158);assert.equal(await p.locator('#mechanism-parts [data-mechanism-part]').count(),1);
 if(width===1440||width===844)await p.screenshot({path:'/tmp/mech120-'+width+'.png'});
 await p.locator('#mechRun').click();await p.waitForFunction(()=>storyProgress.get().stage==='chapterComplete',{},{timeout:10000});assert.ok(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('mechanic-outfit')));
 if(width===1440)await p.screenshot({path:'/tmp/mech120-win.png'});
 await p.locator('#mechFree').click();assert.match(await p.locator('.mechanism-mode').innerText(),/自由机关/);
 for(const [kind,x,y] of [['spring',100,250],['block',200,300],['domino',320,260],['bell',490,320],['bumper',260,80]]){await p.locator('[data-mech-tool="'+kind+'"]').click();await touch(x,y)}
 assert.equal(await p.locator('#mechanism-parts [data-mechanism-part]').count(),5);
 await p.locator('#mechRotate').click();assert.match(await p.locator('#mechanism-parts .mechanism-selected').getAttribute('transform'),/rotate\(15\)/);
 await p.locator('#mechRemove').click();assert.equal(await p.locator('#mechanism-parts [data-mechanism-part]').count(),4);
 if(width===1440){const a=await at(100,250),b=await at(160,270);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:6});await p.mouse.up();assert.match(await p.locator('#mechanism-parts .mechanism-selected').getAttribute('transform'),/translate\(1[56]/)}
 await p.locator('#mechReset').click();assert.equal(await p.locator('#mechanism-parts [data-mechanism-part]').count(),0);
 assert.ok(await p.locator('.panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await p.locator('#settings').click();for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();await p.locator('[data-gm-module="3"]').click();assert.equal(await p.locator('.gm-grid article').count(),6);await p.locator('[data-gm-module="2"]').click();
 const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));await p.locator('#gmOpenSandbox').click();await p.waitForURL(/gmtest=1/);
 await p.locator('#settings').click();for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();await p.locator('[data-gm-module="2"]').click();await p.locator('[data-gm-action="physics:solution"]').click();assert.match(await p.locator('#gmTestResult').innerText(),/敲铃成功/);
 await p.locator('[data-gm-action="jump:mechanism"]').click();assert.match(await p.locator('#title').innerText(),/一起造机关/);assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),before);
 assert.deepEqual(errors,[]);console.log('PASS',width,height,'legacy migration, real ramp win, saved reward, free placement/rotate/remove/reset, GM physics isolation');await p.close()
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
