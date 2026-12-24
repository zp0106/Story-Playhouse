const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
for(const [w,h] of [[1280,850],[844,390],[667,260]]){
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(!localStorage.getItem('playhouse-progress-v040'))localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'marbleComplete'}));window.__spoken=[];if(window.speechSynthesis)window.speechSynthesis.speak=u=>window.__spoken.push(u.text)});
 p.setDefaultTimeout(7000);await p.goto(process.env.TEST_URL);assert.equal(await p.locator('#version').innerText(),'V1.5.0');
 await p.click('#openLevelMap');assert.equal(await p.locator('[data-level-card]').count(),6);assert(await p.locator('#freeShadow').isDisabled());
 const save=await p.evaluate(()=>JSON.stringify(storyProgress.get()));await p.click('#wardrobeShortcut');assert.match(await p.locator('#title').textContent(),/换装小屋/);assert.equal(await p.evaluate(()=>JSON.stringify(storyProgress.get())),save);
 await p.click('#openLevelMap');assert(!(await p.locator('#freeGarden').isDisabled()));await p.click('#freeGarden');assert.match(await p.locator('#title').textContent(),/魔法花/);assert.equal(await p.evaluate(()=>JSON.stringify(storyProgress.get())),save);await p.click('#openLevelMap');await p.click('#replayShadow');assert.match(await p.locator('#title').textContent(),/影子魔术/);await p.screenshot({path:'/tmp/story150-shadow-'+w+'.png'});assert(await p.evaluate(()=>window.__spoken.some(x=>x.includes('走进光影剧场'))));
 await p.locator('[data-character=tiger] .character-touch').click({force:true});assert(await p.locator('[data-character=tiger]').evaluate(x=>x.classList.contains('shadow-wave')||x.classList.contains('dancing')));
 const drag=async(type,target)=>{
  const a=await p.locator('[data-shadow-pick='+type+']').boundingBox(),b=await target.boundingBox();assert(a&&b);const x=a.x+a.width/2,y=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height/2;
  if(w>=900){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(tx,ty,{steps:12});await p.mouse.up()}
  else {const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=8;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(tx-x)*i/8,y:y+(ty-y)*i/8}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
 };
 await drag('triangle',p.locator('[data-shadow-target]').first());await p.waitForFunction(()=>document.querySelector('#shadowLabel')?.textContent.includes('小帆船'));
 await drag('triangle',p.locator('[data-shadow-target]').first());await p.waitForFunction(()=>document.querySelector('#shadowLabel')?.textContent.includes('太阳花'));
 await drag('oval',p.locator('[data-shadow-target]').first());await p.waitForSelector('#shadowFree');
 assert.equal(await p.evaluate(()=>storyProgress.get().stage),'shadowComplete');assert(await p.evaluate(()=>['shadow-outfit','shadow-boots','shadow-hat'].every(id=>princessWardrobe.get().unlocked.includes(id))));
 await p.screenshot({path:'/tmp/story150-shadow-win-'+w+'.png'});await p.click('#shadowFree');const story=await p.evaluate(()=>JSON.stringify(storyProgress.get()));await p.click('#shadowCreate');await p.screenshot({path:'/tmp/story150-shadow-free-'+w+'.png'});
 await drag('star',p.locator('#shadowScreen'));assert.equal(await p.locator('[data-shadow-creative]').count(),1);await p.click('#shadowRotate');await p.click('#shadowColor');await p.click('#shadowSize');await p.click('#shadowShow');assert.equal(await p.evaluate(()=>JSON.stringify(storyProgress.get())),story);
 await p.click('#shadowRandom');const first=await p.locator('#shadowLabel').textContent();await p.click('#shadowNew');assert.notEqual(await p.locator('#shadowLabel').textContent(),first);
 await p.reload();assert.equal(await p.evaluate(()=>storyProgress.get().stage),'shadowComplete');await p.click('#openLevelMap');assert(!(await p.locator('#freeShadow').isDisabled()));assert.deepEqual(errors,[]);console.log('PASS shadow main 3 drags, tiger, wardrobe shortlink, free creation, shuffle, save',w,h);await p.close()
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
