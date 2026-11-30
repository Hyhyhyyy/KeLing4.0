let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')); }
catch { console.error('需要 Playwright：请在环境中安装 playwright，或用 PLAYWRIGHT_MODULE 指向已安装模块的绝对路径。'); process.exit(1); }
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.STORY_TEST_BASE || 'http://127.0.0.1:4173';
const basePath = new URL(base).pathname.replace(/\/$/, '');
const output = process.env.STORY_TEST_OUTPUT || path.resolve('docs/validation/story-v3-web');
const routes = ['/workspace','/voyage','/start','/planets','/greenhouse','/base','/me','/notes','/ai','/agent','/tasks','/profile','/achievements','/settings','/study-report','/voyage/sync','/voyage/evidence','/guide'];
(async () => {
 fs.mkdirSync(output, {recursive:true});
 const browser = await chromium.launch({channel:'chrome',headless:true});
 const evidence = {date:new Date().toISOString(),base,checks:[],errors:[]};
 for (const width of [1440,390]) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  await context.addInitScript(() => sessionStorage.setItem('keling-story-seen-v2','1'));
  const page=await context.newPage();
  page.on('pageerror',error=>evidence.errors.push(error.message));
  await page.goto(base+'/login');
  const dialog=page.locator('dialog.story-dialog');
  await dialog.waitFor({state:'visible'});
  for(let scene=0;scene<4;scene++) {
   await page.waitForTimeout(100);
   const current=await dialog.evaluate(el=>({title:el.querySelector('h1').textContent,quote:el.querySelector('blockquote').textContent,sections:[...el.querySelectorAll('h2')].map(h=>h.textContent),sectionLabelsCorrect:[...el.querySelectorAll('h2')].every((h,i)=>h.textContent.startsWith(['典籍有言','瀛寰新篇','此间可做'][i])),strong:el.querySelectorAll('strong').length,overflow:el.scrollWidth>el.clientWidth+1}));
   evidence.checks.push({width,scene,...current});
   if(scene===0) {
    await page.addStyleTag({content:'html {font-size:200% !important}'});
    await page.getByRole('button',{name:'查看使用指南',exact:true}).scrollIntoViewIfNeeded();
    evidence.checks.push({width,largeText:true,overflow:await dialog.evaluate(el=>el.scrollWidth>el.clientWidth+1)});
    await page.screenshot({path:path.join(output,`${width}-large-story.png`)});
    await page.addStyleTag({content:'html {font-size:100% !important}'});
    await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === '16px');
    await page.waitForTimeout(100);
    const first=dialog.locator('a').first(),last=page.getByRole('button',{name:'查看使用指南',exact:true});
    await first.focus();await page.keyboard.press('Shift+Tab');
    evidence.checks.push({width,focusWrapBack:await last.evaluate(el=>el===document.activeElement)});
    await page.keyboard.press('Tab');
    evidence.checks.push({width,focusWrapForward:await first.evaluate(el=>el===document.activeElement)});
   }
   await dialog.evaluate(el=>el.scrollTop=0);
   await page.screenshot({path:path.join(output,`${width}-story-${scene+1}.png`)});
   if(scene<3) await page.getByRole('button',{name:'下一页',exact:true}).click();
  }
  await page.getByRole('button',{name:'跳过介绍',exact:true}).click();
  const opener=page.getByRole('button',{name:'启航故事',exact:true});
  await opener.click();await page.keyboard.press('Escape');
  evidence.checks.push({width,focusRestored:await opener.evaluate(el=>el===document.activeElement)});
  await page.goto(base+'/trial');await page.waitForTimeout(800);
  for (const route of routes) {
   await page.evaluate(({route,basePath})=>{history.pushState({},'',basePath+route);dispatchEvent(new PopStateEvent('popstate'));},{route,basePath});
   await page.waitForTimeout(300);
   const current=await page.evaluate(()=>({url:location.pathname,overflow:document.documentElement.scrollWidth>innerWidth+1,explanation:document.querySelector('.module-explanation')?.textContent||'',text:document.body.innerText.slice(0,150),oldTerms:document.body.innerText.match(/课灵|星芽|航程记录仪|模型航线/g)||[]}));
   evidence.checks.push({width,route,...current});
   if(['/base','/profile','/guide','/notes'].includes(route))await page.screenshot({path:path.join(output,`${width}-${route.slice(1)}.png`),fullPage:true});
  }
  await context.close();
 }
 const motionContext=await browser.newContext({viewport:{width:390,height:900},reducedMotion:'no-preference'});
 const motionPage=await motionContext.newPage();await motionPage.goto(base+'/login');
 await motionPage.locator('dialog[open]').waitFor();
 evidence.checks.push({typingMode:true,quoteImmediatelyVisible:await motionPage.locator('dialog blockquote').isVisible(),functionImmediatelyVisible:await motionPage.locator('dialog .story-function').isVisible()});
 await motionPage.getByRole('button',{name:'显示全文',exact:true}).click();
 evidence.checks.push({typingMode:true,fullTextButtonWorks:await motionPage.getByRole('button',{name:'下一页',exact:true}).isVisible()});
 await motionContext.close();
 await browser.close();fs.writeFileSync(path.join(output,'evidence.json'),JSON.stringify(evidence,null,2));
 const failures=evidence.checks.filter(c=>c.overflow||c.sectionLabelsCorrect===false||c.focusRestored===false||c.focusWrapBack===false||c.focusWrapForward===false||c.oldTerms?.length);
 console.log(JSON.stringify({checks:evidence.checks.length,errors:evidence.errors,failures,output},null,2));
 if(failures.length||evidence.errors.length)process.exitCode=1;
})();
