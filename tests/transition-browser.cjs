const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{for(const [width,height] of [[1440,850],[844,390]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,isMobile:width<900});
 await p.addInitScript(()=>{if(!localStorage.getItem('playhouse-progress-v040'))localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'puzzle',bridge:1,matches:{rabbit:'bell',tiger:'drum',monkey:'block'}}))});
 await p.goto(process.env.TEST_URL||'http://127.0.0.1:8325');await p.locator('[data-world-action="begin"] > rect').click({force:true});assert.match(await p.locator('#title').innerText(),/帮伙伴找乐器/);
 await p.locator('[data-character="dog"] .character-touch').click({force:true});await p.locator('[data-match="bottle"]').click();await p.locator('#confirmMatch').click();
 await p.waitForFunction(()=>document.querySelector('#stage').className==='view-garden',{},{timeout:4000});
 assert.equal(await p.evaluate(()=>storyProgress.get().stage),'garden');assert.ok(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('mint')));
 await p.locator('#openLevelMap').click();await p.locator('#freeMusic').click();assert.match(await p.locator('#title').innerText(),/你来指挥/);
 assert.equal(await p.evaluate(()=>storyProgress.get().stage),'garden');await p.close();console.log('PASS real final match automatically opens third level and free music stays separate',width,height)
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
