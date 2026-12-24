const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{
const p=await b.newPage({viewport:{width:1024,height:600}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>localStorage.setItem('playhouse-progress-v040',JSON.stringify({stage:'marbleComplete'})));await p.goto(process.env.TEST_URL);
await p.click('#openLevelMap');await p.click('#freeMarble');assert.match(await p.locator('#title').textContent(),/自由弹珠/);
const before=await p.evaluate(()=>JSON.stringify({p:storyProgress.get(),w:princessWardrobe.get()}));
const titles=await p.locator('.marble-steps i').evaluateAll(es=>es.map(e=>e.title));assert.equal(new Set(titles).size,5);
const station=async n=>p.waitForFunction(n=>document.querySelector('#marbleSceneLabel').textContent.startsWith(n+'/5'),n,{timeout:15000});
const xAt=async x=>p.waitForFunction(x=>Number(document.querySelector('#marbleBallNode').getAttribute('transform').match(/translate\(([-\d.]+)/)[1])>=x,x,{timeout:8000});
const status=async str=>p.waitForFunction(s=>document.querySelector('.marble-status').textContent.includes(s),str,{timeout:10000});
const move=async d=>p.keyboard.down(d===1?'ArrowRight':'ArrowLeft'),stop=async d=>p.keyboard.up(d===1?'ArrowRight':'ArrowLeft');
for(let i=0;i<5;i++){await station(i+1);let name=titles[i];
 if(name==='弹射踏板'){await move(-1);await status('蓄势成功');await stop(-1);await move(1)}
 else if(name==='移动平台'){await move(1);await xAt(211);await stop(1);await status('小船靠岸啦');await move(1)}
 else if(name==='山腰刹车'){await move(1);await xAt(267);await stop(1);await status('刹车成功');await move(1)}
 else if(name==='山间升降梯'){await move(1);await xAt(312);await stop(1);await status('到山腰啦');await move(1)}
 else if(name==='回声洞寻宝'){await move(1);await status('拿到钥匙');await stop(1);await move(-1);await status('钥匙送回家');await stop(-1);await move(1)}
 else if(name==='山顶停车'){await move(1);await xAt(650);await stop(1)}
 else await move(1);
 if(i<4)await station(i+2);else await p.waitForFunction(()=>document.querySelector('.marble-award'),{},{timeout:15000});await stop(1);
}
assert.match(await p.locator('.marble-award').textContent(),/挑战完成/);assert.equal(await p.evaluate(()=>JSON.stringify({p:storyProgress.get(),w:princessWardrobe.get()})),before);await p.click('#marbleStartAgain');const next=await p.locator('.marble-steps i').evaluateAll(es=>es.map(e=>e.title));assert.notDeepEqual(next,titles);assert.deepEqual(errors,[]);console.log('PASS full mixed free challenge, repeat differs, no progress or wardrobe mutation',titles,next);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
