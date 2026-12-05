"use strict";
(function(root){
const m=typeof module!=="undefined"&&module.exports?require("./api-model.js"):root.toolboxApiModel;
const {limits,fail,scalarText,bytes,fields,parseJSON}=m;
const methods=Object.freeze(["GET","HEAD","POST","PUT","PATCH","DELETE","OPTIONS"]);
const secretName=/(?:^|[-_.\s])(?:authorization|authentication|auth|cookie|token|secret|password|passwd|credential|signature|api[-_]?key|session|key)(?:$|[-_.\s])/i;
function secret(k){return secretName.test(k)||/^(?:accessToken|refreshToken|clientSecret|apiKey|privateKey|sessionId|setCookie|proxyAuthorization|x-amz-.*)$/i.test(k)}
function safeField(s,max){scalarText(s,max);if(/[\x00-\x1f\x7f]/.test(s))fail("CONTROL_CHARACTER");return s}
function encode(s,form=false){safeField(s,limits.fieldUnits);const encoded=encodeURIComponent(s).replace(/[!'()*]/g,c=>"%"+c.charCodeAt(0).toString(16).toUpperCase());return form?encoded.replace(/%20/g,"+"):encoded}
function query(pairs,mode="query"){
 if(!["query","form"].includes(mode)||!Array.isArray(pairs)||pairs.length>limits.queryPairs)fail("QUERY_LIMIT_OR_MODE");
 let units=0;const projected=pairs.map(p=>{
  if(!Array.isArray(p)||p.length!==2)fail("QUERY_PAIR_REQUIRED");
  const name=safeField(p[0],limits.headerNameUnits),value=safeField(p[1],limits.fieldUnits);
  if(!name||secret(name))fail("EMPTY_OR_SECRET_PARAMETER");
  units+=name.length+value.length;if(units>limits.bodyBytes)fail("QUERY_LIMIT");
  return [name,value];
 });
 const text=projected.map(([k,v])=>encode(k,mode==="form")+"="+encode(v,mode==="form")).join("&");bytes(text,limits.bodyBytes);
 return {mode,pairs:projected,text};
}
const blockedHeaders=new Set(["host","content-length","transfer-encoding","connection","upgrade","te","trailer","expect","keep-alive","proxy-connection","forwarded","x-forwarded-for","x-forwarded-host","x-forwarded-proto","x-http-method-override","x-method-override","x-http-method"]);
function headers(pairs){
 if(!Array.isArray(pairs)||pairs.length>limits.headers)fail("HEADER_LIMIT");
 const groups=new Map();let size=0;
 const projected=pairs.map(p=>{
  if(!Array.isArray(p)||p.length!==2)fail("HEADER_PAIR_REQUIRED");
  const name=safeField(p[0],limits.headerNameUnits),value=safeField(p[1],limits.headerValueUnits);
  if(!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name)||!/^[\x20-\x7e]*$/.test(value))fail("INVALID_HEADER");
  const lower=name.toLowerCase();if(secret(lower)||blockedHeaders.has(lower)||lower.startsWith("proxy-")||lower.startsWith("sec-"))fail("RESTRICTED_HEADER");
  size+=name.length+value.length+4;if(size>limits.bodyBytes)fail("HEADER_LIMIT");
  groups.set(lower,(groups.get(lower)||0)+1);return [name,value];
 });
 return {pairs:projected,duplicates:[...groups].filter(([,n])=>n>1).map(([k])=>k)};
}
function endpoint(raw){
 safeField(raw,limits.urlUnits);
 if(!/^https?:\/\/[^/?#]+(?:\/[^?#]*)?$/.test(raw)||/[\\\s]/u.test(raw)||/%(?![0-9a-f]{2})/i.test(raw)||/%(?:0[0-9a-f]|1[0-9a-f]|7f|5c)/i.test(raw))fail("INVALID_OR_AMBIGUOUS_ENDPOINT");
 let u;try{u=new URL(raw)}catch{fail("INVALID_ENDPOINT")}
 if(!["http:","https:"].includes(u.protocol)||u.username||u.password||u.hash||u.search||u.href!==raw)fail("NON_CANONICAL_ENDPOINT");
 return raw;
}
const authModes=Object.freeze(["none","basic-placeholder","bearer-placeholder","api-key-placeholder","oauth2-reference"]);
function authentication(mode){
 if(!authModes.includes(mode))fail("UNSUPPORTED_AUTH_PROFILE");
 const descriptions={"none":"No authentication configured.","basic-placeholder":"Basic authentication reference; use approved credentials outside Toolbox.","bearer-placeholder":"Bearer token placeholder only; no token accepted.","api-key-placeholder":"API key placeholder only; no key accepted.","oauth2-reference":"OAuth 2.0 reference only; no authentication flow or token exchange."};
 return {mode,description:descriptions[mode],credentialAccepted:false};
}
function inspectKeys(n){
 if(n.kind==="object"){for(const k of Object.keys(n.value)){if(secret(k))fail("POTENTIAL_SECRET_FIELD");inspectKeys(n.value[k])}}
 else if(n.kind==="array")for(const v of n.value)inspectKeys(v);
}
function request(input){
 fields(input,["method","url","queryPairs","headerPairs","bodyKind","bodyText","authPlaceholder"]);
 const {method,url,queryPairs,headerPairs,bodyKind,bodyText,authPlaceholder}=input;
 if(!methods.includes(method))fail("UNSUPPORTED_METHOD");
 const base=endpoint(url),q=query(queryPairs),h=headers(headerPairs),auth=authentication(authPlaceholder);
 const full=base+(q.text?"?"+q.text:"");safeField(full,limits.urlUnits);
 if(!["none","text","json","form","xml"].includes(bodyKind))fail("UNSUPPORTED_BODY");
 bytes(bodyText,limits.bodyBytes);
 if((method==="GET"||method==="HEAD"||bodyKind==="none")&&bodyText!=="")fail("BODY_NOT_ALLOWED");
 if((method==="GET"||method==="HEAD")&&bodyKind!=="none")fail("BODY_NOT_ALLOWED");
 if(bodyKind==="json")inspectKeys(parseJSON(bodyText,{maxBytes:limits.bodyBytes}));
 if(bodyKind==="form"){
  const pairs=bodyText===""?[]:bodyText.split("&").map(part=>{
   const i=part.indexOf("=");if(i<1)fail("INVALID_FORM");
   try{return [decodeURIComponent(part.slice(0,i).replace(/\+/g," ")),decodeURIComponent(part.slice(i+1).replace(/\+/g," "))]}catch{fail("INVALID_FORM")}
  });
  if(query(pairs,"form").text!==bodyText)fail("NON_CANONICAL_FORM");
 }
 if(bodyKind==="xml"){
  const xml=typeof module!=="undefined"&&module.exports?require("./api-xml.js"):root.toolboxApiXML;
  if(!xml)fail("XML_ENGINE_UNAVAILABLE");
  const tree=xml.parseXML(bodyText,{maxBytes:limits.bodyBytes});
  function inspect(node){if(secret(node.local)||node.attributes.some(a=>secret(a.local)))fail("POTENTIAL_SECRET_FIELD");for(const child of node.children)inspect(child)}
  inspect(tree);
 }
 const warnings=["Local preview only; no request sent.","All methods can have effects if executed elsewhere.","Use synthetic or authorised non-sensitive data; secret detection is incomplete."];
 if(h.duplicates.length)warnings.push("Duplicate header names retained; wire equivalence not established.");
 if(auth.mode!=="none")warnings.push("Authentication is reference-only; no credential header generated.");
 return {method,url:full,headers:h.pairs,duplicateHeaders:h.duplicates,bodyKind,bodyText,auth,warnings};
}
const api=Object.freeze({methods,authModes,secret,encode,query,headers,endpoint,authentication,request});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.toolboxApiRequest=api;
})(typeof self!=="undefined"?self:globalThis);
