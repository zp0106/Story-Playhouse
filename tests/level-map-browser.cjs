const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
for(const [w,h,stage] of [[1280,850,'intro'],[844,390,'chapterComplete'],[667,260,'marbleComplete']]){
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(stage=>localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage})),stage);
 await p.goto(process.env.TEST_URL);assert.equal(await p.locator('#version').innerText(),'V1.5.0');
 for(const id of ['openCollection','openLevelMap','settings']){const r=await p.locator('#'+id).boundingBox();assert(r&&r.x>=0&&r.x+r.width<=w+1,id+' in view')}
 await p.click('#settings');assert.equal(await p.locator('#settingsDialog #replayBridge').count(),0);await p.click('#settingsClose');
 await p.click('#openLevelMap');assert.equal(await p.locator('#levelMapDialog').evaluate(e=>e.open),true);assert.equal(await p.locator('[data-level-card]').count(),6);
 assert.equal(await p.locator('#replayPuzzle').isDisabled(),stage==='intro');assert.equal(await p.locator('#replayMarble').isDisabled(),stage==='intro');assert.equal(await p.locator('#freeMarble').isDisabled(),stage!=='marbleComplete');
 await p.screenshot({path:'/tmp/story143-map-'+w+'.png'});
 if(stage==='marbleComplete'){const before=await p.evaluate(()=>JSON.stringify(storyProgress.get()));await p.click('#freeMarble');assert.match(await p.locator('#title').textContent(),/自由弹珠/);let first=await p.locator('.marble-steps i').evaluateAll(es=>es.map(e=>e.title));assert.equal(first.length,5);assert.equal(new Set(first).size,5);await p.click('#marbleStartOver');let second=await p.locator('.marble-steps i').evaluateAll(es=>es.map(e=>e.title));assert.notDeepEqual(second,first);assert.equal(await p.evaluate(()=>JSON.stringify(storyProgress.get())),before);await p.click('#openLevelMap');assert(await p.locator('#levelMapDialog').evaluate(e=>e.open));await p.click('#levelMapClose')}
 else await p.click('#levelMapClose');
 assert.deepEqual(errors,[]);console.log('PASS map layout, lock and replay at',w,h,stage);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
