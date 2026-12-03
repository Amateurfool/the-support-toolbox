"use strict";
window.toolboxPreferences=(()=>{
 const key="toolbox-workbench-v1",ids=new Set(window.toolboxRegistry.map(t=>t.id)),MAX_GROUPS=12,MAX_PINS=12,MAX_BACKUP=65536;
 const objectionKey="toolbox-appearance-disabled";
 const defaults=()=>({favourites:[],recent:[],pins:[],collections:[],historyEnabled:false});
 let historyChoice=false,legacyRecent=[],sessionOnly=false;
 function remembered(){try{return !sessionOnly&&localStorage.getItem(objectionKey)!=="1"}catch{return false}}
 const clean=(a,max=ids.size)=>Array.isArray(a)?[...new Set(a.filter(v=>ids.has(v)))].slice(0,max):[];
 const nameOf=v=>typeof v==="string"?v.trim():"";
 const validName=v=>typeof v==="string"&&v.length>=1&&v.length<=40&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(v);
 const validGroupId=v=>typeof v==="string"&&/^c[1-9]\d?$/.test(v);
 function sanitise(v){
  const x=defaults();x.favourites=clean(v?.favourites);x.pins=clean(v?.pins,MAX_PINS);x.historyEnabled=v?.historyEnabled===true;x.recent=x.historyEnabled?clean(v?.recent,10):[];
  if(Array.isArray(v?.collections)){for(const g of v.collections.slice(0,MAX_GROUPS)){const name=nameOf(g?.name);if(!validGroupId(g?.id)||!validName(name)||x.collections.some(c=>c.id===g.id||c.name.toLowerCase()===name.toLowerCase()))continue;x.collections.push({id:g.id,name,tools:clean(g.tools)})}}
  return x;
 }
 function read(){try{if(!remembered())return defaults();const raw=localStorage.getItem(key);if(!raw||raw.length>MAX_BACKUP)return defaults();const v=JSON.parse(raw),x=sanitise(v);historyChoice=v?.historyChoice===true;if(!historyChoice){legacyRecent=v?.historyEnabled===false?clean(v?.legacyRecent,10):clean(v?.recent,10);x.historyEnabled=false;x.recent=[]}return x}catch{return defaults()}}
 let state=read();
 const snapshot=()=>JSON.parse(JSON.stringify(state));
 function save(){try{if(!remembered())return false;localStorage.setItem(key,JSON.stringify({...state,historyChoice,...(!historyChoice&&legacyRecent.length?{legacyRecent}: {})}));return true}catch{return false}}
 window.addEventListener?.("storage",event=>{
  if((event.key===objectionKey&&event.newValue==="1")||event.key===null){sessionOnly=true;historyChoice=false;legacyRecent=[];state.historyEnabled=false;state.recent=[]}
  if(event.key===key){try{const v=event.newValue&&JSON.parse(event.newValue);if(!v?.historyChoice||!v.historyEnabled){state.historyEnabled=false;state.recent=[];legacyRecent=(!v?.historyChoice&&v?.historyEnabled===false)?clean(v?.legacyRecent,10):[];historyChoice=!!v?.historyChoice}}catch{state.historyEnabled=false;state.recent=[];legacyRecent=[]}}
 });
 function toggleList(which,id,max){if(!ids.has(id))return false;const a=state[which];if(a.includes(id))state[which]=a.filter(x=>x!==id);else{if(a.length>=max)throw Error("Maximum "+max+" tools.");a.push(id)}return save()}
 function moveList(a,id,delta){const i=a.indexOf(id),j=i+delta;if(![-1,1].includes(delta)||i<0||j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]];return save()}
 function group(id){const g=state.collections.find(g=>g.id===id);if(!g)throw Error("Collection unavailable.");return g}
 function uniqueName(value,except){const name=nameOf(value);if(!validName(name))throw Error("Use a collection name of 1–40 characters without control characters.");if(state.collections.some(g=>g.id!==except&&g.name.toLowerCase()===name.toLowerCase()))throw Error("Collection name already exists.");return name}
 function parseBackup(raw){
  if(typeof raw!=="string"||raw.length>MAX_BACKUP)throw Error("Backup exceeds 64 KiB text limit.");let v;try{v=JSON.parse(raw)}catch{throw Error("Invalid JSON backup.")}
  const exact=(o,keys)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
  if(!exact(v,["version","theme","workspace"])||v.version!==1||!["dark","light"].includes(v.theme))throw Error("Unsupported workspace backup.");
  const w=v.workspace;
  if(!exact(w,["favourites","recent","pins","collections","historyEnabled"])||typeof w.historyEnabled!=="boolean")throw Error("Invalid workspace fields.");
  const list=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(id=>ids.has(id))&&new Set(a).size===a.length;
  if(!list(w.favourites,ids.size)||!list(w.pins,MAX_PINS)||!list(w.recent,10)||(!w.historyEnabled&&w.recent.length)||!Array.isArray(w.collections)||w.collections.length>MAX_GROUPS)throw Error("Invalid utility list or history.");
  if(w.collections.some(g=>!exact(g,["id","name","tools"])||!validGroupId(g.id)||!validName(g.name)||g.name!==g.name.trim()||!list(g.tools,ids.size))||new Set(w.collections.map(g=>g.id)).size!==w.collections.length||new Set(w.collections.map(g=>g.name.toLowerCase())).size!==w.collections.length)throw Error("Invalid collection.");
  return {theme:v.theme,workspace:sanitise(w)};
 }
 return Object.freeze({
  get:snapshot,
  remembered,
  setRemember(enabled){if(typeof enabled!=="boolean")throw Error("Invalid preference.");sessionOnly=!enabled;if(!enabled){historyChoice=false;legacyRecent=[];state.historyEnabled=false;state.recent=[]}try{if(enabled){localStorage.removeItem(objectionKey);return save()}localStorage.setItem(objectionKey,"1");localStorage.removeItem(key);localStorage.removeItem("toolbox-theme");return true}catch{return false}},
  toggle:id=>toggleList("favourites",id,ids.size),
  togglePin:id=>toggleList("pins",id,MAX_PINS),
  move(which,id,delta){if(!["favourites","pins"].includes(which))throw Error("Invalid list.");return moveList(state[which],id,delta)},
  visit(id){if(!ids.has(id))return false;if(!state.historyEnabled)return true;state.recent=[id,...state.recent.filter(v=>v!==id)].slice(0,10);return save()},
  setHistory(enabled){if(typeof enabled!=="boolean")throw Error("Invalid history setting.");historyChoice=true;state.historyEnabled=enabled;if(enabled&&legacyRecent.length)state.recent=legacyRecent.slice();if(!enabled)state.recent=[];legacyRecent=[];return save()},
  clearRecent(){state.recent=[];legacyRecent=[];return save()},
  createCollection(value){if(state.collections.length>=MAX_GROUPS)throw Error("Maximum 12 collections.");const name=uniqueName(value);let n=1;while(state.collections.some(g=>g.id==="c"+n))n++;state.collections.push({id:"c"+n,name,tools:[]});return save()},
  renameCollection(id,value){const g=group(id);g.name=uniqueName(value,id);return save()},
  deleteCollection(id){group(id);state.collections=state.collections.filter(g=>g.id!==id);return save()},
  toggleMember(id,tool){if(!ids.has(tool))throw Error("Unknown utility.");const g=group(id);g.tools=g.tools.includes(tool)?g.tools.filter(t=>t!==tool):[...g.tools,tool];return save()},
  moveMember(id,tool,delta){return moveList(group(id).tools,tool,delta)},
  exportBackup(theme){if(!["dark","light"].includes(theme))throw Error("Invalid theme.");return JSON.stringify({version:1,theme,workspace:snapshot()},null,2)},
  parseBackup,
  importBackup(raw){const v=parseBackup(raw);state=v.workspace;historyChoice=true;legacyRecent=[];return {theme:v.theme,saved:save()}},
  reset(){state=defaults();historyChoice=false;legacyRecent=[];try{localStorage.removeItem(key);return true}catch{return false}}
 });
})();
