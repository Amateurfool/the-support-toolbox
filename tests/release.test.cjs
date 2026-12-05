"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("release footer and both offline version constants agree with the strict worker marker",()=>{
 const worker=read("sw.js"),ui=read("assets/js/offline-ui.js"),html=read("index.html");
 const version=worker.match(/const VERSION="([^"]+)"/)[1];
 assert.equal(version,"1.7.1-rc.1");assert.equal(ui.match(/const VERSION="([^"]+)"/)[1],version);
 assert.ok(html.includes("Security, Accessibility and Quality Hardening Release Candidate v"+version+" ·"));
 assert.ok(worker.includes('"Security, Accessibility and Quality Hardening Release Candidate v"+VERSION+" ·"'));
 assert.ok(html.includes("not an independently security-audited application"));
});
test("release keeps 106 local cache assets and relative PWA identity",()=>{
 const worker=read("sw.js"),manifest=JSON.parse(read("manifest.json"));
 const assets=worker.match(/const ASSETS=Object\.freeze\(\[([\s\S]*?)\]\);/)[1].match(/"[^"]+"/g).map(JSON.parse);
 assert.equal(assets.length,106);assert.equal(new Set(assets).size,106);
 for(const asset of assets){assert.ok(["index.html","about/index.html","legal/index.html","manifest.json"].includes(asset)||asset.startsWith("assets/"));assert.ok(fs.existsSync(path.join(__dirname,"..",asset)))}
 assert.ok(manifest.icons.some(x=>x.src==="assets/images/branding/icon-maskable-512.png"&&x.sizes==="512x512"&&x.purpose==="maskable"));assert.ok(assets.includes("assets/images/branding/icon-maskable-512.png"));assert.equal(manifest.icons.filter(x=>x.purpose==="any").length,2);assert.equal(manifest.id,"./");assert.equal(manifest.start_url,"./");assert.equal(manifest.scope,"./");
});
