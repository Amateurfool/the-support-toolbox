"use strict";
(function(g){
const M=g.WindowsModel,{fail,own,field,unsigned,measure,instant}=M;
const definitions=Object.freeze({
service:["name","status","startMode","account"],
dependency:["dependent","dependency"],
process:["pid","name","workingSetBytes","cpuSeconds"],
startup:["name","kind","status","action"],
volume:["name","capacityBytes","freeBytes","health"],
inventory:["path","sizeBytes","modified"],
update:["kb","installed","result","title"],
policy:["name","scope","status"],
environment:["name","value","scope"],
acl:["path","trustee","type","rights","inheritance"]
});
for(const v of Object.values(definitions))Object.freeze(v);
function project(parsed,kind,mapping,units={}){
if(!own(definitions,kind)||!mapping||typeof mapping!=="object"||Array.isArray(mapping))fail("INVALID_MAPPING");
const keys=definitions[kind],mapped=Object.keys(mapping);
if(!mapped.length||mapped.some(k=>!keys.includes(k)||typeof mapping[k]!=="string"||!parsed.headers.includes(mapping[k])))fail("INVALID_MAPPING");
if(new Set(mapped.map(k=>mapping[k])).size!==mapped.length)fail("AMBIGUOUS_MAPPING");
return parsed.rows.map((r,i)=>{const fields=Object.create(null);
for(const k of keys){const v=own(mapping,k)&&own(r.values,mapping[k])?r.values[mapping[k]]:undefined;
if(k==="pid")fields[k]=unsigned(v);else if(["workingSetBytes","capacityBytes","freeBytes","sizeBytes"].includes(k))fields[k]=M.byteMeasure(v,units[k]);
else if(k==="cpuSeconds")fields[k]=measure(v,units[k],["s"]);
else if(k==="installed"||k==="modified")fields[k]=instant(v,units);
else fields[k]=field(v);}
return {ordinal:i+1,locator:r.locator,kind,status:r.status,fields};});
}
const val=(r,k)=>r.fields[k]?.status==="known"?r.fields[k].value:null;
const valid=r=>r.status!=="malformed";
function analyse(records,kind){if(!own(definitions,kind))fail("UNSUPPORTED_PROFILE");const a=records.filter(r=>r.kind===kind&&valid(r));const out={kind,count:a.length,malformed:records.filter(r=>r.kind===kind&&!valid(r)).length,coverage:Object.fromEntries(definitions[kind].map(k=>[k,a.filter(r=>val(r,k)!==null).length]))};
if(kind==="process")out.cpu=M.stats(a.map(r=>r.fields.cpuSeconds));const groupKey={service:"status",startup:"status",update:"result",policy:"scope",volume:"health",acl:"type"}[kind];if(groupKey){const counts=new Map();let omitted=0;for(const r of a){const x=val(r,groupKey);if(x===null)continue;if(x.length>256||!counts.has(x)&&counts.size>=100){omitted++;continue;}counts.set(x,(counts.get(x)||0)+1);}out.grouping={field:groupKey,counts:[...counts].map(([value,count])=>({value,count})),omitted,warning:"Exact supplied labels only; not interpreted as effective state."};}
if(kind==="volume"){let capacity=0n,free=0n,comparable=0,invalid=0;for(const r of a){const c=val(r,"capacityBytes"),f=val(r,"freeBytes");if(c===null||f===null)continue;if(BigInt(f)>BigInt(c)){invalid++;continue;}capacity+=BigInt(c);free+=BigInt(f);comparable++;}out.totals={capacityBytes:capacity.toString(),freeBytes:free.toString(),usedBytes:(capacity-free).toString(),comparable,invalid,warning:"Sum of supplied rows, not deduplicated physical storage."};}
return out;
}
function identity(s,policy){if(typeof s!=="string"||s.length>M.L.field)fail("INVALID_IDENTITY");if(policy==="exact")return s;if(policy==="ascii-insensitive")return s.replace(/[A-Z]/g,c=>c.toLowerCase());fail("CASE_POLICY");}
function graph(records,policy="ascii-insensitive"){const nodes=new Map(),edges=new Map();let malformed=0,duplicates=0;const add=s=>{const k=identity(s,policy);if(!nodes.has(k)){if(nodes.size>=M.L.nodes)fail("GRAPH_LIMIT");nodes.set(k,{name:s,aliases:[]});edges.set(k,new Set());}else if(nodes.get(k).name!==s&&!nodes.get(k).aliases.includes(s)){if(nodes.get(k).aliases.length>=16)fail("GRAPH_ALIAS_LIMIT");nodes.get(k).aliases.push(s);}return k;};let count=0;const declared=new Set();
for(const r of records){if(!valid(r))continue;if(r.kind==="service"){const n=val(r,"name");if(n!==null){const k=add(n);if(declared.has(k))duplicates++;declared.add(k);}}}
for(const r of records){if(r.kind!=="dependency")continue;const a=val(r,"dependent"),b=val(r,"dependency");if(!valid(r)||a===null||b===null){malformed++;continue;}const x=add(a),y=add(b);if(edges.get(x).has(y)){duplicates++;continue;}if(++count>M.L.edges)fail("GRAPH_LIMIT");edges.get(x).add(y);}
const color=new Map(),cycleEdges=[];for(const root of nodes.keys()){if(color.has(root))continue;color.set(root,1);const stack=[{k:root,it:edges.get(root).values()}];while(stack.length){const top=stack.at(-1),n=top.it.next();if(n.done){color.set(top.k,2);stack.pop();continue;}if(color.get(n.value)===1){cycleEdges.push({from:top.k,to:n.value});}else if(!color.has(n.value)){color.set(n.value,1);stack.push({k:n.value,it:edges.get(n.value).values()});}}}
return {nodes:[...nodes].map(([id,n])=>({id,...n,declared:declared.has(id)})),edges:[...edges].flatMap(([from,s])=>[...s].map(to=>({from,to}))),cycleEdges,duplicates,malformed,warning:"Back edges indicate cycles in supplied graph; undeclared endpoints are not verified missing services. No execution order."};}
function path(s){M.text(s,4096);const issues=[];let kind="relative",rest=s;
if(/^\\\\[?.]\\/.test(s)){kind="extended-or-device";rest=s.slice(4);issues.push("EXTENDED_OR_DEVICE_SEMANTICS_NOT_VALIDATED");}
else if(/^\\\\/.test(s)){kind="unc";rest=s.slice(2);if(rest.split("\\").filter(Boolean).length<2)issues.push("UNC_SERVER_OR_SHARE_MISSING");}
else if(/^[A-Za-z]:[\\/]/.test(s)){kind="drive-absolute";rest=s.slice(3);}
else if(/^[A-Za-z]:/.test(s)){kind="drive-relative";rest=s.slice(2);}
else if(/^[\\/]/.test(s))kind="root-relative";
for(const segment of rest.split(/[\\/]/)){if(!segment||segment==="."||segment==="..")continue;if(/[<>:"|?*\x00-\x1f]/.test(segment))issues.push("SPECIAL_CHARACTER");if(/(?:[ .])$/.test(segment))issues.push("TRAILING_DOT_OR_SPACE");if(/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i.test(segment))issues.push("RESERVED_NAME");}
if(/%[^%]+%|\$env:/i.test(s))issues.push("UNEXPANDED_VARIABLE");if(s.includes("/"))issues.push("FORWARD_SLASH");return {kind,issues:[...new Set(issues)],warning:"Lexical inspection only; no path resolution, validity or access guarantee."};}
function compare(a,b,key,policy="exact",fields){if(!Array.isArray(fields)||fields.length>128)fail("INVALID_FIELDS");const index=rs=>{const m=new Map();let unknown=0;for(const r of rs){const x=val(r,key);if(!valid(r)||x===null){unknown++;continue;}const id=identity(x,policy);if(!m.has(id))m.set(id,[]);m.get(id).push(r);}return {m,unknown};};const x=index(a),y=index(b),rows=[];
for(const id of new Set([...x.m.keys(),...y.m.keys()])){const l=x.m.get(id)||[],r=y.m.get(id)||[];if(l.length>1||r.length>1){rows.push({id,status:"ambiguous",left:l.length,right:r.length});continue;}if(!l.length||!r.length){rows.push({id,status:l.length?"left-only":"right-only"});continue;}const changed=[],unavailable=[];for(const k of fields){const f=l[0].fields[k],h=r[0].fields[k];if(f?.status!=="known"||h?.status!=="known"||f.unit!==h.unit){unavailable.push(k);continue;}if(f.value!==h.value)changed.push(k);}rows.push({id,status:changed.length?"changed":unavailable.length?"incomplete":"unchanged",changed,unavailable});}
return {rows,unknownLeft:x.unknown,unknownRight:y.unknown,warning:"Only supplied comparable fields; no chronology, rename, cause or effective-state inference."};}
function aclNotation(s){M.text(s,4096);const m=/^(.+?):((?:\([^()\r\n]+\))+)$/.exec(s.trim());if(!m)return {status:"unsupported"};const tokens=[...m[2].matchAll(/\(([^()]+)\)/g)].map(x=>x[1]);const inheritance=tokens.filter(x=>["I","OI","CI","IO","NP"].includes(x));const deny=tokens.includes("DENY");const rights=tokens.filter(x=>!["I","OI","CI","IO","NP","DENY"].includes(x));const recognised=new Set(["F","M","RX","R","W","D","DE","RC","WDAC","WO","S","AS","MA","GR","GW","GE","GA","RD","WD","AD","REA","WEA","X","DC","RA","WA"]);const unsupported=rights.flatMap(x=>x.split(",")).filter(x=>!recognised.has(x));return {status:unsupported.length?"partial":"recognised",trustee:m[1],type:deny?"deny":"allow-reported-notation",inheritance,rights,unsupported,warning:"No effective access or complete ACL interpretation."};}
function errorCode(input,family,radix){M.text(input,64);if(!["win32","hresult","ntstatus"].includes(family)||!["hex","decimal"].includes(radix))fail("CODE_FORMAT");let n;if(radix==="hex"){if(!/^(?:0x)?[0-9a-f]{1,8}$/i.test(input))fail("CODE_FORMAT");n=BigInt("0x"+input.replace(/^0x/i,""));}else{if(!/^-?\d{1,10}$/.test(input))fail("CODE_FORMAT");n=BigInt(input);}if(n< -2147483648n||n>4294967295n)fail("CODE_RANGE");const u=Number(BigInt.asUintN(32,n));const out={family,hex:"0x"+u.toString(16).toUpperCase().padStart(8,"0"),unsigned:String(u),signed:String(Number(BigInt.asIntN(32,n))),known:null};if(family==="hresult")out.bits={severity:u>>>31,facility:(u>>>16)&0x7ff,code:u&65535};if(family==="ntstatus")out.bits={severity:u>>>30,customer:(u>>>29)&1,facility:(u>>>16)&0xfff,code:u&65535};const map=family==="win32"?{0:"ERROR_SUCCESS",2:"ERROR_FILE_NOT_FOUND",3:"ERROR_PATH_NOT_FOUND",5:"ERROR_ACCESS_DENIED",32:"ERROR_SHARING_VIOLATION",87:"ERROR_INVALID_PARAMETER",1053:"ERROR_SERVICE_REQUEST_TIMEOUT",1068:"ERROR_SERVICE_DEPENDENCY_FAIL"}:family==="hresult"?{2147500037:"E_FAIL",2147942405:"E_ACCESSDENIED"}:{3221225506:"STATUS_ACCESS_DENIED",3221225524:"STATUS_OBJECT_NAME_NOT_FOUND"};out.known=own(map,u)?map[u]:null;out.warning="Selected symbolic lookup only; no causal or system-specific interpretation.";return out;}
g.WindowsAdmin=Object.freeze({definitions,project,analyse,graph,path,compare,aclNotation,errorCode});
})(globalThis);
