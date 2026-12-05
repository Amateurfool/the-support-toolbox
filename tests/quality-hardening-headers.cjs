"use strict";
// Test-only simulation of Cloudflare Pages' additive header rules; actual-host
// verification remains mandatory. Do not apply candidate rules to rollback trees
// or to isolated HTML fixtures, which are not application documents.
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const rules=fs.readFileSync(path.join(root,"_headers"),"utf8").trim().split(/\n(?=\/)/).map(b=>b.trim().split("\n"));
module.exports=function candidateHeaders(url,servingRoot=root){
 if(servingRoot!==root)return {};
 const p=new URL(url,"http://localhost").pathname;
 if(p.startsWith("/the-support-toolbox/")||p.startsWith("/tests/")||p.startsWith("/__quality-control"))return {};
 const out={};
 for(const [pattern,...lines] of rules)if(pattern==="/*"||p===pattern)for(const line of lines){
  const i=line.indexOf(":"),key=line.slice(0,i).trim(),value=line.slice(i+1).trim();
  out[key]=out[key]?out[key]+", "+value:value;
 }
 return out;
};
