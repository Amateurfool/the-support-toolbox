"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel;
const {limits,fail,bytes,own}=m;
const XSD="http://www.w3.org/2001/XMLSchema";
const XML="http://www.w3.org/XML/1998/namespace",XMLNS="http://www.w3.org/2000/xmlns/";
const qname=/^[A-Za-z_][A-Za-z0-9_.-]*(?::[A-Za-z_][A-Za-z0-9_.-]*)?$/;
const ws=/^[ \t\r\n]*$/;
function validChars(s){for(const ch of s){const c=ch.codePointAt(0);if(!(c===9||c===10||c===13||c>=32&&c<=0xd7ff||c>=0xe000&&c<=0xfffd||c>=0x10000&&c<=0x10ffff))fail("INVALID_XML_CHARACTER")}return s}
function entities(s,attribute=false){
 if(attribute)s=s.replace(/[\t\n]/g," ");
 let out="",i=0;
 while(i<s.length){const at=s.indexOf("&",i);if(at<0){out+=s.slice(i);break}out+=s.slice(i,at);
  const end=s.indexOf(";",at+1);if(end<0||end-at>16)fail("INVALID_OR_UNSUPPORTED_ENTITY");
  const ref=s.slice(at+1,end),pre={amp:"&",lt:"<",gt:">",quot:'"',apos:"'"};
  if(own(pre,ref))out+=pre[ref];
  else if(/^#(?:[0-9]{1,7}|x[0-9a-fA-F]{1,6})$/.test(ref)){
   const n=ref[1]==="x"?parseInt(ref.slice(2),16):Number(ref.slice(1));
   if(n>0x10ffff)fail("INVALID_XML_CHARACTER");out+=validChars(String.fromCodePoint(n));
  }else fail("UNSUPPORTED_XML_ENTITY");
  i=end+1;
 }
 return validChars(out);
}
function parseXML(raw,{maxBytes=limits.documentBytes,maxNodes=limits.nodes}={}){
 if(!Number.isInteger(maxBytes)||maxBytes<1||maxBytes>limits.documentBytes||!Number.isInteger(maxNodes)||maxNodes<1||maxNodes>limits.nodes)fail("INVALID_XML_LIMIT");
 bytes(raw,maxBytes);validChars(raw);let s=raw.replace(/^\ufeff/,"").replace(/\r\n?/g,"\n"),i=0,nodes=0;
 const tick=()=>{if(++nodes>maxNodes)fail("XML_NODE_LIMIT")};
 function skip(){while(i<s.length&&/[ \t\n]/.test(s[i]))i++}
 function name(){const match=/^[A-Za-z_][A-Za-z0-9_.:-]*/.exec(s.slice(i,i+256));if(!match||!qname.test(match[0]))fail("UNSUPPORTED_XML_NAME");i+=match[0].length;return match[0]}
 function comment(){const end=s.indexOf("-->",i+4);if(end<0)fail("INVALID_XML_COMMENT");const text=s.slice(i+4,end);if(text.includes("--")||text.endsWith("-"))fail("INVALID_XML_COMMENT");tick();i=end+3}
 function misc(){while(true){skip();if(s.startsWith("<!--",i))comment();else break}}
 function resolve(name,ns,attribute=false){
  const parts=name.split(":");if(parts.length===1)return {local:parts[0],uri:attribute?"":ns[""]||""};
  const [prefix,local]=parts;if(prefix==="xmlns"||!own(ns,prefix)||!ns[prefix])fail("UNSUPPORTED_XML_NAMESPACE");return {local,uri:ns[prefix]};
 }
 function element(parent,depth){
  tick();if(depth>limits.depth)fail("XML_DEPTH_LIMIT");if(s[i++]!=="<")fail("INVALID_XML_ELEMENT");
  if(/[!?/]/.test(s[i]||""))fail("UNSUPPORTED_XML_CONSTRUCT");
  const rawName=name(),rawAttrs=[],seen=new Set();let empty=false;
  while(true){
   const before=i;skip();
   if(s.startsWith("/>",i)){i+=2;empty=true;break}
   if(s[i]===">"){i++;break}
   if(i===before||i>=s.length)fail("INVALID_XML_ATTRIBUTE");
   const k=name();if(seen.has(k)||rawAttrs.length>=128)fail("DUPLICATE_OR_EXCESS_XML_ATTRIBUTES");seen.add(k);tick();skip();
   if(s[i++]!=="=")fail("INVALID_XML_ATTRIBUTE");skip();const quote=s[i++];if(quote!=="'"&&quote!=='"')fail("INVALID_XML_ATTRIBUTE");
   const end=s.indexOf(quote,i);if(end<0||end-i>limits.fieldUnits)fail("XML_ATTRIBUTE_LIMIT_OR_SYNTAX");
   const rawValue=s.slice(i,end);if(rawValue.includes("<"))fail("INVALID_XML_ATTRIBUTE");rawAttrs.push([k,entities(rawValue,true)]);i=end+1;
  }
  const ns=Object.assign(Object.create(null),parent),decls=[];
  for(const [k,v] of rawAttrs){
   if(k==="xmlns"||k.startsWith("xmlns:")){
    const prefix=k==="xmlns"?"":k.slice(6);
    if(prefix==="xmlns"||v===XMLNS||prefix==="xml"&&v!==XML||prefix!=="xml"&&v===XML||prefix&&v===""||/[\s\x00-\x1f]/.test(v))fail("UNSUPPORTED_XML_NAMESPACE");
    ns[prefix]=v;decls.push([prefix,v]);
   }
  }
  const expanded=resolve(rawName,ns),attributes=[],expandedNames=new Set();
  for(const [k,v] of rawAttrs){
   if(k==="xmlns"||k.startsWith("xmlns:"))continue;
   const a=resolve(k,ns,true),key=a.uri+"\0"+a.local;if(expandedNames.has(key))fail("DUPLICATE_XML_ATTRIBUTE");expandedNames.add(key);
   attributes.push({name:k,...a,value:v});
  }
  const e={name:rawName,...expanded,attributes,decls,ns,children:[],text:""};
  if(empty)return e;
  while(i<s.length){
   if(s.startsWith("</",i)){
    i+=2;const close=name();skip();if(s[i++]!==">"||close!==rawName)fail("MISMATCHED_XML_CLOSE");return e;
   }
   if(s.startsWith("<!--",i)){comment();continue}
   if(s[i]==="<"){
    if(s.startsWith("<!",i)||s.startsWith("<?",i))fail("UNSUPPORTED_XML_CONSTRUCT");
    e.children.push(element(ns,depth+1));continue;
   }
   let end=s.indexOf("<",i);if(end<0)fail("UNCLOSED_XML_ELEMENT");const rawText=s.slice(i,end);if(rawText.includes("]]>"))fail("INVALID_XML_TEXT");tick();e.text+=entities(rawText);if(e.text.length>limits.fieldUnits)fail("XML_TEXT_LIMIT");i=end;
  }
  fail("UNCLOSED_XML_ELEMENT");
 }
 if(s.startsWith("<?xml",0)){
  const d=/^<\?xml[ \t\n]+version[ \t\n]*=[ \t\n]*(?:"1\.0"|'1\.0')(?:[ \t\n]+encoding[ \t\n]*=[ \t\n]*(?:"UTF-8"|'UTF-8'|"utf-8"|'utf-8'))?[ \t\n]*\?>/.exec(s);
  if(!d)fail("UNSUPPORTED_XML_DECLARATION");i=d[0].length;
 }
 misc();const ns=Object.assign(Object.create(null),{"xml":XML});const root=element(ns,1);misc();if(i!==s.length)fail("INVALID_XML_TRAILING_CONTENT");return root;
}
function schemaProfile(raw){
 const tree=parseXML(raw,{maxBytes:limits.schemaBytes,maxNodes:limits.schemaNodes});
 function node(n,local,attrs){
  if(n.uri!==XSD||n.local!==local||!ws.test(n.text))fail("UNSUPPORTED_XSD_STRUCTURE");
  const out=Object.create(null);for(const a of n.attributes){if(a.uri||!attrs.includes(a.local))fail("UNSUPPORTED_XSD_ATTRIBUTE");out[a.local]=a.value}return out;
 }
 function named(s){if(typeof s!=="string"||!/^[A-Za-z_][A-Za-z0-9_.-]{0,127}$/.test(s)||/^xml/i.test(s))fail("UNSUPPORTED_XSD_NAME");return s}
 function occurrence(s,def){if(s===undefined)return def;if(!/^(?:0|[1-9][0-9]{0,3})$/.test(s)||Number(s)>1000)fail("UNSUPPORTED_XSD_OCCURRENCE");return Number(s)}
 node(tree,"schema",[]);if(tree.children.length!==1)fail("UNSUPPORTED_XSD_ROOT_COUNT");
 const e=tree.children[0],ea=node(e,"element",["name"]),rootName=named(ea.name);
 if(e.children.length!==1)fail("UNSUPPORTED_XSD_ROOT_TYPE");
 const c=e.children[0];node(c,"complexType",[]);if(c.children.length!==1)fail("UNSUPPORTED_XSD_COMPLEX_TYPE");
 const sequence=c.children[0];node(sequence,"sequence",[]);if(sequence.children.length>200)fail("XSD_LEAF_LIMIT");
 const seen=new Set(),leaves=sequence.children.map(l=>{
  const a=node(l,"element",["name","type","minOccurs","maxOccurs"]);if(l.children.length)fail("UNSUPPORTED_XSD_LEAF");
  const n=named(a.name);if(seen.has(n))fail("UNSUPPORTED_XSD_REPEAT_NAME");seen.add(n);
  if(typeof a.type!=="string"||!qname.test(a.type))fail("UNSUPPORTED_XSD_TYPE");
  const parts=a.type.split(":"),uri=parts.length===2?l.ns[parts[0]]:l.ns[""],t=parts[parts.length-1];
  if(uri!==XSD||!["string","boolean","integer"].includes(t))fail("UNSUPPORTED_XSD_TYPE");
  const min=occurrence(a.minOccurs,1),max=occurrence(a.maxOccurs,1);if(min>max)fail("INVALID_XSD_OCCURRENCE");
  return {name:n,type:t,min,max};
 });
 return {rootName,leaves};
}
function checkXSD(schemaText,instanceText){
 const finish=(status,issues=[],reason=null)=>({profile:"restricted-xsd-sequence-v1",status,issues,reason,limitations:["Selected no-target-namespace sequence and simple leaf types only; not complete XSD validation.","No DTD, custom entity, reference or external retrieval."]});
 const classify=e=>/UNSUPPORTED|LIMIT|ENTITY/.test(e?.code||"")?"unsupported":null;
 let profile,tree;
 try{profile=schemaProfile(schemaText)}catch(e){return finish(classify(e)||"invalid-schema",[],e.code||"XSD_PROFILE_ERROR")}
 try{tree=parseXML(instanceText)}catch(e){return finish(classify(e)||"invalid-instance",[],e.code||"XML_PARSE_ERROR")}
 try{
  const issues=[];let steps=0;
  const add=(path,keyword)=>{if(issues.length>=limits.issues)fail("XSD_ISSUE_LIMIT");issues.push({path,keyword})};
  function inspect(e){if(++steps>limits.validationSteps)fail("XSD_STEP_LIMIT");if(e.attributes.length||e.uri||e.decls.some(([p,v])=>p!==""||v!==""))fail("UNSUPPORTED_INSTANCE_NAMESPACE_OR_ATTRIBUTE");for(const c of e.children)inspect(c)}
  inspect(tree);
  if(tree.local!==profile.rootName)add([],"root-name");
  if(!ws.test(tree.text))add([],"mixed-content");
  let i=0;
  for(const leaf of profile.leaves){
   let count=0;
   while(i<tree.children.length&&tree.children[i].local===leaf.name){
    const child=tree.children[i],path=[i];i++;count++;
    if(child.children.length)add(path,"simple-leaf");
    const value=child.text.replace(/[ \t\r\n]+/g," ").replace(/^ | $/g,"");
    if(leaf.type==="boolean"&&!["true","false","0","1"].includes(value))add(path,"boolean");
    if(leaf.type==="integer"){
     if(!/^[+-]?[0-9]+$/.test(value))add(path,"integer");
     else if(value.length>128)fail("XSD_INTEGER_LIMIT");
    }
   }
   if(count<leaf.min||count>leaf.max)add([leaf.name],"occurrence");
  }
  if(i!==tree.children.length)add([i],"unexpected-or-out-of-order-element");
  return finish(issues.length?"fail":"pass",issues);
 }catch(e){return finish("unsupported",[],e.code||"XSD_INCONCLUSIVE")}
}
const api=Object.freeze({parseXML,schemaProfile,checkXSD});
if(node)module.exports=api;else root.toolboxApiXML=api;
})(typeof self!=="undefined"?self:globalThis);
