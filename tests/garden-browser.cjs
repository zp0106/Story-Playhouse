const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 for(const [w,h] of [[1440,850],[844,390],[667,260]]){
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<900,isMobile:w<900});const errors=[];p.on('pageerror',error=>errors.push(error.message));
  await p.addInitScript(()=>{if(!localStorage.getItem('playhouse-progress-v040'))localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'end',bridge:1,matches:{rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'}}))});
  await p.goto(process.env.TEST_URL||'http://127.0.0.1:8319');assert.equal(await p.locator('#version').innerText(),'V1.5.0');await p.locator('[data-world-action="begin"] > rect').click({force:true});
  assert.match(await p.locator('#title').innerText(),/一起种魔法花/);
  const plot=i=>p.locator('[data-world-action="gardenPlot'+i+'"] > rect').click({force:true});
  const tool=id=>p.locator('[data-garden-tool="'+id+'"]').click();
  const grow=async(i,id)=>{await p.locator('[data-garden-seed="'+id+'"]').click();await plot(i);for(const t of ['water','fertilizer','water','water']){await tool(t);await plot(i)};assert.equal(await p.locator('[data-world-action="gardenPlot'+i+'"] [data-stage="5"]').count(),1)};
  await grow(0,'daisy');await grow(1,'tulip');await tool('bee');await plot(0);await plot(1);await grow(2,'mix-daisy-tulip');assert.equal(await p.evaluate(()=>gardenState.get().complete),false);await tool('clear');await plot(2);await tool('clear');await plot(1);await p.locator('#gardenPrev').click();await grow(1,'blue');await tool('bee');await plot(0);await plot(1);await grow(2,'mix-daisy-blue');
  await p.waitForFunction(()=>document.querySelector('#stage').className==='view-mechanism',{},{timeout:4500});
  const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
  assert.ok(JSON.parse(before['playhouse-garden-v100']).complete);assert.ok(JSON.parse(before['playhouse-princess-v2']).unlocked.includes('flower-dress'));
  assert.ok(await p.locator('#art').evaluate(el=>{const m=el.querySelector('svg').getScreenCTM(),r=el.getBoundingClientRect();return m.e>=r.left-1&&m.e+m.a*700<=r.right+1&&m.f>=r.top-1&&m.f+m.d*520<=r.bottom+1}));
  assert.equal(await p.locator('.panel').evaluate(e=>e.scrollWidth-e.clientWidth),0);
  if(w===1440)await p.screenshot({path:'/tmp/garden-real-desktop.png'});if(w===844)await p.screenshot({path:'/tmp/garden-real-mobile.png'});
  await p.locator('#settings').click();assert.equal(await p.locator('#gmDialog').evaluate(e=>e.open),false);
  for(let i=0;i<7;i++)await p.locator('#gmUnlock').click();
  assert.equal(await p.locator('#gmDialog').evaluate(e=>e.open),true);assert.equal(await p.locator('.gm-grid article').count(),21);
  await p.locator('[data-gm-stage="2"]').click();assert.equal(await p.locator('.gm-preview [data-stage="2"]').count(),21);
  await p.locator('[data-gm-stage="5"]').click();await p.locator('[data-gm-module="1"]').click();await p.locator('[data-gm-slot="dress"]').selectOption('flower-queen');await p.locator('[data-gm-slot="headwear"]').selectOption('garden-hat');await p.locator('[data-gm-slot="shoes"]').selectOption('mint-shoes');assert.equal(await p.locator('.gm-mix-doll [data-style="flower-queen"]').count(),1);assert.equal(await p.locator('.gm-mix-doll [data-style="garden-hat"]').count(),1);if(w===1440)await p.screenshot({path:'/tmp/garden101-real-gm.png'});
  await p.locator('#gmClose').click();await p.locator('#settingsClose').click();
  assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),before);
  await p.reload();await p.locator('[data-world-action="begin"] > rect').click({force:true});assert.match(await p.locator('#title').innerText(),/一起造机关/);await p.locator('#openLevelMap').click();await p.locator('#replayGarden').click();assert.match(await p.locator('#title').innerText(),/一起种魔法花/);assert.equal(await p.locator('#art .garden-plant[data-stage="5"]').count(),3);
  assert.deepEqual(errors,[]);await p.close();console.log('PASS',w,h,'actual garden, hybrid, wardrobe, GM, reload and horizontal layout');
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
