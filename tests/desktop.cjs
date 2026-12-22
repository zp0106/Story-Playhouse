const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--no-sandbox']});
try{for(const [w,h] of [[1440,850],[1920,1080],[1280,720],[844,330],[667,260]]){
const p=await browser.newPage({viewport:{width:w,height:h}});await p.goto(process.env.TEST_URL||'http://127.0.0.1:8319');
await p.click('#settings');assert.equal(await p.locator('#settingsDialog').evaluate(e=>e.open),true);
await p.locator('#bandVolume').fill('73');await p.locator('#bgVolume').fill('41');await p.click('#narrator');await p.click('#settingsClose');await p.reload();await p.click('#settings');
assert.equal(await p.locator('#bandVolume').inputValue(),'73');assert.equal(await p.locator('#bgVolume').inputValue(),'41');assert.match(await p.locator('#narrator').innerText(),/B/);await p.click('#settingsClose');
for(const place of ['home','intro','bridge','arrival','puzzle','band','end']){
await p.evaluate(place=>go(place,true),place);
const result=await p.evaluate(()=>{const box=document.querySelector('#book').getBoundingClientRect(),art=document.querySelector('#art'),svg=art.querySelector(':scope > svg'),r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,m=svg.getScreenCTM(),a=art.getBoundingClientRect();return {book:box.width,view:innerWidth,svg:[m.e,m.f,m.a*vb.width,m.d*vb.height],bounds:[a.left,a.top,a.right,a.bottom],panel:document.querySelector('.panel').scrollWidth-document.querySelector('.panel').clientWidth,preserve:svg.getAttribute('preserveAspectRatio'),lineup:document.querySelector('#lineup')?.getBoundingClientRect().bottom,svgTop:r.top}});
assert.ok(result.book>=w*.96,JSON.stringify(result));assert.equal(result.panel,0);assert.match(result.preserve,/meet/);
const [x,y,sw,sh]=result.svg,[l,t,r,b]=result.bounds;assert.ok(x>=l-1&&y>=t-1&&x+sw<=r+1&&y+sh<=b+1,place+JSON.stringify(result));
if(place==='band')assert.ok(result.lineup<=result.svgTop+1,JSON.stringify(result));}
await p.close();console.log('PASS',w,h,'all six scenes and persisted settings');}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
