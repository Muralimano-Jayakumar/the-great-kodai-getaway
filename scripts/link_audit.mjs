import fs from 'node:fs';
const html=fs.readFileSync('index.html','utf8');
const issues=[];
for(const m of html.matchAll(/<a\b([^>]*)>/gi)){const attrs=m[1],href=attrs.match(/href="([^"]*)"/i)?.[1];if(!href)continue;if(/^(javascript:|$)/i.test(href))issues.push(`opaque href: ${href||'(empty)'}`);if(/target="_blank"/i.test(attrs)&&!(/rel="[^"]*noopener/i.test(attrs)&&/rel="[^"]*noreferrer/i.test(attrs)))issues.push(`unsafe external link: ${href}`);if(/^https?:/i.test(href)){try{new URL(href)}catch{issues.push(`invalid URL: ${href}`)}}}
const required=['https://epass.tnega.org/','https://mausam.imd.gov.in/','https://open-meteo.com/','documents/kodai-trip-guide.pdf'];for(const x of required)if(!html.includes(x))issues.push(`missing required destination: ${x}`);
console.log(JSON.stringify({ok:!issues.length,issues,checkedAt:new Date().toISOString()},null,2));if(issues.length)process.exit(1);
