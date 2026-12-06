"use strict";
const VERSION="1.8.1-rc.1";
const SCOPE=self.registration.scope;
const PREFIX="support-toolbox::"+SCOPE+"::";
const CACHE=PREFIX+VERSION;
const ASSETS=Object.freeze([
  "index.html",
  "about/index.html",
  "legal/index.html",
  "assets/images/branding/icon-32.png",
  "assets/js/theme.js",
  "assets/css/main.css",
  "manifest.json",
  "assets/js/tools.js",
  "assets/js/log-model.js",
  "assets/js/log-parser.js",
  "assets/js/log-worker.js",
  "assets/js/log-analysis.js",
  "assets/js/log-regex-worker.js",
  "assets/js/log-regex-runner.js",
  "assets/js/log-correlation.js",
  "assets/js/log-specialist.js",
  "assets/js/log-evidence.js",
  "assets/js/log-ui.js",
  "assets/js/preferences.js",
  "assets/js/workspace-ui.js",
  "assets/js/connected.js",
  "assets/js/workbench.js",
  "assets/js/sql.js",
  "assets/js/sql-ui.js",
  "assets/js/sql-lex.js",
  "assets/js/sql-analysis.js",
  "assets/js/sql-builder.js",
  "assets/js/sql-review.js",
  "assets/js/sql-scripts.js",
  "assets/js/sql-reference.js",
  "assets/js/sql-evidence.js",
  "assets/js/sql-workspace.js",
  "assets/js/sql-scratchpad-ui.js",
  "assets/js/sql-simulator.js",
  "assets/js/sql-simulator-ui.js",
  "assets/js/sql-advanced-ui.js",
  "assets/js/data.js",
  "assets/js/data-ui.js",
  "assets/js/network.js",
  "assets/js/network-ui.js",
  "assets/js/network-evidence.js",
  "assets/js/dns-domain.js",
  "assets/js/advanced-network.js",
  "assets/js/capture-evidence.js",
  "assets/js/har-timeline-ui.js",
  "assets/js/external-diagnostics.js",
  "assets/js/network-investigation.js",
  "assets/js/network-investigation-ui.js",
  "assets/js/connectivity-ui.js",
  "assets/js/service.js",
  "assets/js/service-ui.js",
  "assets/js/developer.js",
  "assets/js/developer-ui.js",
  "assets/js/calculators.js",
  "assets/js/calculators-ui.js",
  "assets/js/security.js",
  "assets/js/security-ui.js",
  "assets/js/security-advisories.js",
  "assets/js/help-data.js",
  "assets/js/help-topics.js",
  "assets/js/help-ui.js",
  "assets/js/productivity.js",
  "assets/js/app.js",
  "assets/images/branding/logo.webp",
  "assets/images/branding/workstation.webp",
  "assets/js/regex-worker.js",
  "assets/js/offline-ui.js",
  "assets/images/branding/icon-192.png",
  "assets/images/branding/icon-512.png",
  "assets/images/branding/icon-maskable-512.png",
  "assets/js/windows-model.js",
  "assets/js/windows-parser.js",
  "assets/js/windows-system.js",
  "assets/js/windows-admin.js",
  "assets/js/windows-registry.js",
  "assets/js/windows-commands.js",
  "assets/js/windows-workflows.js",
  "assets/js/windows-evidence.js",
  "assets/js/windows-worker.js",
  "assets/js/windows-ui.js",
  "assets/js/api-model.js",
  "assets/js/api-request.js",
  "assets/js/api-xml.js",
  "assets/js/api-commands.js",
  "assets/js/api-response.js",
  "assets/js/api-schema.js",
  "assets/js/api-contract.js",
  "assets/js/api-reference.js",
  "assets/js/api-simulation.js",
  "assets/js/api-investigation.js",
  "assets/js/api-worker.js",
  "assets/js/api-ui.js",
  "assets/js/investigation-data-model.js",
  "assets/js/investigation-data-parser.js",
  "assets/js/investigation-data-session.js",
  "assets/js/investigation-data-explore.js",
  "assets/js/investigation-data-compare.js",
  "assets/js/investigation-data-quality.js",
  "assets/js/investigation-data-file.js",
  "assets/js/investigation-data-transform.js",
  "assets/js/investigation-data-zip.js",
  "assets/js/investigation-data-spreadsheet.js",
  "assets/js/investigation-data-evidence.js",
  "assets/js/investigation-data-export.js",
  "assets/js/investigation-data-worker.js",
  "assets/js/investigation-data-ui.js",
  "assets/js/case-model.js",
  "assets/js/case-package.js",
  "assets/js/case-crypto.js",
  "assets/js/case-storage.js",
  "assets/js/case-session.js",
  "assets/js/case-workflows.js",
  "assets/js/case-ui.js"
]);
const assetURLs=ASSETS.map(path=>new URL(path,SCOPE).href);
const homeURL=new URL("index.html",SCOPE).href;
// Fetch canonical directory URLs; keep explicit index.html cache keys on both hosts.
const navigationPaths=["index.html","about/index.html","legal/index.html"];
const fetchURL=path=>navigationPaths.includes(path)?new URL(path.slice(0,-"index.html".length)||"./",SCOPE).href:new URL(path,SCOPE).href;
const navigationKeys=new Map(navigationPaths.flatMap(path=>[[fetchURL(path),new URL(path,SCOPE).href],[new URL(path,SCOPE).href,new URL(path,SCOPE).href]]));
const assetSet=new Set(assetURLs);
const expectedType=path=>path.endsWith(".js")?/javascript|ecmascript/i:path.endsWith(".css")?/text\/css/i:path.endsWith(".html")?/text\/html/i:path.endsWith(".json")?/json/i:path.endsWith(".png")?/image\/png/i:path.endsWith(".webp")?/image\/webp/i:/$^/;
async function reportInstallFailure(code,asset){
 // Only fixed error codes and allowlisted application paths; never user data.
 console.error("Toolbox offline setup failed:",code,asset||"application cache");
 try{
  const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for(const client of clients){
   const url=new URL(client.url);
   if(url.origin===new URL(SCOPE).origin&&(url.pathname===new URL(SCOPE).pathname||url.pathname===new URL(homeURL).pathname))
    client.postMessage({type:"TOOLBOX_INSTALL_FAILURE",version:VERSION,code,asset});
  }
 }catch{/* Browser console remains the fallback. */}
}
async function install(){
 // Installation is a complete snapshot, not a runtime request cache.
 let asset="",code="CACHE_STORAGE";
 try{
  const cache=await caches.open(CACHE);
  for(let i=0;i<ASSETS.length;i++){
   asset=ASSETS[i];
   const url=assetURLs[i];
   code="FETCH_FAILED";
   const response=await fetch(fetchURL(asset),{cache:"reload",credentials:"omit",redirect:"error"});
   code="INVALID_RESPONSE";
   if(!response.ok||response.type==="opaque"||response.redirected)throw Error("Invalid application response: "+asset);
   code="INVALID_CONTENT_TYPE";
   if(!expectedType(asset).test(response.headers.get("content-type")||""))throw Error("Invalid application content type: "+asset);
   code="VERSION_MISMATCH";
   if(navigationPaths.includes(asset)&&!(await response.clone().text()).includes("Privacy Compliance Correction Release Candidate v"+VERSION+" ·"))throw Error("Application version mismatch");
   code="CACHE_STORAGE";
   await cache.put(url,response);
  }
 }catch(e){
  try{await caches.delete(CACHE)}catch{/* Retain the original failure diagnostic. */}
  await reportInstallFailure(code,asset);
  throw e;
 }
}
self.addEventListener("install",event=>event.waitUntil(install()));
// No skipWaiting or clients.claim: existing clients keep their version until closed.
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name)})()));
function requestKey(request){
 if(request.method!=="GET")return null;
 const url=new URL(request.url);
 if(url.search||url.hash)return null;
 if(request.mode==="navigate")return navigationKeys.get(url.href)||null;
 return assetSet.has(url.href)?url.href:null;
}
self.addEventListener("fetch",event=>{
 const key=requestKey(event.request);if(!key)return;
 event.respondWith((async()=>{
  const response=await caches.match(key,{cacheName:CACHE,ignoreVary:true});
  // Never mix a partially evicted snapshot with network assets of another release.
  return response||new Response("Toolbox offline application cache is incomplete. Close all Toolbox tabs, reconnect and remove/rebuild the application cache using Settings if available, or clear this site's cached data.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
 })());
});
async function status(){
 const present=await Promise.all(assetURLs.map(url=>caches.match(url,{cacheName:CACHE,ignoreVary:true})));
 return {version:VERSION,complete:present.every(Boolean),cached:present.filter(Boolean).length,total:assetURLs.length};
}
self.addEventListener("message",event=>{
 if(event.data?.type!=="TOOLBOX_STATUS"||!event.ports?.[0])return;
 // No payload is accepted or stored.
 event.waitUntil(status().then(value=>event.ports[0].postMessage(value)).catch(()=>event.ports[0].postMessage({version:VERSION,complete:false})));
});
