"use strict";
(function(g){
const M=g.WindowsModel,{fail,own,field,measure,instant,unsigned}=M;
const defs=Object.freeze({
system:Object.freeze(["os","build","architecture","boot","totalMemory","availableMemory","manufacturer","model"]),
hardware:Object.freeze(["kind","name","manufacturer","model","cores","capacityBytes"]),
resource:Object.freeze(["time","cpuPercent","memoryPercent","memoryBytes"]),
driver:Object.freeze(["name","version","device","status","code"])
});
const systemMap=Object.freeze({os:"OS Name",build:"OS Version",architecture:"System Type",boot:"System Boot Time",totalMemory:"Total Physical Memory",availableMemory:"Available Physical Memory",manufacturer:"System Manufacturer",model:"System Model"});
function project(parsed,kind,mapping,units={}){
if(!own(defs,kind)||!mapping||typeof mapping!=="object"||Array.isArray(mapping))fail("INVALID_MAPPING");
if(!units||typeof units!=="object"||Array.isArray(units))fail("INVALID_UNITS");
const keys=defs[kind],mapped=Object.keys(mapping);if(!mapped.length||mapped.some(k=>!keys.includes(k)||typeof mapping[k]!=="string"||!parsed.headers.includes(mapping[k])))fail("INVALID_MAPPING");
if(new Set(mapped.map(k=>mapping[k])).size!==mapped.length)fail("AMBIGUOUS_MAPPING");
return parsed.rows.map((r,i)=>{const fields=Object.create(null);for(const k of keys){const v=own(mapping,k)&&own(r.values,mapping[k])?r.values[mapping[k]]:undefined;
if(k==="boot"||k==="time")fields[k]=instant(v,units);
else if(["totalMemory","availableMemory"].includes(k)){const m=typeof v==="string"?/^(\d{1,3}(?:,\d{3})+|\d+) MB$/.exec(v.trim()):null;fields[k]=m&&r.locations?{...measure(m[1].replace(/,/g,""),"MB",["MB"]),raw:v}:measure(v,units[k],["B","KiB","MiB","GiB","MB","GB"]);}
else if(["cpuPercent","memoryPercent"].includes(k))fields[k]=measure(v,units[k],["%"],100);
else if(["capacityBytes","memoryBytes"].includes(k))fields[k]=M.byteMeasure(v,units[k]);else if(k==="cores")fields[k]=unsigned(v);
else fields[k]=field(v);}
return {ordinal:i+1,locator:r.locator,kind,status:r.status,fields};});
}
function analyse(records,kind){if(!own(defs,kind))fail("UNSUPPORTED_PROFILE");const a=records.filter(r=>r.kind===kind&&r.status!=="malformed");const out={kind,count:a.length,malformed:records.filter(r=>r.kind===kind&&r.status==="malformed").length,coverage:Object.fromEntries(defs[kind].map(k=>[k,a.filter(r=>r.fields[k].status==="known").length]))};if(kind==="resource"){out.cpu=M.stats(a.map(r=>r.fields.cpuPercent));out.memory=M.stats(a.map(r=>r.fields.memoryPercent));out.note="Recorded samples only; no live monitoring or automatic bottleneck inference.";}return out;}
g.WindowsSystem=Object.freeze({defs,systemMap,project,analyse});
})(globalThis);
