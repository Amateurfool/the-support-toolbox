"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const e=node?require("./investigation-data-explore.js"):root.toolboxInvestigationDataExplore;
const {fail,fields,scalarText}=m;
function date(s,profile="iso-date"){
 if(typeof s!=="string"||s.length>64)return {status:"invalid"};let y,mo,d,tail="";
 if(profile==="iso-date"||profile==="iso-time"){const r=/^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(s);if(!r)return {status:"invalid"};[y,mo,d]=r.slice(1,4).map(Number);tail=r[4]}
 else if(["dmy-slash","mdy-slash","dmy-dash","mdy-dash"].includes(profile)){const sep=profile.endsWith("slash")?"/":"-",parts=s.split(sep);if(parts.length!==3||!/^\d{2}$/.test(parts[0])||!/^\d{2}$/.test(parts[1])||!/^\d{4}$/.test(parts[2]))return {status:"invalid"};[d,mo,y]=parts.map(Number);if(profile.startsWith("mdy"))[d,mo]=[mo,d]}
 else return {status:"unsupported"};
 const leap=y%4===0&&(y%100!==0||y%400===0);if(y<1||mo<1||mo>12||d<1||d>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][mo-1])return {status:"invalid"};
 const iso=String(y).padStart(4,"0")+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");
 if(profile==="iso-time"){const z=/^T(\d{2}):(\d{2}):(\d{2})(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})?$/.exec(tail);if(!z||+z[1]>23||+z[2]>59||+z[3]>59)return {status:"invalid"};if(!z[5]||z[5]==="-00:00")return {status:"ambiguous",reason:"OFFSET_UNRESOLVED"};if(z[5]!=="Z"&&(+z[5].slice(1,3)>23||+z[5].slice(4)>59))return {status:"invalid"};return {status:"valid",iso:iso+tail,offset:z[5]}}
 if(tail)return {status:"invalid"};return {status:"valid",iso,ambiguousOtherProfile:!profile.startsWith("iso")&&d<=12&&mo<=12&&d!==mo};
}
function typed(c,type,profile){
 if(c.kind==="missing"||c.kind==="null")return "absent";if(c.kind==="nested")return "unsupported";
 if(type==="text")return c.kind==="text"?"valid":"invalid";
 if(type==="boolean")return c.kind==="boolean"||c.kind==="text"&&["true","false"].includes(c.value)?"valid":"invalid";
 if(type==="date")return c.kind==="text"?date(c.value,profile).status:"invalid";
 if(type==="integer"||type==="decimal"){if(!["text","number"].includes(c.kind))return "invalid";try{const x=m.decimal(c.value);return type==="integer"&&x.scale<0?"invalid":"valid"}catch(e){return /LIMIT/.test(e.code||"")?"unsupported":"invalid"}}
 return "unsupported";
}
function rule(t,r){
 fields(r,["column","kind","type","profile","min","max","values","allowNull","allowEmpty"]);const ix=e.column(t,r.column);
 if(!["required","type","length","range","allowed"].includes(r.kind))fail("UNSUPPORTED_RULE");
 const allowed={required:["allowNull","allowEmpty"],type:["type","profile"],length:["min","max"],range:["min","max"],allowed:["values"]}[r.kind];
 if(Object.keys(r).some(k=>!["column","kind",...allowed].includes(k)))fail("UNSUPPORTED_RULE_FIELD");
 if(r.kind==="required"&&[r.allowNull,r.allowEmpty].some(v=>v!==undefined&&typeof v!=="boolean"))fail("INVALID_RULE");
 if(r.kind==="type"){if(!["text","boolean","integer","decimal","date"].includes(r.type))fail("UNSUPPORTED_TYPE");if(r.type==="date"&&!["iso-date","iso-time","dmy-slash","mdy-slash","dmy-dash","mdy-dash"].includes(r.profile))fail("UNSUPPORTED_DATE_PROFILE");if(r.type!=="date"&&r.profile!==undefined)fail("UNSUPPORTED_RULE_FIELD")}
 if(r.kind==="length"&&(!Number.isInteger(r.min)||!Number.isInteger(r.max)||r.min<0||r.max<r.min||r.max>65536))fail("INVALID_RULE");
 if(r.kind==="range"&&(typeof r.min!=="string"||typeof r.max!=="string"||m.compareNumber(r.min,r.max)>0))fail("INVALID_RULE");
 if(r.kind==="allowed"){if(!Array.isArray(r.values)||!r.values.length||r.values.length>100||new Set(r.values).size!==r.values.length)fail("INVALID_RULE");r.values.forEach(v=>scalarText(v,1024))}
 return {r,ix};
}
function validate(t,rules){
 if(!Array.isArray(rules)||!rules.length||rules.length>100||rules.length*t.recordCount>5000000)fail("RULE_LIMIT");
 const rs=rules.map(r=>rule(t,r));let checked=0,passed=0,failed=0,unsupported=0;const details=[];let used=0;
 for(const row of t.rows)for(let i=0;i<rs.length;i++){const {r,ix}=rs[i],c=row.cells[ix];let status="valid";
 if(r.kind==="required"){status=c.kind==="missing"||c.kind==="null"&&!r.allowNull||c.kind==="text"&&c.value===""&&!r.allowEmpty?"invalid":"valid"}
 else if(c.kind==="missing"||c.kind==="null")status="absent";
 else if(r.kind==="type")status=typed(c,r.type,r.profile);
 else if(r.kind==="length"){if(c.kind!=="text")status="unsupported";else{let n=0;for(const ch of c.value)n++;status=n>=r.min&&n<=r.max?"valid":"invalid"}}
 else if(r.kind==="range"){if(c.kind!=="number"&&c.kind!=="text")status="unsupported";else{try{status=m.compareNumber(c.value,r.min)>=0&&m.compareNumber(c.value,r.max)<=0?"valid":"invalid"}catch(err){status=/LIMIT/.test(err.code||"")?"unsupported":"invalid"}}}
 else if(r.kind==="allowed")status=c.kind==="text"?(r.values.includes(c.value)?"valid":"invalid"):"unsupported";
 checked++;if(status==="valid")passed++;else{if(status==="invalid")failed++;else unsupported++;const d={ordinal:row.ordinal,column:r.column,rule:i+1,status};const n=JSON.stringify(d).length+1;if(details.length<2000&&used+n<200000){details.push(d);used+=n}}
 }
 return {checked,passed,failed,unsupported,status:failed?"fails-supported-rules":unsupported?"inconclusive":"passes-supported-profile",details,detailTruncated:failed+unsupported>details.length,completeCount:true};
}
function characters(t,id){
 const ix=e.column(t,id),counts={whitespace:0,control:0,zeroWidth:0,bom:0};let hits=0,unsupported=0;const details=[];
 for(const r of t.rows){const c=r.cells[ix];if(c.kind!=="text"){if(c.kind==="nested")unsupported++;continue}let pos=0;
 for(const ch of c.value){const cp=ch.codePointAt(0),tags=[];if(/\s/u.test(ch))tags.push("whitespace");if(cp<32||cp>=127&&cp<=159)tags.push("control");if([0x200b,0x200c,0x200d,0x2060,0x180e].includes(cp))tags.push("zeroWidth");if(cp===0xfeff)tags.push("bom");if(tags.length){hits++;tags.forEach(k=>counts[k]++);if(details.length<1000)details.push({ordinal:r.ordinal,utf16Offset:pos,codePoint:"U+"+cp.toString(16).toUpperCase().padStart(4,"0"),tags})}pos+=ch.length}
 }
 return {counts,hits,unsupported,details,detailTruncated:hits>details.length,limitations:["Selected code points only; legitimate whitespace and format characters are not automatically errors."]};
}
const api=Object.freeze({date,typed,validate,characters});
if(node)module.exports=api;else root.toolboxInvestigationDataQuality=api;
})(typeof self!=="undefined"?self:globalThis);
