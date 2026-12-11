
import {readFile,readdir,writeFile} from "node:fs/promises";
import path from "node:path";
const root=path.resolve(import.meta.dirname,"..");
const dir=path.join(root,"content/blog/posts");
const topics=JSON.parse(await readFile(path.join(root,"content/blog/ai-topics.json"),"utf8"));
const token=process.env.GITHUB_TOKEN;
if(!token)throw Error("GITHUB_TOKEN missing");
const existing=(await readdir(dir)).filter(f=>f.endsWith(".json"));
const t=topics.find(t=>!existing.some(f=>f.endsWith("-ai-"+t.slug+".json")));
if(!t){console.log("No unprocessed topics; no duplicates.");process.exit(0);}
const now=new Date(),date=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
const prompt="次の編集メモに厳密に限定して、成人向けの健康情報の日本語ブログ草稿を書いてください。メモは公的資料の全文ではありません。資料を直接読んだと偽らないでください。病気の治癒・予防を断定せず、個人の症状は受診案内を含めてください。出典・統計・数値を捏造しないでください。JSONだけを返してください。形式 {title,description,introduction,sections:{theme,background,dailyPoints,actions,cautions,summary}}。sectionsの全項目を50字以上で書いてください。"+JSON.stringify(t);
const res=await fetch("https://models.github.ai/inference/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.AI_MODEL||"openai/gpt-4.1-mini",messages:[{role:"system",content:"Create cautious Japanese health education drafts as JSON only."},{role:"user",content:prompt}],temperature:0.2,max_tokens:2500})});
if(!res.ok)throw Error("GitHub Models inference failed: HTTP "+res.status+" "+(await res.text()).slice(0,250));
const answer=await res.json();
const raw=answer.choices?.[0]?.message?.content||"";
let a;try{a=JSON.parse(raw.replace(/^\x60\x60\x60(?:json)?\s*/,"").replace(/\s*\x60\x60\x60$/,""));}catch{throw Error("AI output is not JSON");}
const keys=["theme","background","dailyPoints","actions","cautions","summary"];
if(!a.title||!a.description||!a.introduction||!keys.every(k=>typeof a.sections?.[k]==="string"&&a.sections[k].length>=50))throw Error("Incomplete AI draft");
if(["必ず治る","絶対に改善する","薬は必要ない"].some(s=>JSON.stringify(a).includes(s)))throw Error("Unsafe claim");
const slug=date+"-ai-"+t.slug;
const post={slug,status:"draft",title:a.title,description:a.description,category:t.category,image:"/marugameseiko/assets/"+slug+".png",imageAlt:t.topic+"のアイキャッチ（未設定）",imageStatus:"awaiting-file",imageFilename:slug+".png",introduction:a.introduction,sections:a.sections,sources:[{title:t.source.title,url:t.source.url,checkedAt:null}],relatedActivities:[],relatedPosts:[],editorialNote:"AI未検証草稿。原典・本文・画像は人間が確認するまで公開禁止",aiGeneratedAt:now.toISOString()};
await writeFile(path.join(dir,slug+".json"),JSON.stringify(post,null,2)+"\n",{flag:"wx"});
console.log("Created unpublished draft "+slug);
