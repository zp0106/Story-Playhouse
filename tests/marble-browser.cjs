const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 for(const [w,h] of [[1280,850],[844,390],[667,260]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{if(!localStorage.getItem('playhouse-progress-v040'))localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'chapterComplete',bridge:1,matches:{rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'}}))});
  await p.goto(process.env.TEST_URL);assert.equal(await p.locator('#version').innerText(),'V1.4.0');
  await p.locator('[data-world-action="begin"] > rect').click({force:true});assert.match(await p.locator('#title').innerText(),/送弹珠/);
  assert.equal(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('marble-outfit')),false);
  assert.equal(await p.locator('.marble-scene [data-character="tiger"]').count(),1);assert.equal(await p.locator('.marble-scene [data-character="dog"]').count(),1);
  for(const id of ['marbleLeft','marbleRight','marbleMotion','marbleReset']){const r=await p.locator('#'+id).boundingBox();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w+2&&r.y+r.height<=h+2,id+' offscreen '+JSON.stringify(r))}
  await p.screenshot({path:'/tmp/story140-'+w+'.png'});
  if(w===1280){await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>document.querySelector('.marble-award'),{},{timeout:35000});await p.keyboard.up('ArrowRight')}
  else if(w===844){await p.locator('#marbleRouteB').click();await p.locator('#marbleRight').hover();await p.mouse.down();await p.waitForFunction(()=>document.querySelector('.marble-award'),{},{timeout:35000});await p.mouse.up()}
  else {await p.locator('#marbleRight').click();await p.close();console.log('PASS compact controls',w,h);continue}
  assert.equal(await p.evaluate(()=>storyProgress.get().stage),'marbleComplete');
  for(const id of ['marble-outfit','marble-hat','marble-boots'])assert(await p.evaluate(id=>princessWardrobe.get().unlocked.includes(id),id),'reward '+id);
  await p.screenshot({path:'/tmp/story140-win-'+w+'.png'});
  await p.reload();assert.equal(await p.evaluate(()=>storyProgress.get().stage),'marbleComplete');
  assert(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('marble-hat')));assert.deepEqual(errors,[]);
  console.log('PASS full five stations, route, saved outfit',w,h);await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
