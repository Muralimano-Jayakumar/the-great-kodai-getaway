import { generateText } from 'ai';

const officialSources = ['https://api.imd.gov.in/','https://city.imd.gov.in/','https://indiacode.gov.in/','https://stationeryprinting.tn.gov.in/','https://dindigul.nic.in/','https://epass.tnega.org/'];
const clean=(value,fallback='')=>String(value||fallback).slice(0,4000);

export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({error:'POST required'});
  const origin=req.headers.origin||'',allowed=process.env.ALLOWED_ORIGIN||'https://muralimano-jayakumar.github.io';
  if(origin&&origin!==allowed)return res.status(403).json({error:'Origin not allowed'});
  res.setHeader('Access-Control-Allow-Origin',allowed);res.setHeader('Access-Control-Allow-Headers','content-type');
  try{
    const {messages=[],language='en',siteContext={}}=req.body||{},question=clean(messages.at(-1)?.text||messages.at(-1)?.content);
    if(!question)return res.status(400).json({error:'Question required'});
    const languageName=language==='vi'?'Vietnamese':'English';
    const prompt=`You are Kodai Kutti, a careful bilingual travel assistant for Kodaikanal. Answer in ${languageName}. Ground answers about this private trip only in the supplied site context. For weather, laws, restrictions, or safety, do not invent current facts: say that a verified live source is required, link only to an official source when available, and include a checked/updated caveat. Distinguish law, government order, district notice, advisory, and news. Never give legal advice. If the context is insufficient, say so clearly and suggest the relevant page or official source. Official source allowlist: ${officialSources.join(', ')}. Site context: ${JSON.stringify(siteContext).slice(0,12000)}. Conversation: ${JSON.stringify(messages.slice(-8)).slice(0,8000)}. Question: ${question}`;
    const result=await generateText({model:'openai/gpt-5.4',prompt});
    return res.status(200).json({answer:result.text,checkedAt:new Date().toISOString()});
  }catch(error){console.error('kodai-chat',error);return res.status(500).json({error:'Kodai Kutti is temporarily unavailable'});}
}
