"use strict";
(function(root){
 const scripts=typeof module!=="undefined"?require("./sql-scripts.js"):root.toolboxSQLScripts;
 const LIMIT=1000, MAX_EXPORT=1000000;
 const kinds=["sequence","integer","decimal","boolean","date","guid","name","status","null"];
 function integer(v,min,max){if(!Number.isSafeInteger(v)||v<min||v>max)throw Error("Invalid integer or range");return v}
 function rng(seed){
  let n=integer(seed,0,4294967295)>>>0;
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
 }
 function generate(c){
  if(!c||typeof c!=="object"||Array.isArray(c))throw Error("Configuration required");
  const count=integer(c.count,1,LIMIT),random=rng(c.seed??1);
  if(!Array.isArray(c.columns)||!c.columns.length||c.columns.length>20)throw Error("Choose 1–20 columns");
  const used=new Set();
  const cols=c.columns.map(x=>{
   if(!x||typeof x.name!=="string"||!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(x.name)||used.has(x.name.toLowerCase())||!kinds.includes(x.kind))throw Error("Invalid or duplicate column");
   used.add(x.name.toLowerCase());
   const nullable=x.nullPercent??0;integer(nullable,0,100);
   let min=0,max=100;
   if(x.kind==="integer"||x.kind==="decimal"){min=integer(x.min??0,-1000000,1000000);max=integer(x.max??100,min,1000000);}
   if(x.kind==="sequence"){min=integer(x.start??1,0,1000000000);if(min+count>1000001000)throw Error("Sequence limit");}
   return {name:x.name,kind:x.kind,nullable,min,max};
  });
  const pick=a=>a[Math.floor(random()*a.length)];
  const value=(x,i)=>{
   if(x.nullable&&random()*100<x.nullable)return null;
   switch(x.kind){
    case "null":return null;
    case "sequence":return x.min+i;
    case "integer":return x.min+Math.floor(random()*(x.max-x.min+1));
    case "decimal":return Math.round((x.min+random()*(x.max-x.min))*100)/100;
    case "boolean":return random()<0.5;
    case "date":return new Date(Date.UTC(2025,0,1)+Math.floor(random()*365)*86400000).toISOString().slice(0,10);
    case "name":return "Synthetic "+pick(["Amber","Birch","Cedar","Delta","Ember","Fern"])+" "+(i+1);
    case "status":return pick(["Open","Pending","Closed","Cancelled"]);
    case "guid":{const a=Array.from({length:16},()=>Math.floor(random()*256));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;const h=a.map(v=>v.toString(16).padStart(2,"0")).join("");return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);}
   }
  };
  const rows=Array.from({length:count},(_,i)=>cols.map(c=>value(c,i)));
  return {columns:cols.map(c=>({name:c.name,kind:c.kind})),rows,seed:c.seed??1,notice:"Deterministic synthetic fixtures only; GUIDs are not cryptographically random or guaranteed unique across datasets."};
 }
 function exportData(data,format="json",dialect="sqlserver",table="test_data"){
  if(!data||!Array.isArray(data.columns)||!Array.isArray(data.rows)||data.rows.length>LIMIT||!data.columns.length||data.columns.length>20)throw Error("Invalid dataset");
  const names=data.columns.map(x=>{if(!x||typeof x.name!=="string"||!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(x.name)||!kinds.includes(x.kind))throw Error("Invalid column");return x.name});
  const rows=data.rows;
  for(const row of rows){if(!Array.isArray(row)||row.length!==names.length||row.some(v=>!(v===null||typeof v==="boolean"||typeof v==="number"&&Number.isFinite(v)||typeof v==="string"&&v.length<=256&&!/[\x00-\x1f\x7f]/.test(v))))throw Error("Invalid dataset value")}
  let text,parameters=[];
  if(format==="json")text=JSON.stringify(rows.map(row=>Object.fromEntries(names.map((n,i)=>[n,row[i]]))),null,2);
  else if(format==="csv"||format==="tsv"){
   const sep=format==="csv"?",":"\t";
   // Neutralise formula-like string cells; numeric values remain numeric.
   const cell=v=>{let s=v===null?"":String(v);if(typeof v==="string"&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
   text=[names.map(cell).join(sep),...rows.map(row=>row.map(cell).join(sep))].join("\r\n");
  }else if(format==="sql"){
   const map={sequence:"integer",integer:"integer",decimal:"decimal",boolean:"boolean",date:"date",guid:"guid",name:"text",status:"text",null:"text"};
   // Generate independent bounded statements and binding records, never raw literals.
   const batchSize=Math.min(100,Math.floor(200/names.length)),parts=[];
   for(let i=0;i<rows.length;i+=batchSize){
    const batch=rows.slice(i,i+batchSize);
    const r=scripts.insert({table,columns:data.columns.map(c=>({name:c.name,type:map[c.kind]})),rows:batch.length},dialect);
    parts.push(r.sql);
    parameters.push({statement:parts.length,bindings:r.parameters.map((p,j)=>({...p,value:batch[Math.floor(j/names.length)][j%names.length]}))});
   }
   text=parts.map((s,i)=>"-- Statement "+(i+1)+" (bind separately)\n"+s).join("\n\n");
  }else throw Error("Unsupported format");
  if(text.length>MAX_EXPORT||JSON.stringify(parameters).length>MAX_EXPORT)throw Error("Output limit; reduce dataset size");
  return {text,parameters,notice:"Synthetic data only. CSV/TSV formula-like strings are prefixed with an apostrophe. SQL statements use independent parameter sets; execute only in an authorised test environment."};
 }
 function scratchpad(){
  const tabs=new Map();let next=1,active=null,closed=false;
  const check=()=>{if(closed)throw Error("Scratchpad closed")};
  const dialects=["sqlserver","mysql","postgres","sqlite"];
  const validate=t=>{
   if(!t||typeof t.title!=="string"||!t.title.trim()||t.title.length>80||!dialects.includes(t.dialect)||typeof t.sql!=="string"||t.sql.length>100000||typeof t.notes!=="string"||t.notes.length>10000)throw Error("Invalid scratchpad tab");
   return {title:t.title,dialect:t.dialect,sql:t.sql,notes:t.notes};
  };
  function add(t={title:"Query",dialect:"sqlserver",sql:"",notes:""}){
   check();if(tabs.size>=10)throw Error("Tab limit");const v=validate(t),id=String(next++);tabs.set(id,v);active=id;return id;
  }
  function get(){check();return {active,tabs:Array.from(tabs,([id,t])=>({id,...t}))}}
  function update(id,t){check();if(!tabs.has(id))throw Error("Unknown tab");tabs.set(id,validate({...tabs.get(id),...t}));}
  function select(id){check();if(!tabs.has(id))throw Error("Unknown tab");active=id;}
  function remove(id){check();if(!tabs.has(id))throw Error("Unknown tab");tabs.delete(id);if(active===id)active=tabs.keys().next().value??null;if(!active)add();}
  function serialize(){check();return JSON.stringify({version:1,tabs:Array.from(tabs.values()),activeIndex:Array.from(tabs.keys()).indexOf(active)},null,2)}
  function restore(text){
   check();if(typeof text!=="string"||text.length>1500000)throw Error("Import limit");
   const p=JSON.parse(text);
   if(!p||p.version!==1||!Array.isArray(p.tabs)||!p.tabs.length||p.tabs.length>10||!Number.isInteger(p.activeIndex)||p.activeIndex<0||p.activeIndex>=p.tabs.length)throw Error("Invalid scratchpad import");
   const clean=p.tabs.map(validate);tabs.clear();for(const t of clean)add(t);active=Array.from(tabs.keys())[p.activeIndex];
  }
  function destroy(){tabs.clear();active=null;closed=true}
  add();
  return Object.freeze({add,get,update,select,remove,serialize,restore,destroy});
 }
 const api=Object.freeze({generate,exportData,scratchpad,kinds:Object.freeze(kinds)});
 if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLWorkspace=api;
})(typeof window!=="undefined"?window:globalThis);
