const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 for(const [width,height] of [[1440,850],[844,390],[667,260]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.TEST_URL||'http://127.0.0.1:8328');assert.equal(await p.locator('#version').innerText(),'V1.4.0');
 await p.locator('[data-world-action="begin"] > rect').click({force:true});
 assert.match(await p.locator('#title').innerText(),/桥不见了/);
 await p.locator('[data-world-action="enterDressing"]').click({force:true});assert.match(await p.locator('#title').innerText(),/我的换装小屋/);
 const part=async(slot,id)=>{await p.locator('[data-dressing-category="'+slot+'"]').click();await p.locator('[data-dressing-item="'+id+'"]').click()};
 await part('body','boy');await part('skin','skin-deep');await part('face','face-oval');await part('eyes','eyes-bright');await part('mouth','mouth-open');await part('hair','curl'+'y');await part('dress','adventure-vest');await part('shoes','sneaker');
 assert.equal(await p.evaluate(()=>princessWardrobe.get().equipped.body),'boy');assert.equal(await p.evaluate(()=>princessWardrobe.get().equipped.skin),'skin-deep');assert.equal(await p.locator('#art [data-character="hero"] [data-style="adventure-vest"]').count(),2);
 if(width===1440)await p.screenshot({path:'/tmp/room110-desktop.png'});if(width===844)await p.screenshot({path:'/tmp/room110-mobile.png'});
 await p.locator('#leaveDressing').click();assert.match(await p.locator('#title').innerText(),/桥不见了/);
 assert.equal(await p.locator('#art [data-character="hero"] [data-style="adventure-vest"]').count(),1);assert.equal(await p.evaluate(()=>storyProgress.get().stage),'intro');
 await p.locator('#settings').click();assert.equal(await p.locator('#wardrobe').count(),0);for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();
 await p.locator('[data-gm-module="1"]').click();assert.equal(await p.locator('.gm-grid article').count(),await p.evaluate(()=>princessWardrobe.slots.find(s=>s.id==='dress').ids.length));
 await p.locator('[data-gm-filter="shoes"]').click();assert.equal(await p.locator('.gm-grid article').count(),await p.evaluate(()=>princessWardrobe.slots.find(s=>s.id==='shoes').ids.length));
 await p.locator('[data-gm-slot="dress"]').selectOption('flower-queen');await p.locator('[data-gm-slot="skin"]').selectOption('skin-light');assert.equal(await p.locator('.gm-mix-doll [data-style="flower-queen"]').count(),1);assert.equal(await p.evaluate(()=>princessWardrobe.get().equipped.dress),'adventure-vest');
 if(width===1440)await p.screenshot({path:'/tmp/room110-gm-mix.png'});
 const normal=await p.evaluate(()=>Object.fromEntries(Object.entries(window.localStorage)));
 await p.locator('[data-gm-module="2"]').click();await p.locator('#gmOpenSandbox').click();await p.waitForURL(/gmtest=1/);await p.waitForFunction(()=>typeof gameStore!=='undefined'&&gameStore.sandbox);assert.equal(await p.evaluate(()=>princessWardrobe.get().equipped.body),'girl');
 await p.locator('#settings').click();for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();await p.locator('[data-gm-module="2"]').click();
 await p.locator('[data-gm-action="wardrobe"]').click();assert.ok(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('flower-queen')));
 await p.locator('[data-gm-action="flowers:21"]').click();assert.equal(await p.evaluate(()=>gardenState.get().discovered.length),21);
 if(width===1440)await p.screenshot({path:'/tmp/room110-gm-test.png'});
 await p.locator('[data-gm-action="jump:garden"]').click();assert.match(await p.locator('#title').innerText(),/一起种魔法花/);
 assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(window.localStorage))),normal);
 await p.locator('#gmSandboxExit').click();await p.waitForURL(u=>!u.searchParams.has('gmtest'));await p.waitForFunction(()=>typeof gameStore!=='undefined'&&!gameStore.sandbox);assert.equal(await p.evaluate(()=>princessWardrobe.get().equipped.body),'boy');assert.equal(await p.evaluate(()=>princessWardrobe.get().equipped.dress),'adventure-vest');
 assert.equal(await p.evaluate(()=>gardenState.get().discovered.length),0);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'first house, avatar, persisted outfit, all GM slots, isolated sandbox unlock/jump/exit');await p.close()
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
