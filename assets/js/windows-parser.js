"use strict";
(function(g){
const M=g.WindowsModel,{L,fail,own}=M;
function decode(input,encoding="auto"){
if(!(input instanceof Uint8Array)||input.byteLength>L.source)fail("SOURCE_LIMIT");
let bom="",start=0;
if(input[0]===0xef&&input[1]===0xbb&&input[2]===0xbf){bom="utf-8";start=3;}
else if(input[0]===0xff&&input[1]===0xfe){bom="utf-16le";start=2;}
else if(input[0]===0xfe&&input[1]===0xff){bom="utf-16be";start=2;}
const enc=encoding==="auto"?(bom||"utf-8"):encoding;
if(!["utf-8","utf-16le","utf-16be"].includes(enc)||bom&&bom!==enc)fail("ENCODING");
let text;try{const d=new TextDecoder(enc,{fatal:true,ignoreBOM:true});let chunks=[];for(let i=start;i<input.length;i+=65536)chunks.push(d.decode(input.subarray(i,i+65536),{stream:true}));chunks.push(d.decode());text=chunks.join("");}catch{fail("ENCODING");}if(text.includes("\0"))fail("BINARY_INPUT");return {text,encoding:enc};
}
function checkText(s){M.text(s,L.source);if(s.includes("\0"))fail("BINARY_INPUT");if(M.bytes(s)>L.source)fail("SOURCE_LIMIT");let n=0;for(const c of s){if(c==="\n"||c==="\r")n=0;else if((n+=c.length)>L.field)fail("LINE_LIMIT");}return s;}
function csv(s,delimiter=","){
checkText(s);if(![",","\t",";"].includes(delimiter))fail("DELIMITER");let rows=[],fields=[],value="",quoted=false,closed=false,line=1,start=1,recordChars=0;
const field=()=>{if(fields.length>=L.columns)fail("COLUMN_LIMIT");fields.push(value);value="";closed=false;};
const row=()=>{field();if(rows.length>=L.records+1)fail("RECORD_LIMIT");rows.push({values:fields,locator:{startLine:start,endLine:line}});fields=[];recordChars=0;start=line+1;};
for(let i=0;i<s.length;i++){let c=s[i];if(++recordChars>L.field*2)fail("RECORD_SIZE");
if(quoted){if(c==='"'){if(s[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}else{if(c==="\r"){if(s[i+1]==="\n"){value+="\r";i++;}value+="\n";line++;}else{value+=c;if(c==="\n")line++;}}}
else if(c===delimiter){field();}
else if(c==="\r"||c==="\n"){row();if(c==="\r"&&s[i+1]==="\n")i++;line++;}
else if(c==='"'&&!value&&!closed){quoted=true;}
else{if(c==='"'||closed)fail("CSV_SYNTAX");value+=c;}if(value.length>L.field)fail("FIELD_LIMIT");}
if(quoted)fail("CSV_SYNTAX");if(value||fields.length||closed)row();
if(!rows.length)fail("EMPTY_INPUT");const header=rows.shift().values;if(header.some(x=>!x.trim())||new Set(header).size!==header.length)fail("DUPLICATE_OR_EMPTY_HEADER");
return {headers:header,rows:rows.map(r=>({locator:r.locator,status:r.values.length===header.length?"recognised":"malformed",values:Object.fromEntries(header.map((h,i)=>[h,r.values[i]]))}))};
}
function json(s){
checkText(s);if(M.bytes(s)>L.document)fail("DOCUMENT_LIMIT");let i=0,nodes=0;const ws=()=>{while(i<s.length&&/[ \t\r\n]/.test(s[i]))i++;};
function str(){const start=i++;while(i<s.length){const c=s[i++];if(c==="\\"){if(i>=s.length)fail("JSON_SYNTAX");i++;}else if(c==='"'){let v;try{v=JSON.parse(s.slice(start,i));}catch{fail("JSON_SYNTAX");}if(v.length>L.field)fail("FIELD_LIMIT");return v;}}fail("JSON_SYNTAX");}
function val(depth){if(depth>L.depth||++nodes>250000)fail("JSON_LIMIT");ws();const c=s[i];if(c==='"')return str();if(c==="["||c==="{"){const array=c==="[",out=array?[]:Object.create(null),end=array?"]":"}";i++;ws();if(s[i]===end){i++;return out;}let count=0;while(true){if(++count>(array?L.records:L.columns))fail("JSON_LIMIT");if(array)out.push(val(depth+1));else{ws();if(s[i]!=='"')fail("JSON_SYNTAX");const k=str();if(own(out,k))fail("DUPLICATE_JSON_KEY");ws();if(s[i++]!==":")fail("JSON_SYNTAX");out[k]=val(depth+1);}ws();if(s[i]===end){i++;return out;}if(s[i++]!==",")fail("JSON_SYNTAX");}}
const m=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(s.slice(i,i+256));if(!m)fail("JSON_SYNTAX");i+=m[0].length;let v;try{v=JSON.parse(m[0]);}catch{fail("JSON_SYNTAX");}if(typeof v==="number"&&(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v)))fail("UNSAFE_NUMBER");return v;}
const result=val(0);ws();if(i!==s.length||!Array.isArray(result)||result.some(x=>x===null||Array.isArray(x)||typeof x!=="object"))fail("JSON_RECORD_ARRAY");return {headers:[...new Set(result.flatMap(Object.keys))],rows:result.map((values,index)=>({locator:{index},status:"recognised",values}))};
}
function systeminfo(s){checkText(s);const fields=Object.create(null),locations=Object.create(null);let unknown=0;const names=new Set(["OS Name","OS Version","System Type","System Boot Time","Total Physical Memory","Available Physical Memory","System Manufacturer","System Model"]);s.split(/\r\n|\r|\n/).forEach((line,i)=>{if(!line.trim())return;const m=/^([^:]+):\s*(.*)$/.exec(line);if(!m||!names.has(m[1].trim())){unknown++;return;}const k=m[1].trim();if(own(fields,k))fail("DUPLICATE_FIELD");fields[k]=m[2];locations[k]=i+1;});if(!Object.keys(fields).length)fail("UNSUPPORTED_PROFILE");return {headers:Object.keys(fields),rows:[{locator:{startLine:1,endLine:s.split(/\r\n|\r|\n/).length},status:unknown?"partial":"recognised",values:fields,locations}],unknownLines:unknown};}

function taskXML(s){
checkText(s);if(M.bytes(s)>L.document)fail("DOCUMENT_LIMIT");
s=s.replace(/^\uFEFF/,"");const declaration=/^<\?xml\s+version\s*=\s*["']1\.0["'](?:\s+encoding\s*=\s*["'](?:UTF-8|UTF-16|UTF-16LE|UTF-16BE)["'])?(?:\s+standalone\s*=\s*["'](?:yes|no)["'])?\s*\?>/i.exec(s);
if(declaration)s=s.slice(declaration[0].length);
if(/<!|<\?/.test(s))fail("UNSUPPORTED_XML");
const namespace="http://schemas.microsoft.com/windows/2004/02/mit/task";
let i=0,rootSeen=false,closed=false,nodes=0;const stack=[],selected=Object.create(null),commands=[];
const entities=v=>{if(/&(?!(?:amp|lt|gt|apos|quot);)/.test(v))fail("UNSUPPORTED_XML_ENTITY");return v.replace(/&(amp|lt|gt|apos|quot);/g,(_,x)=>({amp:"&",lt:"<",gt:">",apos:"'",quot:'"'}[x]));};
const finish=node=>{const path=[...stack.map(x=>x.name),node.name].join("/");if(["Task/RegistrationInfo/URI","Task/Settings/Enabled","Task/Actions/Exec/Command"].includes(path)){if(node.children)fail("UNSUPPORTED_XML_STRUCTURE");const v=entities(node.text).trim();if(path.endsWith("/Command")){if(commands.length>=64)fail("XML_LIMIT");commands.push(v);}else{if(own(selected,path))fail("DUPLICATE_FIELD");selected[path]=v;}}};
while(i<s.length){if(s[i]!=="<"){const end=s.indexOf("<",i),j=end<0?s.length:end;const t=s.slice(i,j);if(stack.length){const top=stack.at(-1);if(top.text.length+t.length>L.field)fail("FIELD_LIMIT");top.text+=t;entities(t);}else if(t.trim())fail("XML_SYNTAX");i=j;continue;}
const j=s.indexOf(">",i+1);if(j<0||j-i>L.field)fail("XML_SYNTAX");const tag=s.slice(i+1,j);i=j+1;
if(tag.startsWith("/")){const close=/^\/([A-Za-z_][\w.-]*)\s*$/.exec(tag);if(!close||!stack.length||stack.at(-1).name!==close[1])fail("XML_SYNTAX");const n=stack.pop();finish(n);if(!stack.length)closed=true;continue;}
const start=/^([A-Za-z_][\w.-]*)([\s\S]*)$/.exec(tag);if(!start||closed||++nodes>20000||stack.length>=L.depth)fail("XML_LIMIT");let tail=start[2],selfClose=/\/\s*$/.test(tail);if(selfClose)tail=tail.replace(/\/\s*$/,"");const attrs=Object.create(null);while(tail.trim()){const a=/^\s+([A-Za-z_][\w.-]*)\s*=\s*("([^"]*)"|'([^']*)')/.exec(tail);if(!a||own(attrs,a[1])||Object.keys(attrs).length>=32)fail("UNSUPPORTED_XML_ATTRIBUTE");attrs[a[1]]=entities(a[3]??a[4]);tail=tail.slice(a[0].length);}
if(!stack.length){if(rootSeen||start[1]!=="Task"||attrs.xmlns!==namespace)fail("UNSUPPORTED_XML_NAMESPACE");rootSeen=true;}else{if(own(attrs,"xmlns"))fail("UNSUPPORTED_XML_NAMESPACE");stack.at(-1).children++;}
const node={name:start[1],text:"",children:0};if(selfClose){finish(node);if(!stack.length)closed=true;}else stack.push(node);
}
if(!rootSeen||!closed||stack.length)fail("XML_SYNTAX");
const enabled=selected["Task/Settings/Enabled"];const values={name:selected["Task/RegistrationInfo/URI"],kind:"Scheduled task definition",status:enabled==="true"||enabled==="1"?"Configured enabled":enabled==="false"||enabled==="0"?"Configured disabled":undefined,action:commands.length?commands.join(" | "):undefined};return {headers:Object.keys(values),rows:[{locator:{path:"/Task"},status:"partial",values}],unknownLines:0};
}
function parse(s,format,delimiter){if(format==="task-xml")return taskXML(s);if(format==="csv")return csv(s,delimiter);if(format==="json")return json(s);if(format==="systeminfo-list")return systeminfo(s);fail("UNSUPPORTED_PROFILE");}
g.WindowsParser=Object.freeze({decode,checkText,csv,json,systeminfo,taskXML,parse});
})(globalThis);
