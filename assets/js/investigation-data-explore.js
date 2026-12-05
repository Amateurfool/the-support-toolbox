"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const p=node?require("./investigation-data-parser.js"):root.toolboxInvestigationDataParser;
const {limits:L,fail,fields,scalarText}=m;
function column(t,id){const i=t.columns.findIndex(c=>c.id===id);if(i<0)fail("UNKNOWN_COLUMN");return i}
function text(c){return c.kind==="missing"||c.kind==="null"?"":String(c.value)}
function formula(t,row,ix){if(t.formulaCount===undefined)return undefined;return t.formulaLocations.some(f=>f.row===row.locator.worksheetRow&&f.column===ix+1)?true:t.formulaDetailsTruncated?"unknown":false}
function page(t,a={}){
 fields(a,["offset","pageSize","filter","sort"]);const offset=a.offset??0,size=a.pageSize??L.pageRows;
 if(!Number.isSafeInteger(offset)||offset<0||!Number.isInteger(size)||size<1||size>L.pageRows)fail("INVALID_PAGE");
 let rows=t.rows;
 if(a.filter!==undefined){fields(a.filter,["column","literal"]);const ix=column(t,a.filter.column),q=scalarText(a.filter.literal,1024);rows=rows.filter(r=>r.cells[ix].kind==="text"&&r.cells[ix].value.includes(q))}
 if(a.sort!==undefined){fields(a.sort,["column","kind","direction"]);const ix=column(t,a.sort.column),{kind,direction}=a.sort;if(!["text","number"].includes(kind)||!["asc","desc"].includes(direction))fail("INVALID_SORT");
  rows=rows.slice().sort((a,b)=>{const x=a.cells[ix],y=b.cells[ix],validX=x.kind===kind,validY=y.kind===kind;if(validX!==validY)return validX?-1:1;if(!validX)return a.ordinal-b.ordinal;let cmp=kind==="number"?m.compareNumber(x.value,y.value):x.value===y.value?0:x.value<y.value?-1:1;return (direction==="asc"?cmp:-cmp)||a.ordinal-b.ordinal})}
 const out=[];let used=0;const enc=new TextEncoder();
 for(const r of rows.slice(offset,offset+size)){const cells=r.cells.map((c,ix)=>{const f=formula(t,r,ix),projected=f===undefined?c:{...c,formulaPresent:f};const v=text(c);if(v.length<=512)return projected;let end=512;if(v.charCodeAt(end-1)>=0xd800&&v.charCodeAt(end-1)<=0xdbff)end--;return {...projected,value:v.slice(0,end),truncated:true,originalUnits:v.length}});const item={ordinal:r.ordinal,locator:r.locator,cells};const n=enc.encode(JSON.stringify(item)).length;if(used+n>L.pageBytes-8192)break;out.push(item);used+=n}
 return {total:rows.length,offset,shown:out.length,next:offset+out.length<rows.length?offset+out.length:null,rows:out,completeCount:true,...(t.formulaCount===undefined?{}:{formulaCount:t.formulaCount,formulaDetailsTruncated:t.formulaDetailsTruncated}),previewTruncated:out.length<Math.min(size,Math.max(0,rows.length-offset))||out.some(r=>r.cells.some(c=>c.truncated))}
}
function detail(t,ordinal,id){if(!Number.isSafeInteger(ordinal)||ordinal<1||ordinal>t.rows.length)fail("UNKNOWN_ROW");const r=t.rows[ordinal-1],ix=column(t,id),c=r.cells[ix],f=formula(t,r,ix);if(new TextEncoder().encode(JSON.stringify(c)).length>65536-1024)fail("DETAIL_LIMIT");return {ordinal,locator:r.locator,cell:f===undefined?c:{...c,formulaPresent:f}}}
function profile(t){
 return {records:t.recordCount,columns:t.columns.map((col,i)=>{
 const counts={missing:0,null:0,empty:0,whitespace:0,text:0,number:0,boolean:0,nested:0};let min=null,max=null,groups=new Map(),complete=true;const candidates={decimalLexical:0,booleanLiteral:0,isoDateLexical:0,leadingZeroIdentifier:0};
 for(const r of t.rows){const c=r.cells[i];if(c.kind==="text"){counts.text++;if(c.value==="")counts.empty++;else if(!c.value.trim())counts.whitespace++;if(/^[+-]?0[0-9]+$/.test(c.value))candidates.leadingZeroIdentifier++;if(["true","false"].includes(c.value))candidates.booleanLiteral++;if(/^\d{4}-\d{2}-\d{2}$/.test(c.value))candidates.isoDateLexical++;if(c.value.length<=128&&/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/.test(c.value))try{m.decimal(c.value);candidates.decimalLexical++}catch{}}else counts[c.kind]++;
 if(c.kind==="number"){if(min===null||m.compareNumber(c.value,min)<0)min=c.value;if(max===null||m.compareNumber(c.value,max)>0)max=c.value}
 // Distinct typed representation, not implicit numeric normalization; no raw value distribution in summary.
 const key=JSON.stringify(c);if(groups.has(key))groups.set(key,groups.get(key)+1);else if(groups.size<500)groups.set(key,1);else complete=false;
 }
 return {id:col.id,counts,typeCandidates:candidates,distinctRepresentations:groups.size,distinctComplete:complete,numericMin:min,numericMax:max,groupCounts:[...groups.values()].sort((a,b)=>b-a).slice(0,20)};
 }),limitations:["Text counts include empty and whitespace subsets. Distinct values are typed representations; capped counts are lower bounds. Numeric min/max use only explicitly numeric cells. Text type candidates are lexical observations, not inferred types or date validation."]};
}
function schema(t){
 const paths=new Map();let pathComplete=true,nodes=0,outputUnits=0;
 function visit(n,path){if(++nodes>L.nodes)fail("SCHEMA_NODE_LIMIT");const key=JSON.stringify(path);if(key.length>512){pathComplete=false;return}let entry=paths.get(key);if(!entry){if(paths.size>=500||outputUnits+key.length>60000){pathComplete=false;return}entry={path,kinds:new Set(),occurrences:0};paths.set(key,entry);outputUnits+=key.length}entry.kinds.add(n.kind);entry.occurrences++;
 if(n.kind==="object")for(const k of n.keys||Object.keys(n.value))visit(n.value[k],[...path,{field:k}]);else if(n.kind==="array")for(const x of n.value)visit(x,[...path,{arrayElement:true}])}
 for(const r of t.rows)for(let i=0;i<r.cells.length;i++){const c=r.cells[i];if(c.kind==="nested")visit(m.parseJSON(c.value),[{field:t.columns[i].label}])}
 return {records:t.recordCount,columns:t.columns.map((c,i)=>({id:c.id,label:c.label,observedKinds:[...new Set(t.rows.map(r=>r.cells[i].kind))],missing:t.rows.reduce((n,r)=>n+(r.cells[i].kind==="missing"),0)})),nestedPaths:[...paths.values()].map(x=>({path:x.path,kinds:[...x.kinds],occurrences:x.occurrences})),nestedPathsComplete:pathComplete,...(t.formulaCount===undefined?{}:{formulaCount:t.formulaCount,formulaDetailsTruncated:t.formulaDetailsTruncated}),limitations:["Observed structure, not declared business schema. Nested paths are capped and not flattened; array-element occurrences are not distinct record counts."]};
}
function quality(t){const p=profile(t);return {...p,findings:p.columns.flatMap(c=>[["missing",c.counts.missing],["null",c.counts.null],["empty",c.counts.empty],["whitespace",c.counts.whitespace],["nested",c.counts.nested],["leading-zero-text",c.typeCandidates.leadingZeroIdentifier]].filter(x=>x[1]>0).map(([code,count])=>({column:c.id,code,count}))),limitations:[...p.limitations,"Observations are not defects without confirmed business constraints."]}}
function diagnose(text,header=true){
 if(typeof header!=="boolean")fail("INVALID_DELIMITED_PROFILE");m.bytes(text,L.sourceBytes);
 const candidates=[",","\t",";","|"].map(delimiter=>{try{const t=p.delimited(text,{delimiter,header});return {delimiter,status:"valid-profile",records:t.recordCount,columns:t.columnCount}}catch(e){return {delimiter,status:"rejected-profile",code:e.code||"INVALID_INPUT",line:e.line??null,record:e.record??null}}});
 const multi=candidates.filter(c=>c.status==="valid-profile"&&c.columns>1);return {candidates,status:multi.length===1?"one-multicolumn-candidate":multi.length>1?"ambiguous":"inconclusive",suggested:multi.length===1?multi[0].delimiter:null,limitations:["Candidate observations only; confirm delimiter and header. A valid single-column profile is not proof of intended format."]};
}
const api=Object.freeze({column,page,detail,profile,quality,schema,diagnose});
if(node)module.exports=api;else root.toolboxInvestigationDataExplore=api;
})(typeof self!=="undefined"?self:globalThis);
