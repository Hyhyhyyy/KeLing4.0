let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')); }
catch { console.error('需要 Playwright：请在环境中安装 playwright，或用 PLAYWRIGHT_MODULE 指向已安装模块的绝对路径。'); process.exit(1); }
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.STORY_TEST_BASE || 'http://127.0.0.1:4173';
const basePath = new URL(base).pathname.replace(/\/$/, '');
const expectedStory = require('../../../packages/shared/src/story-scenes.json');
const output = process.env.STORY_TEST_OUTPUT || path.resolve('docs/validation/story-v3-web');
const routes = ['/workspace','/voyage','/start','/planets','/greenhouse','/base','/me','/notes','/ai','/agent','/tasks','/profile','/achievements','/settings','/study-report','/voyage/sync','/voyage/evidence','/guide'];
(async () => {
 fs.mkdirSync(output, {recursive:true});
 const browser = await chromium.launch({channel:'chrome',headless:true});
 const evidence = {date:new Date().toISOString(),base,checks:[],errors:[]};
 for (const width of [1440,390]) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  await context.addInitScript(version => sessionStorage.setItem(`keling-story-seen-v${version - 1}`,'1'), expectedStory.version);
  const page=await context.newPage();
  page.on('pageerror',error=>evidence.errors.push(error.message));
  await page.goto(base+'/login');
  const dialog=page.locator('dialog.story-dialog');
  await dialog.waitFor({state:'visible'});
  for(let scene=0;scene<expectedStory.scenes.length;scene++) {
   await page.waitForTimeout(100);
   const current=await dialog.evaluate(el=>({label:el.getAttribute('aria-label'),paragraph:el.querySelector('.story-text').textContent,singleParagraph:el.querySelectorAll('p:not(.story-sr)').length===1,noExtraStoryContent:el.querySelectorAll('h1,h2,h3,blockquote,section,a,.story-coordinate,.story-guide').length===0,strong:el.querySelectorAll('strong').length,overflow:el.scrollWidth>el.clientWidth+1}));
   const expected=expectedStory.scenes[scene];
   evidence.checks.push({width,scene,id:expected.id,...current,paragraphMatchesSource:current.paragraph.replace(/▌$/, '')===expected.paragraph,sourceCorrect:current.paragraph.includes(expected.quote),pronunciations:(expected.paragraph.match(/[（(][a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s]+[）)]/g)||[])});

   if(scene===0) {
    await page.addStyleTag({content:'html {font-size:200% !important}'});
    await page.getByRole('button',{name:'跳过介绍',exact:true}).scrollIntoViewIfNeeded();
    evidence.checks.push({width,largeText:true,overflow:await dialog.evaluate(el=>el.scrollWidth>el.clientWidth+1)});
    await page.screenshot({path:path.join(output,`${width}-large-story.png`)});
    await page.addStyleTag({content:'html {font-size:100% !important}'});
    await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === '16px');
    await page.waitForTimeout(100);
    const first=dialog.locator('button').first(),last=page.getByRole('button',{name:'跳过介绍',exact:true});
    await first.focus();await page.keyboard.press('Shift+Tab');
    evidence.checks.push({width,focusWrapBack:await last.evaluate(el=>el===document.activeElement)});
    await page.keyboard.press('Tab');
    evidence.checks.push({width,focusWrapForward:await first.evaluate(el=>el===document.activeElement)});
   }
   await dialog.evaluate(el=>el.scrollTop=0);
   await page.screenshot({path:path.join(output,`${width}-story-${scene+1}.png`)});
   if(scene<expectedStory.scenes.length-1) await page.getByRole('button',{name:'下一页',exact:true}).click();
  }
  await page.getByRole('button',{name:'跳过介绍',exact:true}).click();
  const opener=page.getByRole('button',{name:'启航故事',exact:true});
  await opener.click();await page.keyboard.press('Escape');
  evidence.checks.push({width,focusRestored:await opener.evaluate(el=>el===document.activeElement)});
  await page.goto(base+'/trial');await page.waitForTimeout(800);
  for (const route of routes) {
   await page.evaluate(({route,basePath})=>{history.pushState({},'',basePath+route);dispatchEvent(new PopStateEvent('popstate'));},{route,basePath});
   await page.waitForTimeout(300);
   if(route==='/guide') await page.locator('#guide-world .guide-world-scenes > p').first().waitFor({state:'attached'});
   const current=await page.evaluate(()=>({url:location.pathname,overflow:document.documentElement.scrollWidth>innerWidth+1,explanation:document.querySelector('.module-explanation')?.textContent||'',text:document.body.innerText.slice(0,150),oldTerms:document.body.innerText.match(/课灵|星芽|重明|航程记录仪|模型航线/g)||[]}));
   evidence.checks.push({width,route,...current});
   if(route==='/guide') {
    const paragraphs=await page.locator('#guide-world .guide-world-scenes > p').allTextContents();
    evidence.checks.push({width,guideSharesStory:JSON.stringify(paragraphs)===JSON.stringify(expectedStory.scenes.map(s=>s.paragraph))});
   }
   if(['/base','/profile','/guide','/notes'].includes(route))await page.screenshot({path:path.join(output,`${width}-${route.slice(1)}.png`),fullPage:true});
  }
  await context.close();
 }
 const motionContext=await browser.newContext({viewport:{width:390,height:900},reducedMotion:'no-preference'});
 const motionPage=await motionContext.newPage();await motionPage.goto(base+'/login');
 await motionPage.locator('dialog[open]').waitFor();
 evidence.checks.push({typingMode:true,singleParagraph:await motionPage.locator('dialog p:not(.story-sr)').count()===1});
 await motionPage.getByRole('button',{name:'显示全文',exact:true}).click();
 evidence.checks.push({typingMode:true,fullTextButtonWorks:await motionPage.getByRole('button',{name:'下一页',exact:true}).isVisible()});
 await motionContext.close();
 await browser.close();fs.writeFileSync(path.join(output,'evidence.json'),JSON.stringify(evidence,null,2));
 const failures=evidence.checks.filter(c=>c.overflow||c.paragraphMatchesSource===false||c.guideSharesStory===false||c.sourceCorrect===false||c.singleParagraph===false||c.noExtraStoryContent===false||c.focusRestored===false||c.focusWrapBack===false||c.focusWrapForward===false||c.oldTerms?.length);
 console.log(JSON.stringify({checks:evidence.checks.length,errors:evidence.errors,failures,output},null,2));
 if(failures.length||evidence.errors.length)process.exitCode=1;
})();
