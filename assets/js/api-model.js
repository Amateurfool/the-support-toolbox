"use strict";
(function(root){
const limits=Object.freeze({sourceBytes:2097152,totalBytes:8388608,sources:8,documentBytes:1048576,depth:32,nodes:100000,numberLength:128,exponent:128,fieldUnits:65536,headers:200,queryPairs:200,urlUnits:8192,headerNameUnits:128,headerValueUnits:8192,bodyBytes:65536,commandBytes:16384,schemaBytes:131072,schemaNodes:2000,validationSteps:100000,differences:2000,issues:500,endpoints:1000,pageRows:200,pageBytes:262144,reportBytes:524288,watchdogMs:10000});
const dangerous=new Set(["__proto__","prototype","constructor"]);
function fail(code){const e=new Error(code);e.code=code;throw e}
function scalarText(s,max=limits.fieldUnits){
 if(typeof s!=="string"||s.length>max)fail("TEXT_LIMIT_OR_TYPE");
 for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);if(c>=0xd800&&c<=0xdbff){if(++i>=s.length||s.charCodeAt(i)<0xdc00||s.charCodeAt(i)>0xdfff)fail("INVALID_UNICODE")}else if(c>=0xdc00&&c<=0xdfff)fail("INVALID_UNICODE")}
 return s;
}
function bytes(s,max=limits.documentBytes){scalarText(s,max);const n=new TextEncoder().encode(s).length;if(n>max)fail("BYTE_LIMIT");return n}
function decode(input,max=limits.documentBytes){
 if(!(input instanceof Uint8Array)||input.byteLength>max)fail("BYTE_LIMIT_OR_TYPE");
 try{return new TextDecoder("utf-8",{fatal:true}).decode(input)}catch{fail("INVALID_UTF8")}
}
function own(o,k){return o!==null&&typeof o==="object"&&Object.hasOwn(o,k)}
function fields(o,allowed){
 if(!o||typeof o!=="object"||Array.isArray(o)||![Object.prototype,null].includes(Object.getPrototypeOf(o)))fail("OBJECT_REQUIRED");
 for(const k of Object.keys(o))if(!allowed.includes(k)||dangerous.has(k))fail("UNSUPPORTED_FIELD");
 return o;
}
function decimal(raw){
 if(typeof raw!=="string"||raw.length>limits.numberLength)fail("NUMBER_LIMIT");
 const m=/^(-?)(0|[1-9][0-9]*)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?$/.exec(raw);
 if(!m)fail("INVALID_NUMBER");
 const exponent=Number(m[4]||0);if(!Number.isInteger(exponent)||Math.abs(exponent)>limits.exponent)fail("NUMBER_EXPONENT_LIMIT");
 let coefficient=BigInt((m[1]||"")+(m[2]+(m[3]||""))),scale=exponent-(m[3]||"").length;
 if(coefficient===0n)return Object.freeze({coefficient:0n,scale:0});
 while(coefficient%10n===0n){coefficient/=10n;scale++}
 return Object.freeze({coefficient,scale});
}
function compareNumber(a,b){
 const x=decimal(a),y=decimal(b),s=Math.min(x.scale,y.scale);
 const p=x.coefficient*10n**BigInt(x.scale-s),q=y.coefficient*10n**BigInt(y.scale-s);
 return p===q?0:p<q?-1:1;
}
function parseJSON(input,{maxBytes=limits.documentBytes,maxNodes=limits.nodes,maxDepth=limits.depth}={}){
 if(!Number.isInteger(maxBytes)||maxBytes<1||maxBytes>limits.documentBytes||!Number.isInteger(maxNodes)||maxNodes<1||maxNodes>limits.nodes||!Number.isInteger(maxDepth)||maxDepth<1||maxDepth>limits.depth)fail("INVALID_LIMIT");
 bytes(input,maxBytes);let s=input.charCodeAt(0)===0xfeff?input.slice(1):input,i=0,count=0;
 function ws(){while(i<s.length&&(" \t\r\n".includes(s[i])))i++}
 function str(){
   if(s[i]!=='"')fail("INVALID_JSON_STRING");
   let start=i++;for(;i<s.length;i++){
     let c=s[i];if(c==='"'){let raw=s.slice(start,++i),v;try{v=JSON.parse(raw)}catch{fail("INVALID_JSON_STRING")}return scalarText(v)}
     if(c==='\\'){if(++i>=s.length)fail("INVALID_JSON_STRING");continue}
     if(s.charCodeAt(i)<32)fail("INVALID_JSON_STRING");
   }fail("INVALID_JSON_STRING");
 }
 function node(depth){
   ws();if(depth>maxDepth||++count>maxNodes)fail("JSON_COMPLEXITY_LIMIT");
   const c=s[i];if(c==='"')return {kind:"string",value:str()};
   if(c==="{"){
     i++;const value=Object.create(null);ws();if(s[i]==="}"){i++;return {kind:"object",value}}
     while(true){ws();let k=str();if(dangerous.has(k)||own(value,k))fail("DUPLICATE_OR_UNSAFE_KEY");ws();if(s[i++]!==":")fail("INVALID_JSON");value[k]=node(depth+1);ws();let t=s[i++];if(t==="}")break;if(t!==",")fail("INVALID_JSON")}
     return {kind:"object",value};
   }
   if(c==="["){
     i++;const value=[];ws();if(s[i]==="]"){i++;return {kind:"array",value}}
     while(true){value.push(node(depth+1));ws();let t=s[i++];if(t==="]")break;if(t!==",")fail("INVALID_JSON")}
     return {kind:"array",value};
   }
   for(const [literal,kind,value] of [["true","boolean",true],["false","boolean",false],["null","null",null]])if(s.startsWith(literal,i)){i+=literal.length;return {kind,value}}
   if(c==="-"||c>="0"&&c<="9"){
     const start=i;while(i<s.length&&/[0-9eE.+-]/.test(s[i])){if(i-start>=limits.numberLength)fail("NUMBER_LIMIT");i++}
     const raw=s.slice(start,i);decimal(raw);return {kind:"number",value:raw};
   }
   fail("INVALID_JSON");
 }
 const result=node(1);ws();if(i!==s.length)fail("INVALID_JSON");return result;
}
function equal(a,b){
 if(!a||!b||a.kind!==b.kind)return false;
 if(a.kind==="number")return compareNumber(a.value,b.value)===0;
 if(a.kind==="array")return a.value.length===b.value.length&&a.value.every((v,i)=>equal(v,b.value[i]));
 if(a.kind==="object"){const ks=Object.keys(a.value);return ks.length===Object.keys(b.value).length&&ks.every(k=>own(b.value,k)&&equal(a.value[k],b.value[k]))}
 return a.value===b.value;
}
function stringify(n){
 if(n.kind==="number")return n.value;
 if(n.kind==="array")return "["+n.value.map(stringify).join(",")+"]";
 if(n.kind==="object")return "{"+Object.keys(n.value).map(k=>JSON.stringify(k)+":"+stringify(n.value[k])).join(",")+"}";
 return JSON.stringify(n.value);
}
const api=Object.freeze({limits,fail,scalarText,bytes,decode,own,fields,decimal,compareNumber,parseJSON,equal,stringify});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.toolboxApiModel=api;
})(typeof self!=="undefined"?self:globalThis);
