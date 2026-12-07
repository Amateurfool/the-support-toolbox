"use strict";
(()=>{
 const VERSION="1.9.9-rc.1",scope=new URL("./",document.baseURI).href,workerURL=new URL("sw.js",scope).href,prefix="support-toolbox::"+scope+"::",disabledKey="support-toolbox-offline-disabled",enabledKey="support-toolbox-offline-enabled";
 const el=id=>document.getElementById(id),indicator=el("offline-indicator"),detail=el("offline-status"),enable=el("offline-enable"),check=el("offline-check"),reload=el("offline-reload"),remove=el("offline-remove"),install=el("offline-install");
 if(!indicator||!detail)return;
 const supported=window.isSecureContext&&"serviceWorker" in navigator&&"caches" in window;
 let registration=null,installPrompt=null,busy=false,epoch=0,disabled=true,lastFailure="";
 try{disabled=localStorage.getItem(enabledKey)!=="1"||localStorage.getItem(disabledKey)==="1"}catch{}
 function own(reg){return reg?.scope===scope&&[reg.active,reg.waiting,reg.installing].some(w=>w?.scriptURL===workerURL)}
 function show(short,long=short){indicator.textContent=short;detail.textContent=long}
 function buttons(){enable.disabled=busy||!supported;enable.hidden=!disabled&&!!registration;check.disabled=busy||!supported||disabled||!registration;remove.disabled=busy||!supported;reload.disabled=busy;install.hidden=!installPrompt||disabled;install.disabled=busy||disabled}
 function flag(value){disabled=value;try{if(value){localStorage.setItem(disabledKey,"1");localStorage.removeItem(enabledKey)}else{localStorage.setItem(enabledKey,"1");localStorage.removeItem(disabledKey)}return true}catch{return false}}
 function statusOf(worker){return new Promise((resolve,reject)=>{const ch=new MessageChannel();const timer=setTimeout(()=>{ch.port1.close();reject(Error("Status timed out"))},3000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};try{worker.postMessage({type:"TOOLBOX_STATUS"},[ch.port2])}catch(e){clearTimeout(timer);ch.port1.close();reject(e)}})}
 async function refresh(){
  const run=++epoch;if(!supported){show("Offline unavailable","This browser or context does not support service workers and application caching.");buttons();return}
  if(disabled){show("Offline disabled","Offline access is off until you choose Enable offline access while online. To remove any cache from an older release, choose Remove offline cache and close all Toolbox windows.");buttons();return}
  if(busy)return;
  const reg=registration;if(!reg){if(lastFailure)show("Offline setup failed",lastFailure);else show("Offline not ready","Connect to the internet and enable offline access.");buttons();return}
  const controller=navigator.serviceWorker.controller;
  const active=reg.active,worker=controller?.scriptURL===workerURL?controller:active;
  if(!worker){show("Preparing offline access","The application files are being cached. Keep this tab open while online.");buttons();return}
  try{
   const result=await statusOf(worker);if(run!==epoch)return;
   if(!result.complete)show("Offline cache incomplete","Cached application files are missing. Reconnect, remove the offline cache and enable offline access again.");
   else if(reg.waiting)show("Update ready","Cached version "+result.version+". A new release is waiting. Finish work, close ALL Toolbox tabs and installed windows, then reopen online or offline to activate the cached update.");
   else if(lastFailure)show("Offline update failed","Existing cached version "+result.version+" remains available. "+lastFailure);
   else if(controller!==worker||controller?.scriptURL!==workerURL||result.version!==VERSION)show("Offline cache prepared","Cached version "+result.version+". Reload when ready to start a controlled session. Unsaved utility data will be cleared.");
   else show(navigator.onLine?"Ready for offline use":"Offline mode · cache ready","Cached version "+result.version+" · "+result.cached+"/"+result.total+" application files present. Browser storage can be evicted; offline access is not guaranteed indefinitely.");
  }catch{if(run===epoch)show("Offline status unavailable","Unable to verify the cache. Reconnect and check again.")}
  buttons();
 }
 async function pauseLegacy(){if(!supported||!disabled)return;busy=true;buttons();try{const existing=await navigator.serviceWorker.getRegistration(scope);if(disabled&&own(existing))await existing.unregister()}catch{/* A legacy registration may remain; removal is available in Settings. */}finally{busy=false;buttons();refresh()}}
 function watch(reg){
  const observe=worker=>{if(worker)worker.addEventListener("statechange",()=>{if(registration!==reg||disabled)return;if(worker.state==="redundant"&&!reg.active&&(!reg.installing||reg.installing.state==="redundant")){lastFailure=lastFailure||"The application cache could not be prepared. Check the browser developer tools Console for the failing asset, then reconnect and enable offline access again.";show("Offline setup failed",lastFailure);registration=null;buttons()}else refresh()})};
  reg.addEventListener("updatefound",()=>{observe(reg.installing);refresh()});observe(reg.installing);
 }
 async function register(){
  if(!supported||busy)return;busy=true;epoch++;lastFailure="";buttons();show("Preparing offline access","Checking application cache…");let error=false;
  try{const existing=await navigator.serviceWorker.getRegistration(scope);const reg=own(existing)?existing:await navigator.serviceWorker.register(workerURL,{scope,updateViaCache:"none"});if(!own(reg))throw Error("Unexpected service worker scope");registration=reg;watch(reg);flag(false)}
  catch{error=true;registration=null;show("Offline setup unavailable","Unable to register the application service worker. Check connectivity, browser settings and the developer tools Console for service worker errors.")}
  finally{busy=false;buttons();if(!error)refresh()}
 }
 enable.addEventListener("click",register);
 check.addEventListener("click",async()=>{if(!registration||busy)return;busy=true;epoch++;lastFailure="";buttons();show("Checking for updates","Checking for a newer application version. Active workbench data is not affected.");let failed=false;try{await registration.update()}catch{failed=true;show("Update check unavailable","Reconnect to the internet and try again.")}finally{busy=false;buttons();if(!failed)refresh()}});
 reload.addEventListener("click",()=>{if(window.confirm("Reload the Toolbox? Unsaved utility inputs, outputs and transfers will be cleared."))window.location.reload()});
 remove.addEventListener("click",async()=>{
  if(!supported||busy||!window.confirm("Disable offline access and remove cached application files? Preferences are retained. Close all Toolbox tabs and installed windows before reopening online. Current work remains until you close or reload."))return;
  busy=true;epoch++;buttons();
  try{
   const reg=await navigator.serviceWorker.getRegistration(scope);
   if(own(reg)&&reg.installing){show("Cache preparation in progress","Wait for the current cache installation or update to finish before removing offline access.");return}
   const saved=flag(true);
   if(own(reg))await reg.unregister();
   for(const name of await caches.keys())if(name.startsWith(prefix))await caches.delete(name);
   registration=null;lastFailure="";show("Offline disabled","Application cache removed. Close all Toolbox tabs and windows before reopening online. "+(saved?"Preferences retained.":"Browser storage unavailable; disabled setting may not persist."));
  }catch{show("Cache removal incomplete","Some cached files or the registration could not be removed. Close all Toolbox tabs and try again online.")}
  finally{busy=false;buttons()}
 });
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;buttons()});
 install.addEventListener("click",async()=>{const prompt=installPrompt;if(!prompt||disabled)return;installPrompt=null;buttons();try{await prompt.prompt();await prompt.userChoice}catch{show("Installation unavailable","Use your browser's install or Add to Home Screen menu if supported.")}});
 window.addEventListener("appinstalled",()=>{installPrompt=null;buttons()});
 window.addEventListener("online",refresh);window.addEventListener("offline",refresh);
 window.addEventListener("storage",e=>{if(e.key===disabledKey||e.key===enabledKey||e.key===null){try{disabled=localStorage.getItem(enabledKey)!=="1"||localStorage.getItem(disabledKey)==="1"}catch{disabled=true}if(disabled){registration=null;pauseLegacy()}else if(!registration)register();else refresh()}});
 if(supported){
  navigator.serviceWorker.addEventListener("controllerchange",()=>{lastFailure="";refresh()});
  navigator.serviceWorker.addEventListener("message",event=>{
   const data=event.data;
   if(disabled||event.source?.scriptURL!==workerURL||data?.type!=="TOOLBOX_INSTALL_FAILURE")return;
   const reasons={FETCH_FAILED:"Download failed (network, blocked request or redirect)",INVALID_RESPONSE:"Unexpected HTTP response",INVALID_CONTENT_TYPE:"Unexpected content type",VERSION_MISMATCH:"Application release mismatch",CACHE_STORAGE:"Browser cache storage failed",CACHE_COLLISION:"An existing snapshot was preserved; use scoped offline cache recovery if needed",ASSET_INTEGRITY:"Application asset does not match the release manifest",CACHE_INCOMPLETE:"Candidate cache became incomplete; earlier snapshots were preserved"};
   if(!Object.hasOwn(reasons,data.code)||typeof data.asset!=="string"||! /^(?:(?:about\/|legal\/)?index\.html|manifest\.json|assets\/[a-z0-9./_-]{1,100})?$/.test(data.asset))return;
   lastFailure=reasons[data.code]+(data.asset?" — "+data.asset:"")+". Reconnect and retry offline setup or Check for updates. See the developer tools Console for details.";
   epoch++;
   if(registration?.active)refresh();
   else{show("Offline setup failed",lastFailure);buttons()}
  });
 }
 buttons();if(supported&&!disabled)register();else if(supported)pauseLegacy();else refresh();
})();
