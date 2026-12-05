"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const paths=["sw.js",...fs.readdirSync(path.join(root,"assets/js")).filter(p=>p.endsWith(".js")).map(p=>"assets/js/"+p)];
const patterns={
 htmlSinks:/\b(?:innerHTML|outerHTML|insertAdjacentHTML|srcdoc)\b|\bdocument\.write\s*\(/g,
 dynamicExecution:/\beval\s*\(|\bnew\s+Function\s*\(/g,
 network:/\bfetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(?:WebSocket|EventSource)\s*\(|\bsendBeacon\s*\(/g,
 inlineStyle:/\.style\.cssText\b|setAttribute\s*\(\s*["']style["']/g,
 cssom:/\.style\.\w+\s*=/g,
 workers:/\bnew\s+Worker\s*\(|\bimportScripts\s*\(/g,
 blobURLs:/\bcreateObjectURL\s*\(/g,
 storage:/\b(?:localStorage|sessionStorage|indexedDB)\b/g
};
for(const p of paths){const s=read(p),hits={};for(const [name,re] of Object.entries(patterns)){const n=[...s.matchAll(re)].length;if(n)hits[name]=n}if(Object.keys(hits).length)console.log(JSON.stringify({path:p,hits}));}
const sw=read("sw.js"),assets=sw.match(/const ASSETS=Object\.freeze\(\[([\s\S]*?)\]\);/)[1].match(/"[^"]+"/g).map(JSON.parse);
assert.equal(assets.length,new Set(assets).size);for(const p of assets)assert.ok(fs.existsSync(path.join(root,p)),p);
const workflowPaths=fs.readdirSync(path.join(root,".github/workflows")).filter(p=>p.endsWith(".yml"));
for(const p of workflowPaths){const s=read(".github/workflows/"+p);assert.match(s,/permissions:\n  contents: read/);for(const m of s.matchAll(/uses:\s+([^@\s]+)@([^\s]+)/g))assert.match(m[2],/^[a-f0-9]{40}$/,p+" "+m[1]);assert.doesNotMatch(s,/pull_request_target/)}
console.log(JSON.stringify({runtimeJavaScriptFiles:paths.length,cacheAssets:assets.length,workflows:workflowPaths.length,qualification:"Lexical pattern counts include string/comment matches; targeted review is not exhaustive security auditing."}));
