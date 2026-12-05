"use strict";
(function(g){
const M=g.WindowsModel,{L,fail}=M;
function parse(text){
g.WindowsParser.checkText(text);const lines=text.split(/\r\n|\r|\n/);if(lines[0]?.replace(/^\uFEFF/,"")!=="Windows Registry Editor Version 5.00")fail("REGISTRY_HEADER");
const records=[];let key=null,deleted=false;
function append(r){if(records.length>=L.records)fail("RECORD_LIMIT");records.push(r);}
function quoted(s){if(!/^"(?:[^"\\]|\\["\\])*"$/.test(s))return null;return s.slice(1,-1).replace(/\\(["\\])/g,"$1");}
for(let i=1;i<lines.length;i++){let start=i+1,line=lines[i].trim();if(!line||line.startsWith(";"))continue;
const section=/^\[(-?)(HKEY_(?:LOCAL_MACHINE|CURRENT_USER|CLASSES_ROOT|USERS|CURRENT_CONFIG)(?:\\[^\]\r\n]+)?)\]$/i.exec(line);
if(section){key=section[2];deleted=!!section[1];append({kind:"key",key,status:"recognised",directive:deleted?"delete":"present",locator:{startLine:start,endLine:start}});continue;}
if(!key||deleted){append({kind:"unsupported",key,status:"malformed",locator:{startLine:start,endLine:start}});continue;}
const m=/^(@|"(?:[^"\\]|\\["\\])*")=(.*)$/.exec(line);if(!m){append({kind:"unsupported",key,status:"malformed",locator:{startLine:start,endLine:start}});continue;}
let rhs=m[2],name=m[1]==="@"?null:quoted(m[1]);if(/^hex(?:\([0-9a-f]+\))?:/i.test(rhs)){while(rhs.endsWith("\\")){if(++i>=lines.length)fail("REGISTRY_CONTINUATION");rhs=rhs.slice(0,-1)+lines[i].trim();if(rhs.length>L.field)fail("FIELD_LIMIT");}}
let type="unsupported",value=null,status="partial";if(rhs==="-"){type="delete";status="recognised";}else if(quoted(rhs)!==null){type="string";value=quoted(rhs);status="recognised";}else if(/^dword:[0-9a-f]{8}$/i.test(rhs)){type="dword";value=rhs.slice(6).toLowerCase();status="recognised";}else{const h=/^hex(?:\(([0-9a-f]+)\))?:(.*)$/i.exec(rhs);if(h&&/^(?:[0-9a-f]{2}(?:,[0-9a-f]{2})*)?$/i.test(h[2])){type=h[1]?"hex("+h[1].toLowerCase()+")":"hex";value=h[2].toLowerCase();status="recognised";}}
append({kind:"value",key,name,type,value,status,locator:{startLine:start,endLine:i+1}});
}
return records;
}
function compare(a,b,view){if(!["32-bit","64-bit","declared-same"].includes(view))fail("REGISTRY_VIEW");const index=rs=>{const m=new Map();let unsupported=0;for(const r of rs){if(r.kind!=="value"||r.status!=="recognised"||r.type==="delete"){unsupported++;continue;}const id=JSON.stringify([r.key.toLowerCase(),r.name===null?null:r.name.toLowerCase()]);if(!m.has(id))m.set(id,[]);m.get(id).push(r);}return {m,unsupported};};const x=index(a),y=index(b),rows=[];for(const id of new Set([...x.m.keys(),...y.m.keys()])){const l=x.m.get(id)||[],r=y.m.get(id)||[];rows.push({id,status:l.length>1||r.length>1?"ambiguous":!l.length?"right-only":!r.length?"left-only":l[0].type!==r[0].type||l[0].value!==r[0].value?"changed":"unchanged"});}return {rows,excludedLeft:x.unsupported,excludedRight:y.unsupported,warning:"Deletion directives not applied; text comparison only, Unicode case folding is not a verified Windows identity algorithm."};}
g.WindowsRegistry=Object.freeze({parse,compare});
})(globalThis);
