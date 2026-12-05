"use strict";
const hosts=["https://the-support-toolbox.pages.dev/","https://amateurfool.github.io/the-support-toolbox/"];
const paths=["","about/","legal/","sw.js","assets/js/regex-worker.js","assets/js/log-worker.js","assets/js/log-regex-worker.js","assets/js/windows-worker.js","assets/js/api-worker.js","assets/js/investigation-data-worker.js","missing-quality-hardening-baseline/deep/"];
const fields=["content-type","content-security-policy","x-content-type-options","referrer-policy","x-frame-options","permissions-policy","location"];
(async()=>{for(const host of hosts)for(const path of paths){try{const res=await fetch(host+path,{method:"HEAD",redirect:"manual",credentials:"omit",signal:AbortSignal.timeout(10000)});console.log(JSON.stringify({url:host+path,status:res.status,headers:Object.fromEntries(fields.map(k=>[k,res.headers.get(k)]))}))}catch(e){console.log(JSON.stringify({url:host+path,error:e.name}));process.exitCode=1}}})();
