"use strict";
(function(root){
const L=Object.freeze({cases:50,caseBytes:262144,totalBytes:8388608,packageBytes:524288,report:100000,transfer:50000,private:16384,depth:12,refs:500,page:25});
const status=Object.freeze(["New","Investigating","Awaiting information","Escalated","Resolved","Closed"]);
const states=Object.freeze(["Not started","In progress","Blocked","Done","Not applicable"]);
const classes=Object.freeze(["Reported","Observed","User-confirmed","Unverified","Synthetic"]);
const kinds=Object.freeze(["Observation","Hypothesis","Finding","Decision"]);
const hypothesis=Object.freeze(["Open","Supported","Contradicted","Inconclusive"]);
const fields=Object.freeze({reference:80,title:160,symptoms:4096,environment:4096,scope:4096,impact:4096,objective:4096,rationale:4096,proposedFix:4096,actualAction:4096,workaround:4096,outcome:4096,acceptance:4096,residual:4096,cause:4096,closureReason:4096,lessons:4096,receivingRole:200,question:4096});
const collections=Object.freeze({steps:100,evidence:100,timeline:100,actions:100,notes:50,checks:50});
const own=(o,k)=>Object.hasOwn(o,k), err=m=>{throw new Error(m)};
const bytes=s=>new TextEncoder().encode(s).length;
function str(s,max,required=false){if(typeof s!=="string"||s.length>max||/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(s)||required&&!s.trim())err("Invalid or oversized text");return s.replace(/\r\n?/g,"\n")}
function shape(o,keys){if(!o||typeof o!=="object"||Array.isArray(o)||![Object.prototype,null].includes(Object.getPrototypeOf(o))||Object.keys(o).length!==keys.length||keys.some(k=>!own(o,k)))err("Invalid record shape");}
function choice(v,values){if(!values.includes(v))err("Invalid selection");return v}
function int(v,min,max){if(!Number.isSafeInteger(v)||v<min||v>max)err("Invalid integer");return v}
function bool(v){if(typeof v!=="boolean")err("Invalid flag");return v}
function id(v){if(typeof v!=="string"||!/^[a-f0-9]{32}$/.test(v))err("Invalid identifier");return v}
function newId(){const a=new Uint8Array(16);root.crypto.getRandomValues(a);return Array.from(a,x=>x.toString(16).padStart(2,"0")).join("")}
function date(s){if(s==="")return "";const m=typeof s==="string"&&s.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?(Z|[+-]\d\d:\d\d)$/);if(!m)err("Explicit ISO time and offset required");const [y,mo,d,h,mi,se]=m.slice(1,7).map(x=>Number(x||0));const leap=y%4===0&&(y%100!==0||y%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];if(y<1||mo<1||mo>12||d<1||d>days[mo-1]||h>23||mi>59||se>59)err("Invalid calendar time");if(m[8]!=="Z"&&(Number(m[8].slice(1,3))>23||Number(m[8].slice(4))>59))err("Invalid offset");if(!Number.isFinite(Date.parse(s)))err("Invalid timestamp");return s}
function refs(a){if(!Array.isArray(a)||a.length>8)err("Reference limit");const seen=new Set();return a.map(r=>{shape(r,["id","unresolved"]);const v={id:id(r.id),unresolved:bool(r.unresolved)};if(seen.has(v.id))err("Duplicate reference");seen.add(v.id);return v})}
function row(group,r){const common=["id","text"],text=()=>str(r.text,4096,true);let v;
switch(group){
case "steps":shape(r,[...common,"state","observation","refs"]);v={id:id(r.id),text:text(),state:choice(r.state,states),observation:str(r.observation,4096),refs:refs(r.refs)};break;
case "evidence":shape(r,[...common,"source","locator","time","classification","limitations"]);v={id:id(r.id),text:text(),source:str(r.source,200,true),locator:str(r.locator,200),time:date(r.time),classification:choice(r.classification,classes),limitations:str(r.limitations,4096)};break;
case "timeline":shape(r,[...common,"time"]);v={id:id(r.id),text:text(),time:date(r.time)};break;
case "actions":shape(r,[...common,"state","role","target","refs"]);v={id:id(r.id),text:text(),state:choice(r.state,states),role:str(r.role,200),target:date(r.target),refs:refs(r.refs)};break;
case "notes":shape(r,[...common,"kind","hypothesis","refs"]);v={id:id(r.id),text:text(),kind:choice(r.kind,kinds),hypothesis:choice(r.hypothesis,["",...hypothesis]),refs:refs(r.refs)};if((v.kind==="Hypothesis")!==!!v.hypothesis)err("Invalid hypothesis state");break;
case "checks":shape(r,[...common,"kind","state","observation","refs"]);v={id:id(r.id),text:text(),kind:choice(r.kind,["Verification","Closure"]),state:choice(r.state,states),observation:str(r.observation,4096),refs:refs(r.refs)};break;
default:err("Unknown collection");
}return v}
const keys=["schema","version","id","revision","created","updated","status","archived","retentionSince","reviewedAt","impactLevel","urgency","priority","matrix","causeKnown",...Object.keys(fields),...Object.keys(collections)];
function validate(o){shape(o,keys);if(o.schema!=="toolbox-case"||o.version!==1)err("Unsupported case schema");const v={schema:o.schema,version:1,id:id(o.id),revision:int(o.revision,1,Number.MAX_SAFE_INTEGER),created:date(o.created),updated:date(o.updated),status:choice(o.status,status),archived:bool(o.archived),retentionSince:date(o.retentionSince),reviewedAt:date(o.reviewedAt),impactLevel:choice(o.impactLevel,[0,1,2,3]),urgency:choice(o.urgency,[0,1,2,3]),priority:choice(o.priority,[0,1,2,3,4,5]),matrix:[],causeKnown:bool(o.causeKnown)};
if(!v.created||!v.updated)err("Missing case timestamps");
if(!Array.isArray(o.matrix)||o.matrix.length!==3||o.matrix.some(r=>!Array.isArray(r)||r.length!==3))err("Invalid priority matrix");v.matrix=o.matrix.map(r=>r.map(n=>int(n,1,5)));
for(const [k,max] of Object.entries(fields))v[k]=str(o[k],max,k==="title");
const ids=new Set([v.id]);let n=0;for(const [k,max] of Object.entries(collections)){if(!Array.isArray(o[k])||o[k].length>max)err("Collection limit");v[k]=o[k].map(r=>{const a=row(k,r);if(ids.has(a.id))err("Duplicate identifier");ids.add(a.id);n+=a.refs?.length||0;return a})}
if(n>L.refs)err("Reference budget");const evidence=new Set(v.evidence.map(r=>r.id));for(const k of Object.keys(collections))for(const r of v[k])for(const ref of r.refs||[])if(ref.unresolved===evidence.has(ref.id))err("Invalid evidence reference");
if(bytes(JSON.stringify(v))>L.caseBytes)err("Case byte limit");return v}
function create(title,now=new Date().toISOString()){const o={schema:"toolbox-case",version:1,id:newId(),revision:1,created:now,updated:now,status:"New",archived:false,retentionSince:"",reviewedAt:"",impactLevel:0,urgency:0,priority:0,matrix:[[1,2,3],[2,3,4],[3,4,5]],causeKnown:false};for(const k of Object.keys(fields))o[k]=k==="title"?title:"";for(const k of Object.keys(collections))o[k]=[];return validate(o)}
function change(o,fn,now=new Date().toISOString()){const v=validate(o);fn(v);v.revision=int(v.revision+1,2,Number.MAX_SAFE_INTEGER);v.updated=now;return validate(v)}
function patch(o,p,now){if(!p||typeof p!=="object"||Array.isArray(p))err("Invalid patch");return change(o,v=>{for(const k of Object.keys(p)){if(!own(fields,k)&&!["impactLevel","urgency","priority","matrix","causeKnown"].includes(k))err("Unsupported edit");v[k]=p[k]}},now)}
function transition(o,s,reason="",now=new Date().toISOString()){choice(s,status);return change(o,v=>{if(s===v.status)err("No status change");if(["Resolved","Closed"].includes(v.status)||s==="Closed")str(reason,4096,true);v.status=s;if(reason)v.closureReason=str(reason,4096);v.retentionSince=["Resolved","Closed"].includes(s)||v.archived?now:"";v.reviewedAt=""},now)}
function archive(o,value,now=new Date().toISOString()){return change(o,v=>{v.archived=bool(value);v.retentionSince=value||["Resolved","Closed"].includes(v.status)?now:"";v.reviewedAt=""},now)}
function acknowledge(o,now=new Date().toISOString()){return change(o,v=>{v.reviewedAt=now},now)}
function upsert(o,k,r,now){if(!own(collections,k))err("Unknown collection");return change(o,v=>{const a=row(k,r),i=v[k].findIndex(x=>x.id===a.id);if(i===-1)v[k].push(a);else v[k][i]=a},now)}
function remove(o,k,rid,now){if(!own(collections,k))err("Unknown collection");return change(o,v=>{if(!v[k].some(x=>x.id===rid))err("Unknown item");v[k]=v[k].filter(x=>x.id!==rid);if(k==="evidence")for(const g of Object.keys(collections))for(const x of v[g])for(const ref of x.refs||[])if(ref.id===rid)ref.unresolved=true},now)}
function reorder(o,k,ids,now){if(k!=="steps")err("Unsupported ordering");return change(o,v=>{if(!Array.isArray(ids)||ids.length!==v[k].length||new Set(ids).size!==ids.length||ids.some(i=>!v[k].some(x=>x.id===i)))err("Invalid ordering");v[k]=ids.map(i=>v[k].find(x=>x.id===i))},now)}
function timeline(o){return validate(o).timeline.map((r,i)=>({r,i})).sort((a,b)=>(a.r.time?Date.parse(a.r.time):Infinity)-(b.r.time?Date.parse(b.r.time):Infinity)||a.i-b.i).map(x=>x.r)}
function due(o,days,now=Date.now()){const v=validate(o);if(![7,30,90,0].includes(days))err("Invalid review interval");return !!(days&&v.retentionSince&&now>=Math.max(Date.parse(v.retentionSince),v.reviewedAt?Date.parse(v.reviewedAt):0)+days*86400000)}
function asNew(o,now=new Date().toISOString()){const v=validate(o);v.id=newId();v.revision=1;v.created=v.updated=now;return validate(v)}
const api=Object.freeze({L,status,states,classes,kinds,hypothesis,fields,collections,bytes,str,date,newId,id,validate,create,patch,transition,archive,acknowledge,upsert,remove,reorder,timeline,due,asNew});
if(typeof module!=="undefined")module.exports=api;else root.toolboxCaseModel=api;
})(typeof window!=="undefined"?window:globalThis);
