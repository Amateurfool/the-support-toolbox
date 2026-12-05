"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./case-model.js"):root.toolboxCaseModel,P=typeof module!=="undefined"?require("./case-package.js"):root.toolboxCasePackage;
function createSession({storage=null,notify=()=>{},delay=500}={}){
let active=null,privateNotes="",staging="",draft="",preview=null,reviewed=false,alive=true,epoch=0,stored=null,dirty=false,saveState="temporary",timer=null,pending=null;
function emit(){notify({hasCase:!!active,stored:stored!==null,dirty,saveState,privateWork:!!(privateNotes||staging||draft),reviewed:!!readReviewed()})}
function check(){if(!alive)throw Error("Case session closed")}
function invalidate(){preview=null;reviewed=false}
function stop(){if(timer!==null)clearTimeout(timer);timer=null}
function clear(){epoch++;stop();active=null;stored=null;dirty=false;privateNotes=staging=draft="";invalidate();saveState="temporary";emit()}
function get(){check();return active?M.validate(active):null}
function ensure(){check();if(!active)throw Error("Create or open a case first")}
function hasWork(){return !!(active&&(stored===null||dirty)||privateNotes||staging||draft)}
function replace(c,confirmed=false,expected=null,preserveStaging=false){check();if(hasWork()&&!confirmed)throw Error("Confirm replacement or export current work");if(pending)throw Error("Save in progress; wait or retry");const v=M.validate(c),s=preserveStaging?staging:"";clear();active=v;stored=expected;saveState=expected===null?"temporary":"saved";dirty=expected===null;staging=s;emit();return get()}
function schedule(){stop();if(stored===null||!storage?.isUnlocked())return;timer=setTimeout(()=>{timer=null;Promise.resolve().then(()=>save()).catch(()=>{})},delay)}
function edit(fn){ensure();const n=M.validate(fn(M.validate(active)));if(n.id!==active.id||n.revision<=active.revision)throw Error("Invalid case mutation");active=n;dirty=true;invalidate();saveState=stored===null?"temporary":"unsaved";schedule();emit();return get()}
function save(first=false){ensure();if(!storage?.isUnlocked())throw Error("Unlock workspace first");if(stored===null&&!first)throw Error("Explicit first case save required");if(pending)return pending;stop();const token=epoch,v=get(),expected=stored;saveState="saving";emit();pending=(async()=>{try{const rev=await storage.save(v,expected);if(!alive||token!==epoch)return false;stored=rev;dirty=active.revision!==rev;saveState=dirty?"unsaved":"saved";if(dirty)schedule();return true}catch(e){if(alive&&token===epoch){dirty=true;saveState="error"}throw e}finally{pending=null;if(alive&&token===epoch)emit()}})();return pending}
function setBuffer(kind,value){check();const max=kind==="private"?M.L.private:kind==="staging"?M.L.transfer:M.L.report;const text=M.str(value,max);if(kind==="private")privateNotes=text;else if(kind==="staging")staging=text;else if(kind==="draft")draft=text;else throw Error("Unknown temporary buffer");invalidate();emit()}
function receive(text){check();if(staging)throw Error("Temporary evidence staging is not empty");if(typeof text!=="string"||M.str(text,M.L.transfer,true)!==text.replace(/\r\n?/g,"\n"))throw Error("Invalid transfer");staging=text;invalidate();emit()}
function prepare(kind,sections){ensure();const text=kind==="report"?P.report(active,sections):kind==="package"?P.pack(active,sections):kind==="draft"?draft: "";if(!text.trim())throw Error("No output to review");preview={kind,text,revision:active.revision,epoch};reviewed=false;emit();return text}
function review(exact){ensure();if(!preview||preview.epoch!==epoch||preview.revision!==active.revision||preview.text!==exact)throw Error("Output changed; review again");reviewed=true;emit()}
function readReviewed(kind){return alive&&active&&reviewed&&preview&&preview.epoch===epoch&&preview.revision===active.revision&&(!kind||preview.kind===kind)?preview.text:""}
function destroy(confirmed=false){check();if(hasWork()&&!confirmed)throw Error("Confirm discard of temporary/unsaved work");alive=false;clear();storage?.dispose()}
return Object.freeze({get,replace,edit,save,setBuffer,receive,prepare,review,readReviewed,hasWork,clear:(confirmed=false)=>{if(hasWork()&&!confirmed)throw Error("Confirm discard");if(pending)throw Error("Save in progress");clear()},destroy,forceClear:clear,invalidate:()=>{invalidate();emit()},buffers:()=>({privateNotes,staging,draft}),state:()=>({stored,dirty,saveState,pending:!!pending})});
}
const api=Object.freeze({createSession});if(typeof module!=="undefined")module.exports=api;else root.toolboxCaseSession=api;
})(typeof window!=="undefined"?window:globalThis);
