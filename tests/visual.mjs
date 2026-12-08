import {chromium} from 'playwright-core';
import fs from 'node:fs';
const candidate=process.env.CHROME_PATH||('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const launchOptions={headless:true,args:['--no-sandbox','--disable-dev-shm-usage']};
if(fs.existsSync(candidate))launchOptions.executablePath=candidate;
const browser=await chromium.launch(launchOptions);
const results=[];
async function shot(name,viewport,theme){
  const context=await browser.newContext({viewport,colorScheme:theme,reducedMotion:'reduce'});
  try {
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(10_000);
    page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text())});
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(t=>localStorage.setItem('kodai-theme',t),theme);
    await page.goto('http://127.0.0.1:4173',{waitUntil:'domcontentloaded',timeout:30_000});
    // Lazy images may never start while offscreen; activate them before waiting.
    await page.evaluate(()=>{for(const img of document.images) img.loading='eager'});
    await page.waitForFunction(()=>[...document.images]
      .filter(img=>!img.closest('.leaflet-control,.leaflet-tile-pane'))
      .every(img=>img.complete),null,{timeout:15_000});
    await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    await page.waitForTimeout(150);
    await page.screenshot({path:`screenshots/${name}.png`,fullPage:false});
    const dims=await page.evaluate(()=>{const cards=[...document.querySelectorAll('.place-card,.crew-card,.stay-art,.plan-panel,.food-card')];const images=[...document.querySelectorAll('img')].filter(i=>!i.closest('.leaflet-control,.leaflet-tile-pane'));return {scrollWidth:document.documentElement.scrollWidth,innerWidth,title:document.title,crew:document.querySelectorAll('.crew-card').length,days:[...document.querySelectorAll('.day h3')].filter(h=>h.textContent.trim()).length,places:document.querySelectorAll('.place-card').length,map:!!document.querySelector('.leaflet-container'),theme:document.documentElement.dataset.theme,pdfLib:!!window.PDFLib,weather:document.querySelectorAll('#weatherGrid article').length,missingCards:cards.filter(c=>!c.querySelector('img,svg')||c.querySelector('.fallback,.placeholder,[data-image-pending]')).map(c=>c.innerText.slice(0,80)),brokenImages:images.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src),badAlt:images.filter(i=>!i.alt||(i.closest('.crew-card')?i.alt.trim()!==i.closest('.crew-card').querySelector('h3')?.textContent.trim():i.alt.trim().length<8)||/AI-generated travel illustration of .* in Tamil Nadu/.test(i.alt)).map(i=>i.src),placePhotoLinks:document.querySelectorAll('.place-card a').length,overloadedCards:cards.filter(c=>c.matches('.place-card')&&c.querySelectorAll(':scope>.copy>.actions>a').length>2).length}});
    if(dims.scrollWidth>dims.innerWidth+1)errors.push(`horizontal overflow ${dims.scrollWidth}/${dims.innerWidth}`);
    if(dims.crew!==6)errors.push(`crew count ${dims.crew}`);
    if(dims.days!==4)errors.push(`itinerary day count ${dims.days}`);
    if(dims.places<10)errors.push(`place count ${dims.places}`);
    if(dims.theme!==theme)errors.push(`theme ${dims.theme}`);
    if(!dims.pdfLib)errors.push('local PDF library failed to load');
    if(!dims.weather)errors.push('weather cards missing');
    if(dims.missingCards.length)errors.push(`cards without images: ${dims.missingCards.join(' | ')}`);
    if(dims.brokenImages.length)errors.push(`broken images: ${dims.brokenImages.join(' | ')}`);
    if(dims.badAlt.length)errors.push(`missing useful alt text: ${dims.badAlt.join(' | ')}`);
    if(dims.placePhotoLinks<dims.places*3)errors.push('destination navigation/photo links incomplete');
    if(dims.overloadedCards)errors.push(`place cards expose too many primary actions: ${dims.overloadedCards}`);
    for(const selector of ['[data-filter]','[data-plan]']){for(const el of await page.locator(selector).all()){await el.click();}}
    const after=await page.evaluate(()=>({fallbacks:document.querySelectorAll('.fallback,[data-image-pending]').length,overflow:document.documentElement.scrollWidth>innerWidth+1}));
    if(after.fallbacks||after.overflow)errors.push(`interaction validation failed ${JSON.stringify(after)}`);
    results.push({name,viewport,errors,dims});
  } catch (error) {
    throw new Error(`Visual check failed for ${name}: ${error.message}`, {cause:error});
  } finally {
    await context.close();
  }
}
try {
  await shot('desktop-light',{width:1440,height:1000},'light');
  await shot('mobile-light',{width:390,height:844},'light');
  await shot('mobile-dark',{width:390,height:844},'dark');
  await shot('mobile-320',{width:320,height:700},'light');
} finally {
  await browser.close();
}
console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.errors.length))process.exit(1);
