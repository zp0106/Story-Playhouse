const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 for(const [w,h] of [[1280,850],[844,390],[667,260]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{if(!localStorage.getItem('playhouse-progress-v040'))localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'chapterComplete',bridge:1,matches:{rabbit:'bell',tiger:'drum',monkey:'block',dog:'bottle'}}))});
  await p.goto(process.env.TEST_URL);assert.equal(await p.locator('#version').innerText(),'V1.4.3');
  await p.locator('[data-world-action="begin"] > rect').click({force:true});assert.match(await p.locator('#title').innerText(),/送弹珠/);
  assert.equal(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('marble-outfit')),false);
  assert.equal(await p.locator('.marble-scene [data-character="tiger"]').count(),1);assert.equal(await p.locator('.marble-scene [data-character="dog"]').count(),1);
  for(const id of ['marbleLeft','marbleRight','marbleMotion','marbleReset']){const r=await p.locator('#'+id).boundingBox();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w+2&&r.y+r.height<=h+2,id+' offscreen '+JSON.stringify(r))}
  await p.screenshot({path:'/tmp/story143-'+w+'.png'});
  if(w===667){await p.locator('#marbleRight').click();await p.close();console.log('PASS compact controls',w,h);continue}
  if(w===844)await p.locator('#marbleRouteB').click();
  const direction=async d=>{if(w===1280){await p.keyboard.down(d==='right'?'ArrowRight':'ArrowLeft')}else{await p.locator(d==='right'?'#marbleRight':'#marbleLeft').hover();await p.mouse.down()}};
  const release=async d=>{if(w===1280)await p.keyboard.up(d==='right'?'ArrowRight':'ArrowLeft');else await p.mouse.up()};
  const heights=w===844?[268,248,180,248,278]:[234,248,248,248,248];
  const station=async n=>{await p.waitForFunction(n=>document.querySelector('#marbleSceneLabel').textContent.startsWith(n+'/5'),n,{timeout:25000});const y=await p.locator('#marbleGoal').evaluate(e=>Number(e.getAttribute('transform').match(/translate\(695 ([\d.]+)\)/)[1]));assert.equal(y+39,heights[n-1],'gate must touch terminal surface')};await station(1);
  const xAt=async x=>p.waitForFunction(x=>Number(document.querySelector('#marbleBallNode').getAttribute('transform').match(/translate\(([-\d.]+)/)[1])>=x,x,{timeout:10000});
  const status=async str=>p.waitForFunction(s=>document.querySelector('.marble-status').textContent.includes(s),str,{timeout:10000});
  if(w===844){
   assert.match(await p.locator('#title').innerText(),/山顶/);
   assert.match(await p.locator('#marbleSceneLabel').textContent(),/山腰刹车/);
   assert.equal(await p.locator('#marbleMountain').getAttribute('hidden'),null);await p.screenshot({path:'/tmp/story143-mountain.png'});
   await direction('right');await xAt(267);await release('right');await status('刹车成功');await direction('right');await station(2);
   assert.match(await p.locator('#marbleSceneLabel').textContent(),/飞跃山谷/);await station(3);assert.match(await p.locator('#marbleSceneLabel').textContent(),/升降梯/);
   await xAt(312);await release('right');await status('到山腰啦');await direction('right');await station(4);await status('拿到钥匙');await release('right');
   await p.screenshot({path:'/tmp/story143-key.png'});await direction('left');await status('钥匙送回家');await release('left');await direction('right');await station(5);await xAt(650);await release('right');await p.waitForFunction(()=>document.querySelector('.marble-award'),{},{timeout:10000});
  }else{
  await direction('right');await station(3);await p.waitForTimeout(250);await release('right');
  assert.equal(await p.locator('.marble-award').count(),0,'constant right cannot finish');
  await direction('left');await p.waitForFunction(()=>document.querySelector('.marble-status').textContent.includes('蓄势成功'),{},{timeout:8000});await release('left');
  await direction('right');await station(4);await p.waitForFunction(()=>Number(document.querySelector('#marbleBallNode').getAttribute('transform').match(/translate\(([-\d.]+)/)[1])>=211,{},{timeout:8000});await release('right');
  await p.waitForFunction(()=>document.querySelector('.marble-status').textContent.includes('小船靠岸啦'),{},{timeout:10000});await direction('right');await p.waitForFunction(()=>document.querySelector('.marble-award'),{},{timeout:35000});await release('right');
  }
  assert.equal(await p.evaluate(()=>storyProgress.get().stage),'marbleComplete');
  for(const id of ['marble-outfit','marble-hat','marble-boots'])assert(await p.evaluate(id=>princessWardrobe.get().unlocked.includes(id),id),'reward '+id);
  assert.equal(await p.locator('#marbleFree').count(),1);await p.screenshot({path:'/tmp/story143-win-'+w+'.png'});if(w===1280){await p.click('#marbleFree');assert.match(await p.locator('#title').textContent(),/自由弹珠/);assert.equal(await p.evaluate(()=>storyProgress.get().stage),'marbleComplete')}
  await p.reload();assert.equal(await p.evaluate(()=>storyProgress.get().stage),'marbleComplete');
  assert(await p.evaluate(()=>princessWardrobe.get().unlocked.includes('marble-hat')));assert.deepEqual(errors,[]);
  console.log('PASS full five stations, route, saved outfit',w,h);await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
