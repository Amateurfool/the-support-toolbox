"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const q=node?require("./investigation-data-quality.js"):root.toolboxInvestigationDataQuality;
const {fail,fields,scalarText,limits:L}=m;
const forbidden=new Set(["__proto__","constructor","prototype"]);
function text(v){return Object.freeze({kind:"text",value:scalarText(v)})}
function make(cols,rows,history){
 const names=new Set();if(cols.length>100||rows.length>50000||rows.length*cols.length>2000000)fail("DERIVED_LIMIT");
 cols=cols.map((label,i)=>{scalarText(label,256);if(!label.trim()||names.has(label)||forbidden.has(label))fail("INVALID_HEADER");names.add(label);return Object.freeze({id:"c"+(i+1),label})});
 let bytes=0,units=0;const enc=new TextEncoder();
 function account(s){units+=s.length;bytes+=enc.encode(s).length;if(bytes>10*1048576||units>L.decodedUnits)fail("DERIVED_LIMIT")}
 account(JSON.stringify(cols));
 const out=rows.map((r,i)=>{const z={ordinal:i+1,locator:Object.freeze({derivedOrdinal:i+1}),cells:Object.freeze(r.slice())};account(JSON.stringify(z));return Object.freeze(z)});
 return Object.freeze({profile:"derived-v1",columns:Object.freeze(cols),rows:Object.freeze(out),recordCount:rows.length,columnCount:cols.length,byteLength:bytes,decodedUnits:units,history:Object.freeze(history.slice())});
}
function transform(t,steps){
 if(!Array.isArray(steps)||!steps.length||steps.length>20)fail("STEP_LIMIT");
 if(t.rows.some(r=>r.cells.some(c=>c.kind==="nested")))fail("NESTED_TRANSFORMATION_UNSUPPORTED");
 let labels=t.columns.map(c=>c.label),rows=t.rows.map(r=>r.cells.slice()),history=[],changed=0,warnings=[];
 const ix=id=>{const i=labels.indexOf(id);if(i<0)fail("UNKNOWN_FIELD");return i};
 for(const step of steps){
 fields(step,["op","field","name","value","fields","profile"]);const op=step.op;
 const allowed={trim:["field"],lower:["field"],upper:["field"],newline:["field"],date:["field","profile"],rename:["field","name"],select:["fields"],add:["name","value"]}[op];
 if(!Array.isArray(allowed)||Object.keys(step).some(k=>k!=="op"&&!allowed.includes(k)))fail("UNSUPPORTED_TRANSFORMATION");
 let n=0,collisions=0;
 if(["trim","lower","upper","newline","date"].includes(op)){
  const i=ix(step.field),seen=new Map();rows=rows.map(r=>{const c=r[i];if(c.kind==="missing"||c.kind==="null")return r;if(c.kind!=="text")fail("TEXT_TRANSFORMATION_REQUIRED");let v=c.value;
   if(op==="trim")v=v.trim();else if(op==="lower")v=v.toLowerCase();else if(op==="upper")v=v.toUpperCase();else if(op==="newline")v=v.replace(/\r\n?/g,"\n");else {if(!["iso-date","dmy-slash","mdy-slash","dmy-dash","mdy-dash"].includes(step.profile))fail("UNSUPPORTED_DATE_PROFILE");const d=q.date(v,step.profile);if(d.status!=="valid")fail("DATE_TRANSFORMATION_UNRESOLVED");v=d.iso}
   if(seen.has(v)&&seen.get(v)!==c.value)collisions++;else if(!seen.has(v))seen.set(v,c.value);
   if(v===c.value)return r;const out=r.slice();out[i]=text(v);n++;return out});
  if(n)warnings.push("VALUE_REPRESENTATION_CHANGED");if(collisions)warnings.push("NORMALISATION_COLLISION");
 }else if(op==="rename"){const i=ix(step.field);scalarText(step.name,256);if(labels.includes(step.name)||forbidden.has(step.name)||!step.name.trim())fail("INVALID_HEADER");labels[i]=step.name}
 else if(op==="select"){if(!Array.isArray(step.fields)||!step.fields.length||new Set(step.fields).size!==step.fields.length)fail("INVALID_SELECTION");const indices=step.fields.map(ix);if(indices.length<labels.length)warnings.push("COLUMNS_OMITTED");labels=indices.map(i=>labels[i]);rows=rows.map(r=>indices.map(i=>r[i]))}
 else if(op==="add"){scalarText(step.name,256);if(labels.length>=100||labels.includes(step.name)||forbidden.has(step.name)||!step.name.trim()||rows.length*(labels.length+1)>L.cells)fail("INVALID_HEADER_OR_CELL_LIMIT");const c=text(step.value);labels.push(step.name);rows=rows.map(r=>[...r,c])}
 else fail("UNSUPPORTED_TRANSFORMATION");
 // Recheck size after every step, not only final output.
 make(labels,rows,[]);changed+=n;history.push(Object.freeze({operation:op,changedCells:n,collisions}));
 }
 return {dataset:make(labels,rows,history),before:{rows:t.recordCount,columns:t.columnCount},after:{rows:rows.length,columns:labels.length},changedCells:changed,warnings:[...new Set(warnings)]};
}
function split(t,start,end){
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end<start||end>t.recordCount)fail("INVALID_ROW_RANGE");
 if(t.rows.some(r=>r.cells.some(c=>c.kind==="nested")))fail("NESTED_TRANSFORMATION_UNSUPPORTED");
 return make(t.columns.map(c=>c.label),t.rows.slice(start-1,end).map(r=>r.cells),[{operation:"split",start,end}]);
}
function splitGroup(t,column,kind,value){
 const ix=t.columns.findIndex(c=>c.id===column);if(ix<0||!["text","number","boolean","null","missing"].includes(kind))fail("INVALID_GROUP_SELECTION");
 if(t.rows.some(r=>r.cells.some(c=>c.kind==="nested")))fail("NESTED_TRANSFORMATION_UNSUPPORTED");
 if(kind==="text")scalarText(value);else if(kind==="number")m.decimal(value);else if(kind==="boolean"&&!["true","false"].includes(value))fail("INVALID_GROUP_VALUE");
 const rows=t.rows.filter(r=>{const c=r.cells[ix];if(c.kind!==kind)return false;return kind==="missing"||kind==="null"||kind==="number"&&m.compareNumber(c.value,value)===0||kind==="boolean"&&c.value===(value==="true")||kind==="text"&&c.value===value});
 return make(t.columns.map(c=>c.label),rows.map(r=>r.cells),[{operation:"split-group",matchedRecords:rows.length}]);
}
function append(a,b,pairs){
 if(!Array.isArray(pairs)||pairs.length!==a.columnCount||a.recordCount+b.recordCount>L.rows||(a.recordCount+b.recordCount)*a.columnCount>L.cells)fail("INVALID_APPEND_OR_LIMIT");
 if([a,b].some(t=>t.rows.some(r=>r.cells.some(c=>c.kind==="nested"))))fail("NESTED_TRANSFORMATION_UNSUPPORTED");
 const used=new Set(),ix=a.columns.map(c=>{const matches=pairs.filter(p=>{fields(p,["left","right"]);return p.left===c.id});if(matches.length!==1)fail("INVALID_MAPPING");const i=b.columns.findIndex(x=>x.id===matches[0].right);if(i<0||used.has(i))fail("INVALID_MAPPING");used.add(i);return i});
 if(used.size!==b.columnCount)fail("UNMAPPED_COLUMN");
 return make(a.columns.map(c=>c.label),[...a.rows.map(r=>r.cells),...b.rows.map(r=>ix.map(i=>r.cells[i]))],[{operation:"append"}]);
}
function synthetic({seed=1,rows=100,defects=false,template="inventory"}={}){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(rows)||rows<1||rows>10000||typeof defects!=="boolean"||!["inventory","migration","transactions"].includes(template))fail("SYNTHETIC_LIMIT");
 let x=seed>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x};
 const data=[];for(let i=0;i<rows;i++){const bad=defects&&(i+1)%10===0;data.push([text("FICTIONAL-"+String(bad?i:i+1).padStart(6,"0")),text(["North","South","East","West"][rand()%4]),Object.freeze({kind:"number",value:String(rand()%10000)}),text(bad?"2026-02-30":"2026-01-"+String(1+rand()%28).padStart(2,"0"))])}
 if(template==="migration")return make(["Record ID","Parent ID","State","Date"],data.map((r,i)=>[r[0],text("PARENT-"+(defects&&(i+1)%10===0?"MISSING":String(1+i%5))),text(i%2?"Complete":"Pending"),r[3]]),[{operation:"synthetic",seed,defects,template}]);
 if(template==="transactions")return make(["Transaction ID","Group","Amount","Date","Settled"],data.map((r,i)=>[...r,Object.freeze({kind:"boolean",value:i%2===0})]),[{operation:"synthetic",seed,defects,template}]);
 return make(["ID","Group","Amount","Date"],data,[{operation:"synthetic",seed,defects,template}]);
}
const api=Object.freeze({transform,split,splitGroup,append,synthetic});
if(node)module.exports=api;else root.toolboxInvestigationDataTransform=api;
})(typeof self!=="undefined"?self:globalThis);
