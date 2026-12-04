import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=process.cwd();
const out=path.join(root,'artifacts'); fs.mkdirSync(out,{recursive:true});
const ctx={window:{}}; vm.runInNewContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),ctx);
const data=ctx.window.KODAI_DATA; const manifest=JSON.parse(fs.readFileSync(path.join(root,'data/image-manifest.json'),'utf8'));
const byName=new Map(manifest.items.map(x=>[x.name,x])); const reports=[]; const missing=[];
const prompt=(p)=>`Create a premium editorial travel illustration of ${p.name} in Tamil Nadu. Subject: ${p.cat}; context: authentic local setting; composition: clear single subject with depth; lighting: soft natural daylight; mood: calm, adventurous and welcoming; camera/style: travel-magazine landscape illustration, 4:3 aspect ratio; negative constraints: no logos, no text, no watermark, no identifiable people, no unsafe access.`;
for(const p of data.places){const m=byName.get(p.name);const meta=data.imageMeta?.[p.photo]; const item={id:p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),name:p.name,type:p.cat,asset:m?.asset||p.photo||null,alt:meta?.alt||m?.alt||'',assetType:meta?.assetType||null,sourceType:meta?.sourceType||m?.sourceType||null,license:meta?.license||m?.license||null,exists:false,bytes:0,aiPrompt:m?.aiPrompt||prompt(p)};if(!m){item.error='manifest entry missing';missing.push(item)}else if(!meta||!meta.assetType||!meta.sourceType||!meta.license){item.error='per-asset metadata missing';missing.push(item)}else if(!m.asset||m.asset.startsWith('inline-')){item.error='required local asset missing';missing.push(item)}else{const file=path.join(root,m.asset);if(fs.existsSync(file)){item.exists=true;item.bytes=fs.statSync(file).size;if(!item.bytes){item.error='empty file';missing.push(item)}}else{item.error='file not found';missing.push(item)}if(!item.alt||item.alt.length<12){item.error='meaningful alt text missing';missing.push(item)}}reports.push(item)}
const result={generatedAt:new Date().toISOString(),ok:missing.length===0,requiredPlaces:data.places.length,items:reports,missing}; fs.writeFileSync(path.join(out,'image-audit.json'),JSON.stringify(result,null,2)); fs.writeFileSync(path.join(out,'missing-image-prompts.md'),missing.length?missing.map(x=>`## ${x.name}\n\n- Error: ${x.error}\n- AI prompt: ${x.aiPrompt}\n`).join('\n'):'# No missing required images.');
console.log(JSON.stringify({ok:result.ok,requiredPlaces:result.requiredPlaces,missing:missing.map(x=>x.name)},null,2)); if(missing.length) process.exit(1);
