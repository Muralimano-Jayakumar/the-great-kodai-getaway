import {chromium} from 'playwright-core';
import fs from 'node:fs';
const executablePath='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser=await chromium.launch({headless:true,executablePath});
const results=[];
async function shot(name,viewport,theme){
  const context=await browser.newContext({viewport,colorScheme:theme,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(t=>localStorage.setItem('kodai-theme',t),theme);
  await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});
  await page.screenshot({path:`screenshots/${name}.png`,fullPage:false});
  const dims=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,innerWidth:innerWidth,title:document.title,crew:document.querySelectorAll('.crew-card').length,places:document.querySelectorAll('.place-card').length,map:!!document.querySelector('.leaflet-container'),theme:document.documentElement.dataset.theme,pdfLib:!!window.PDFLib,weather:document.querySelectorAll('#weatherGrid article').length}));
  if(dims.scrollWidth>dims.innerWidth+1)errors.push(`horizontal overflow ${dims.scrollWidth}/${dims.innerWidth}`);
  if(dims.crew!==6)errors.push(`crew count ${dims.crew}`);
  if(dims.places<10)errors.push(`place count ${dims.places}`);
  if(dims.theme!==theme)errors.push(`theme ${dims.theme}`);
  if(!dims.pdfLib)errors.push('local PDF library failed to load');
  if(!dims.weather)errors.push('weather cards missing');
  results.push({name,viewport,errors,dims});await context.close();
}
await shot('desktop-light',{width:1440,height:1000},'light');
await shot('mobile-light',{width:390,height:844},'light');
await shot('mobile-dark',{width:390,height:844},'dark');
await shot('mobile-320',{width:320,height:700},'light');
await browser.close();
console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.errors.length))process.exit(1);
