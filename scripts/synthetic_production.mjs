import fs from 'node:fs';
import vm from 'node:vm';
const base='https://muralimano-jayakumar.github.io/the-great-kodai-getaway/';
const getText=async url=>{
  const response=await fetch(url,{signal:AbortSignal.timeout(10_000)});
  if(!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
};
const dataRef=html=>html.match(/src="(data\.js(?:\?v=\d+)?)"/)?.[1];
const cacheVersion=sw=>sw.match(/\bCACHE=['"](kodai-v\d+)['"]/)?.[1];
let html,sw;
// Pages and this workflow run concurrently. Allow a short rollout window.
for(let attempt=0;attempt<6;attempt++){
  [html,sw]=await Promise.all([getText(base),getText(`${base}sw.js`)]);
  const version=dataRef(html)?.match(/v=(\d+)/)?.[1];
  if(version&&cacheVersion(sw)===`kodai-v${version}`) break;
  if(attempt===5) throw new Error('Production page and service-worker versions disagree');
  await new Promise(resolve=>setTimeout(resolve,5_000));
}
for(const forbidden of ['THE SOUNDTRACK TO OUR ESCAPE','Spotify Jam starts here','class="place-art fallback"']) if(html.includes(forbidden)) throw new Error(`Stale production content: ${forbidden}`);
const app=await (await fetch(`${base}app.js?v=5`)).text(); if(!app.includes('const demoMusic=$')||!app.includes('if(demoMusic)')) throw new Error('Production app missing null-safe demoMusic guard');
const source=await getText(new URL(dataRef(html),base)); const ctx={window:{}}; vm.runInNewContext(source,ctx); const places=ctx.window.KODAI_DATA.places;
const checks=await Promise.all(places.map(async p=>{if(!p.photo) return {name:p.name,error:'missing photo'};const r=await fetch(`${base}${p.photo}`);return {name:p.name,status:r.status,type:r.headers.get('content-type')};}));
const bad=checks.filter(x=>x.error||x.status!==200||!x.type?.startsWith('image/')); if(bad.length) throw new Error(JSON.stringify({type:'PRODUCTION_IMAGE_FAILURE',items:bad},null,2));
if(!html.includes('View location photos')||!html.includes('TRAVEL DOCUMENTS')) console.warn('Rendered content is client-side; static shell markers not present.');
console.log(JSON.stringify({ok:true,url:base,images:checks.length,checkedAt:new Date().toISOString()},null,2));
