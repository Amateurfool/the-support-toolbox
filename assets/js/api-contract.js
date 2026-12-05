"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel,r=node?require("./api-request.js"):root.toolboxApiRequest;
const {limits,fail,fields,scalarText,parseJSON,own,stringify}=m;
const methods=new Set(["get","put","post","delete","options","head","patch","trace"]),locations=new Set(["query","header","path","cookie"]);
const obj=n=>n&&n.kind==="object",str=n=>n&&n.kind==="string",arr=n=>n&&n.kind==="array";
function requireObject(n){if(!obj(n))fail("OPENAPI_OBJECT_REQUIRED");return n.value}
function boundedText(n,max){if(!str(n))fail("OPENAPI_STRING_REQUIRED");return scalarText(n.value,max)}
function parseSpec(text){
 const v=requireObject(parseJSON(text)),version=boundedText(v.openapi,32);
 if(!/^3\.[01]\.[0-9]+$/.test(version))fail("UNSUPPORTED_OPENAPI_VERSION");
 const pathMap=own(v,"paths")?requireObject(v.paths):Object.create(null);
 const endpoints=[];let unresolved=0,unsupported=0,totalParams=0;
 function parameters(n){
  if(n===undefined)return {items:[],unresolved:0};
  if(!arr(n)||n.value.length>200)fail("OPENAPI_PARAMETER_LIMIT");
  const items=[],seen=new Set();let u=0;
  for(const entry of n.value){
   if(++totalParams>20000)fail("OPENAPI_TOTAL_PARAMETER_LIMIT");
   const e=requireObject(entry);
   if(own(e,"$ref")){boundedText(e.$ref,8192);u++;continue}
   const name=boundedText(e.name,128),location=boundedText(e.in,32);
   if(!name||!locations.has(location))fail("UNSUPPORTED_OPENAPI_PARAMETER");
   if(e.required&&e.required.kind!=="boolean")fail("INVALID_OPENAPI_REQUIRED");
   const required=e.required?.value||false;
   if(location==="path"&&!required)fail("INVALID_OPENAPI_PATH_REQUIRED");
   const identity=location+"\0"+(location==="header"?name.toLowerCase():name);
   if(seen.has(identity))fail("DUPLICATE_OPENAPI_PARAMETER");seen.add(identity);
   items.push({identity,name,location,required});
  }
  return {items,unresolved:u};
 }
 for(const path of Object.keys(pathMap)){
  if(path.startsWith("x-")){unsupported++;continue}
  scalarText(path,2048);if(!path.startsWith("/")||/[\x00-\x1f\x7f?#]/.test(path))fail("UNSUPPORTED_OPENAPI_PATH");
  const p=requireObject(pathMap[path]);
  if(own(p,"$ref")){boundedText(p.$ref,8192);unresolved++;continue}
  const inherited=parameters(p.parameters);
  for(const method of Object.keys(p)){
   if(!methods.has(method)){if(!["parameters","summary","description","servers"].includes(method))unsupported++;continue}
   if(endpoints.length>=limits.endpoints)fail("OPENAPI_ENDPOINT_LIMIT");
   const op=requireObject(p[method]),explicit=parameters(op.parameters);
   const resolved=new Map(inherited.items.map(x=>[x.identity,x]));for(const x of explicit.items)resolved.set(x.identity,x);
   const responses=[],responseRefs=[];
   if(own(op,"responses")){
    const rsp=requireObject(op.responses);
    for(const code of Object.keys(rsp)){
     if(code.startsWith("x-")){unsupported++;continue}
     if(!/^(?:[1-5][0-9]{2}|[1-5]XX|default)$/.test(code))fail("UNSUPPORTED_OPENAPI_RESPONSE_CODE");
     const detail=requireObject(rsp[code]);if(own(detail,"$ref")){boundedText(detail.$ref,8192);responseRefs.push(code)}
     responses.push(code);
    }
   }
   if(responses.length>100)fail("OPENAPI_RESPONSE_LIMIT");
   const unresolvedRefs=inherited.unresolved+explicit.unresolved+responseRefs.length;
   unresolved+=unresolvedRefs;
   // Never resolve schema/security/server references or infer full compatibility.
   endpoints.push({path,method:method.toUpperCase(),parameters:[...resolved.values()],responses,unresolvedRefs,operationId:str(op.operationId)?scalarText(op.operationId.value,128):null});
  }
 }
 const securityNames=[];
 if(own(v,"components")){
  const c=requireObject(v.components);
  if(own(c,"securitySchemes")){
   const schemes=requireObject(c.securitySchemes);
   for(const k of Object.keys(schemes)){if(securityNames.length>=200)fail("SECURITY_SCHEME_LIMIT");scalarText(k,128);requireObject(schemes[k]);securityNames.push(k)}
  }
 }
 return {version,endpoints,securityNames,unresolved,unsupported};
}
function capped(output){if(new TextEncoder().encode(JSON.stringify(output)).length>limits.pageBytes)fail("CONTRACT_OUTPUT_LIMIT");return output}
function catalogue(input){
 fields(input,["text","offset","pageSize"]);const data=parseSpec(input.text);
 const offset=input.offset??0,size=input.pageSize??50;
 if(!Number.isInteger(offset)||offset<0||offset>data.endpoints.length||!Number.isInteger(size)||size<1||size>limits.pageRows)fail("INVALID_PAGE");
 const projected=data.endpoints.slice(offset,offset+size).map(e=>({...e,parameters:e.parameters.map(({name,location,required})=>({name:r.secret(name)?"[sensitive-field]":name,location,required}))}));
 return capped({version:data.version,total:data.endpoints.length,offset,endpoints:projected,securitySchemeNames:data.securityNames,unresolvedSelectedRefs:data.unresolved,unsupportedSelectedFields:data.unsupported,limitations:["Selected OpenAPI JSON structures only. Schema, server and security semantics are not resolved or validated.","Selected unresolved reference counts are not an exhaustive reference inventory.","Local metadata may remain sensitive; no live requests."]});
}
function compare(input){
 fields(input,["a","b"]);const a=parseSpec(input.a),b=parseSpec(input.b),key=e=>e.method+"\0"+e.path,am=new Map(a.endpoints.map(e=>[key(e),e])),bm=new Map(b.endpoints.map(e=>[key(e),e])),changes=[];
 function add(e,kind,detail){if(changes.length>=limits.differences)fail("CONTRACT_DIFFERENCE_LIMIT");changes.push({path:e.path,method:e.method,kind,detail})}
 for(const k of new Set([...am.keys(),...bm.keys()])){
  const x=am.get(k),y=bm.get(k);
  if(!x||!y){add(x||y,x?"endpoint-removed":"endpoint-added",null);continue}
  const xp=new Map(x.parameters.map(p=>[p.identity,p])),yp=new Map(y.parameters.map(p=>[p.identity,p]));
  for(const id of new Set([...xp.keys(),...yp.keys()])){
   const p=xp.get(id),q=yp.get(id),v=p||q;
   if(!p||!q||p.required!==q.required)add(x,!p?"parameter-added":!q?"parameter-removed":"parameter-required-changed",{name:r.secret(v.name)?"[sensitive-field]":v.name,location:v.location,before:p?.required??null,after:q?.required??null});
  }
  for(const code of new Set([...x.responses,...y.responses]))if(x.responses.includes(code)!==y.responses.includes(code))add(x,x.responses.includes(code)?"response-key-removed":"response-key-added",{code});
  if(x.unresolvedRefs||y.unresolvedRefs)add(x,"unresolved-selected-reference",{a:x.unresolvedRefs,b:y.unresolvedRefs});
 }
 return capped({versions:[a.version,b.version],endpointCounts:[a.endpoints.length,b.endpoints.length],changes,unresolvedSelectedRefs:[a.unresolved,b.unresolved],limitations:["Observed selected metadata differences only; not a breaking-change or compatibility assessment.","Unresolved and unexamined schema, security and server semantics remain."]});
}
const unsafe=new Set(["__proto__","prototype","constructor"]);
function pathValue(path,destination=false){
 if(!Array.isArray(path)||path.length>16||destination&&!path.length)fail("MAPPING_PATH_LIMIT");
 for(const k of path){
  if(typeof k==="string"){scalarText(k,128);if(!k||unsafe.has(k)||r.secret(k))fail("UNSAFE_MAPPING_FIELD")}
  else if(!Number.isInteger(k)||k<0||k>1000)fail("INVALID_MAPPING_INDEX");
 }
 return path;
}
function lookup(n,path){
 for(const k of path){
  if(typeof k==="string"&&n.kind==="object"&&own(n.value,k))n=n.value[k];
  else if(typeof k==="number"&&n.kind==="array"&&k<n.value.length)n=n.value[k];
  else return undefined;
 }
 return n;
}
function checkNested(n){if(n.kind==="object"){for(const k of Object.keys(n.value)){if(r.secret(k))fail("POTENTIAL_SECRET_MAPPING");checkNested(n.value[k])}}else if(n.kind==="array")for(const v of n.value)checkNested(v)}
function mapping(input){
 fields(input,["source","mappings"]);const src=parseJSON(input.source);
 if(!Array.isArray(input.mappings)||input.mappings.length>200)fail("MAPPING_LIMIT");
 const target={kind:"object",value:Object.create(null)},issues=[];
 const created=new WeakSet([target]);let estimatedOutput=2;
 function write(path,node){
  if(typeof path[0]!=="string")fail("MAPPING_OBJECT_ROOT_REQUIRED");
  let current=target;
  for(let i=0;i<path.length;i++){
   const k=path[i],isObject=current.kind==="object",last=i===path.length-1;
   if(isObject?typeof k!=="string":typeof k!=="number")fail("MAPPING_PATH_CONFLICT");
   if(!isObject&&k>current.value.length)fail("SPARSE_MAPPING_ARRAY");
   const exists=own(current.value,k);
   if(last){if(exists)fail("DUPLICATE_MAPPING_TARGET");current.value[k]=node;return}
   const nextKind=typeof path[i+1]==="number"?"array":"object";
   if(!exists){const child={kind:nextKind,value:nextKind==="array"?[]:Object.create(null)};created.add(child);current.value[k]=child}
   current=current.value[k];if(!created.has(current)||current.kind!==nextKind)fail("MAPPING_PATH_CONFLICT");
  }
 }
 for(let i=0;i<input.mappings.length;i++){
  const row=fields(input.mappings[i],["from","to"]),from=pathValue(row.from),to=pathValue(row.to,true);
  const value=lookup(src,from);
  if(value===undefined){issues.push({mapping:i,state:"missing"});continue}
  checkNested(value);estimatedOutput+=new TextEncoder().encode(stringify(value)).length+new TextEncoder().encode(JSON.stringify(to)).length*2+to.length*8+16;if(estimatedOutput>limits.pageBytes)fail("MAPPING_OUTPUT_LIMIT");write(to,value);
 }
 const output=stringify(target);m.bytes(output,limits.pageBytes);
 return {output,issues,limitations:["Missing source fields omitted and reported; null is preserved. Review mapped values for residual sensitivity.","No expressions, script execution or automatic submission."]};
}
const api=Object.freeze({catalogue,compare,mapping});
if(node)module.exports=api;else root.toolboxApiContract=api;
})(typeof self!=="undefined"?self:globalThis);
