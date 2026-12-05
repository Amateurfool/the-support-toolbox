"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel,r=node?require("./api-request.js"):root.toolboxApiRequest;
const {limits,fail,bytes,fields,scalarText}=m;
const allowedHeaders=new Set(["accept","content-type","accept-language","if-none-match","if-modified-since","cache-control"]);
function posixLiteral(value){scalarText(value,limits.bodyBytes);if(value.includes("\0"))fail("NUL_ARGUMENT");return "'"+value.replace(/'/g,"'\"'\"'")+"'";}
function command(input,profile){
 const req=r.request(input);
 if(req.auth.mode!=="none")fail("AUTHENTICATION_REFERENCE_ONLY");
 if(req.duplicateHeaders.length||req.headers.some(([name])=>!allowedHeaders.has(name.toLowerCase())))fail("COMMAND_HEADER_NOT_SUPPORTED");
 if(!["posix-curl","powershell-curl-template","powershell-5.1-template","powershell-7-template"].includes(profile))fail("UNSUPPORTED_COMMAND_PROFILE");
 let text,argv=null,illustrative=false;
 if(profile==="posix-curl"){
  argv=["--disable","--globoff","--proto","=http,https","--max-time","30","--max-redirs","0"];
  if(req.method==="HEAD")argv.push("--head");else argv.push("--request",req.method);
  for(const [name,value] of req.headers){
   if(!value)fail("EMPTY_COMMAND_HEADER");
   argv.push("--header",name+": "+value);
  }
  if(req.bodyKind!=="none")argv.push("--data-raw",req.bodyText);
  argv.push("--url",req.url);
  text="curl "+argv.map(posixLiteral).join(" ");
 }else{
  // Until native argv/profile evidence exists, do not interpolate supplied content.
  illustrative=true;const url="https://api.example.test/v1/resource";
  const method=req.method;
  const hasBody=req.bodyKind!=="none";
  if(profile==="powershell-curl-template"){
   text="curl.exe --disable --globoff --proto '=http,https' --max-time 30 --max-redirs 0 "+(method==="HEAD"?"--head":"--request "+method)+(hasBody?" --header 'Content-Type: application/json' --data-raw '{}'":"")+" --url '"+url+"'";
  }else{
   text="Invoke-RestMethod -Method "+(method==="HEAD"?"Head":method)+" -Uri '"+url+"' -MaximumRedirection 0 -TimeoutSec 30"+(hasBody?" -ContentType 'application/json' -Body '{}'":"");
  }
 }
 bytes(text,limits.commandBytes);
 return {profile,text,argv,illustrative,warnings:["Review-only command; Toolbox never executes it.","All HTTP methods may have side effects. Use only authorised targets and an approved environment.","No credential configuration generated; local executable, proxy and environment behaviour are outside Toolbox control.","No wire-equivalence or execution-safety guarantee.",...(illustrative?["Fictional fixed template only; your endpoint, headers and body are not substituted. Native compatibility remains unverified."]:[])]};
}
function escapeXML(s){scalarText(s,4096);if(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/u.test(s))fail("INVALID_XML_CHARACTER");return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}
function xmlName(s){scalarText(s,128);if(!/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(s)||/^xml/i.test(s)||r.secret(s))fail("UNSUPPORTED_XML_NAME");return s}
function soap(input){
 fields(input,["version","namespace","action","operation","fields"]);
 const {version,namespace,action,operation}=input;
 if(!["1.1","1.2"].includes(version))fail("UNSUPPORTED_SOAP_VERSION");
 const name=xmlName(operation);scalarText(namespace,1024);scalarText(action,1024);
 // Namespaces and action identifiers are inert metadata; restrict to simple URI references.
 if(!/^(?:https?:\/\/|urn:)[A-Za-z0-9._~:/-]+$/.test(namespace)||!/^(?:https?:\/\/|urn:)[A-Za-z0-9._~:/-]+$/.test(action))fail("UNSUPPORTED_SOAP_IDENTIFIER");
 if(!Array.isArray(input.fields)||input.fields.length>100)fail("SOAP_FIELD_LIMIT");
 const seen=new Set();let size=0;const leaves=input.fields.map(p=>{
  if(!Array.isArray(p)||p.length!==2)fail("SOAP_FIELD_REQUIRED");
  const k=xmlName(p[0]),v=escapeXML(p[1]);if(seen.has(k))fail("DUPLICATE_SOAP_FIELD");seen.add(k);size+=k.length*2+v.length+16;if(size>limits.bodyBytes)fail("SOAP_BODY_LIMIT");return "    <m:"+k+">"+v+"</m:"+k+">";
 });
 const env=version==="1.1"?"http://schemas.xmlsoap.org/soap/envelope/":"http://www.w3.org/2003/05/soap-envelope";
 const text=['<?xml version="1.0" encoding="UTF-8"?>','<soap:Envelope xmlns:soap="'+env+'" xmlns:m="'+escapeXML(namespace)+'">',"  <soap:Body>","   <m:"+name+">",...leaves,"   </m:"+name+">","  </soap:Body>","</soap:Envelope>"].join("\n");
 bytes(text,limits.bodyBytes);
 const headers=version==="1.1"?[["Content-Type","text/xml; charset=utf-8"],["SOAPAction",'"'+action+'"']]:[["Content-Type",'application/soap+xml; charset=utf-8; action="'+action+'"']];
 return {version,text,headers,origin:"synthetic",warnings:["Synthetic SOAP envelope; no request sent.","No WSDL, schema, WS-Security or receiver compatibility verification."]};
}
const api=Object.freeze({command,posixLiteral,soap,escapeXML});
if(node)module.exports=api;else root.toolboxApiCommands=api;
})(typeof self!=="undefined"?self:globalThis);
