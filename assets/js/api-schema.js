"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel;
const {limits,fail,parseJSON,own,decimal,compareNumber}=m;
const types=new Set(["null","boolean","object","array","number","integer","string"]);
const allowed=new Set(["$schema","title","description","type","properties","required","additionalProperties","items","minItems","maxItems","minLength","maxLength","enum","const","minimum","maximum"]);
const limitCode=e=>/LIMIT/.test(e?.code||"");
function validateJSON(schemaText,instanceText){
 let schema,instance;
 const finish=(status,issues=[],reason=null)=>({profile:"restricted-draft-2020-12-v1",status,issues,reason,limitations:["Only documented supported assertions assessed; not full JSON Schema conformance.","No remote or local reference resolution."]});
 try{schema=parseJSON(schemaText,{maxBytes:limits.schemaBytes,maxNodes:limits.schemaNodes})}catch(e){return finish(limitCode(e)?"unsupported":"invalid-schema",[],e.code||"SCHEMA_PARSE_ERROR")}
 try{instance=parseJSON(instanceText)}catch(e){return finish(limitCode(e)?"unsupported":"invalid-instance",[],e.code||"INSTANCE_PARSE_ERROR")}
 let steps=0;
 function tick(n=1){steps+=n;if(steps>limits.validationSteps)fail("VALIDATION_STEP_LIMIT")}
 function eq(a,b){
  tick();if(a.kind!==b.kind)return false;
  if(a.kind==="number")return compareNumber(a.value,b.value)===0;
  if(a.kind==="array")return a.value.length===b.value.length&&a.value.every((v,i)=>eq(v,b.value[i]));
  if(a.kind==="object"){const keys=Object.keys(a.value);return keys.length===Object.keys(b.value).length&&keys.every(k=>own(b.value,k)&&eq(a.value[k],b.value[k]))}
  return a.value===b.value;
 }
 function requireKind(x,k){if(x.kind!==k)fail("INVALID_SCHEMA_KEYWORD")}
 function integerNode(x){return x.kind==="number"&&decimal(x.value).scale>=0}
 function count(x){if(!integerNode(x)||compareNumber(x.value,"0")<0)fail("INVALID_SCHEMA_COUNT");if(compareNumber(x.value,"100000")>0)fail("UNSUPPORTED_SCHEMA_COUNT");return Number(x.value)}
 function strings(x){requireKind(x,"array");const seen=new Set();for(const v of x.value){tick();requireKind(v,"string");if(seen.has(v.value))fail("INVALID_DUPLICATE_SCHEMA_ITEM");seen.add(v.value)}return seen}
 function preflight(s,rootSchema){
  tick();if(s.kind==="boolean")return;requireKind(s,"object");const v=s.value;
  for(const k of Object.keys(v)){
   tick();if(!allowed.has(k))fail("UNSUPPORTED_SCHEMA_KEYWORD");
   const x=v[k];
   switch(k){
    case "$schema":requireKind(x,"string");if(!rootSchema||x.value!=="https://json-schema.org/draft/2020-12/schema")fail("UNSUPPORTED_SCHEMA_DIALECT");break;
    case "title":case "description":requireKind(x,"string");break;
    case "type":{
     const ts=x.kind==="string"?new Set([x.value]):strings(x);if(!ts.size||[...ts].some(t=>!types.has(t)))fail("INVALID_SCHEMA_TYPE");break;
    }
    case "properties":requireKind(x,"object");for(const key of Object.keys(x.value))preflight(x.value[key],false);break;
    case "required":strings(x);break;
    case "additionalProperties":if(x.kind!=="boolean")fail("UNSUPPORTED_ADDITIONAL_PROPERTIES");break;
    case "items":preflight(x,false);break;
    case "minItems":case "maxItems":case "minLength":case "maxLength":count(x);break;
    case "enum":
     requireKind(x,"array");if(!x.value.length)fail("INVALID_EMPTY_ENUM");
     for(let i=0;i<x.value.length;i++)for(let j=0;j<i;j++)if(eq(x.value[i],x.value[j]))fail("INVALID_DUPLICATE_ENUM");
     break;
    case "const":break;
    case "minimum":case "maximum":requireKind(x,"number");if(!integerNode(x))fail("UNSUPPORTED_NONINTEGER_BOUND");break;
   }
  }
 }
 const issues=[];let issueBytes=0;
 const add=(path,keyword)=>{
  tick();if(issues.length>=limits.issues)fail("VALIDATION_ISSUE_LIMIT");
  // Locations remain local and may identify fields. Avoid retaining long path components.
  const safe=path.map(k=>typeof k==="string"&&k.length>128?"[long-field]":k);
  const issue={path:safe,keyword};issueBytes+=new TextEncoder().encode(JSON.stringify(issue)).length;
  if(issueBytes>limits.pageBytes)fail("VALIDATION_OUTPUT_LIMIT");issues.push(issue);
 };
 function hasType(n,t){return t==="integer"?integerNode(n):n.kind===t}
 function visit(s,n,path){
  tick();if(s.kind==="boolean"){if(!s.value)add(path,"false-schema");return}
  const v=s.value;
  if(own(v,"type")){const t=v.type;const ts=t.kind==="string"?[t.value]:t.value.map(x=>x.value);if(!ts.some(x=>hasType(n,x)))add(path,"type")}
  if(own(v,"enum")&&!v.enum.value.some(x=>eq(x,n)))add(path,"enum");
  if(own(v,"const")&&!eq(v.const,n))add(path,"const");
  if(n.kind==="number"){if(own(v,"minimum")&&compareNumber(n.value,v.minimum.value)<0)add(path,"minimum");if(own(v,"maximum")&&compareNumber(n.value,v.maximum.value)>0)add(path,"maximum")}
  if(n.kind==="string"){
   const length=[...n.value].length;
   if(own(v,"minLength")&&length<count(v.minLength))add(path,"minLength");
   if(own(v,"maxLength")&&length>count(v.maxLength))add(path,"maxLength");
  }
  if(n.kind==="array"){
   if(own(v,"minItems")&&n.value.length<count(v.minItems))add(path,"minItems");
   if(own(v,"maxItems")&&n.value.length>count(v.maxItems))add(path,"maxItems");
   if(own(v,"items"))for(let i=0;i<n.value.length;i++)visit(v.items,n.value[i],[...path,i]);
  }
  if(n.kind==="object"){
   const props=own(v,"properties")?v.properties.value:Object.create(null);
   if(own(v,"required"))for(const k of v.required.value){tick();if(!own(n.value,k.value))add([...path,k.value],"required")}
   for(const k of Object.keys(n.value)){tick();if(own(props,k))visit(props[k],n.value[k],[...path,k]);else if(own(v,"additionalProperties")&&!v.additionalProperties.value)add([...path,k],"additionalProperties")}
  }
 }
 try{preflight(schema,true)}catch(e){return finish(limitCode(e)||/UNSUPPORTED/.test(e.code||"")?"unsupported":"invalid-schema",[],e.code||"SCHEMA_PROFILE_ERROR")}
 try{visit(schema,instance,[]);return finish(issues.length?"fail":"pass",issues)}catch(e){return finish("unsupported",[],e.code||"VALIDATION_INCONCLUSIVE")}
}
const api=Object.freeze({validateJSON});
if(node)module.exports=api;else root.toolboxApiSchema=api;
})(typeof self!=="undefined"?self:globalThis);
