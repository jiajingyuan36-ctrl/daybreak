import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('/tmp/daybreak-review',{recursive:true});
const browser=await chromium.launch({headless:true});const results=[];
for(const width of [1440,390]){
 const ctx=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Los_Angeles',serviceWorkers:'block'});
 await ctx.addInitScript(()=>localStorage.setItem('umami.disabled','1'));
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 let homeDate;
 for(const route of ['/','/ritual/','/consult/','/encyclopedia/']){
  await page.goto('http://localhost:3000'+route);await page.waitForTimeout(1600);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width} ${route} overflow`);
  assert.equal(await page.locator('body').innerText().then(t=>/[⊠\uFFFD♈-♓]/u.test(t)),false,`${route} glyph`);
  if(route==='/')homeDate=await page.locator('.dateline-num').innerText();
  if(route==='/ritual/'){
   assert.equal(await page.locator('.ritual-date').innerText(),homeDate);
   await page.locator('[data-ritual=dipper]').click();await page.waitForTimeout(1100);
   const top=await page.locator('.dipper-ritual').evaluate(e=>e.getBoundingClientRect().top);assert.ok(top>=60,`stage top ${top}`);
   await page.locator('[data-ritual=fan]').click();await page.waitForTimeout(1000);
   await page.locator('button.draw').click();await page.waitForTimeout(2400);assert.ok(await page.locator('.minimal-result').count());
   assert.equal(/[♈-♓⊠]/u.test(await page.locator('.minimal-result').innerText()),false);
  }
  if(route==='/consult/'){
   await page.getByRole('button',{name:/北斗七星/}).click();await page.waitForTimeout(600);
   assert.equal(await page.locator('.spread-positions li').count(),7);
   await page.getByRole('button',{name:'开始解答问题',exact:true}).click();await page.waitForTimeout(2200);assert.ok(await page.locator('.ribbon-stage').count());
  }
  if(route==='/encyclopedia/'){
   await page.locator('.codex-card').first().click();await page.waitForTimeout(500);const title=await page.locator('#insp-title').innerText();
   await page.keyboard.press('ArrowRight');await page.waitForTimeout(400);assert.notEqual(await page.locator('#insp-title').innerText(),title);
   await page.getByRole('button',{name:'牌背',exact:true}).click();assert.ok(await page.locator('.insp-card.is-flipped').count());
   await page.screenshot({path:`/tmp/daybreak-review/${width}-dialog.png`});await page.keyboard.press('Escape');await page.waitForTimeout(400);assert.equal(await page.locator('dialog[open]').count(),0);
  }
  await page.screenshot({path:`/tmp/daybreak-review/${width}-${route.replaceAll('/','')||'home'}.png`,fullPage:true});
  results.push({width,route,errors:errors.splice(0)});
 }
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.codex-card').first().click();await page.keyboard.press('Escape');await page.waitForTimeout(100);assert.equal(await page.locator('dialog[open]').count(),0);
 await ctx.close();
}
await browser.close();await writeFile('/tmp/daybreak-review/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
