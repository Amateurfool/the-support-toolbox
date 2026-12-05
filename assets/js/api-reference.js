"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel;
const {fail}=m;
const HTTP="https://www.rfc-editor.org/rfc/rfc9110.html",RATE="https://www.rfc-editor.org/info/rfc6585/",OAUTH="https://www.rfc-editor.org/info/rfc6749/",BEARER="https://www.rfc-editor.org/info/rfc6750/";
const statuses=Object.freeze({
 200:["OK","Request reported successful; check the body against the expected contract.","Success status alone does not prove business outcome."],
 201:["Created","A resource was reported created; review supplied Location metadata and body.","Do not repeat creation automatically."],
 202:["Accepted","Request accepted for processing; confirm completion separately.","Not a completed operation."],
 204:["No Content","No response content expected; check whether the integration assumes JSON.","Do not treat absent body as transport failure."],
 301:["Moved Permanently","Review the reported redirect target and method behaviour.","Do not follow automatically."],
 302:["Found","Review redirect and authentication context.","Do not follow automatically."],
 304:["Not Modified","Review conditional request and cache evidence.","Not a fresh response body."],
 307:["Temporary Redirect","Review method-preserving redirect evidence.","Do not follow automatically."],
 308:["Permanent Redirect","Review method-preserving redirect evidence.","Do not follow automatically."],
 400:["Bad Request","Check syntax, required fields, framing, media type and provided error evidence.","The status does not identify the precise invalid field."],
 401:["Unauthorized","Review authentication scheme, presence, expiry and server challenge with authorised tools.","Do not paste live credentials or tokens."],
 403:["Forbidden","Review permissions, scopes, resource policy and access context.","Not proof that a token or account is valid."],
 404:["Not Found","Review endpoint, version, method and resource identity.","Some services conceal resource existence."],
 405:["Method Not Allowed","Compare the method and supplied Allow header to the documented contract.","Do not probe additional methods automatically."],
 408:["Request Timeout","Review reported client/server timing and request completion evidence.","Not proof of a specific network failure."],
 409:["Conflict","Review resource state, version and concurrency evidence.","Do not replay a state-changing request."],
 412:["Precondition Failed","Review reported conditional request and version evidence.","Do not bypass the precondition."],
 415:["Unsupported Media Type","Compare Content-Type, encoding and the documented payload profile.","No automatic format conversion or resend."],
 422:["Unprocessable Content","Review supplied validation errors and supported schema constraints.","Not proof of any one schema violation."],
 429:["Too Many Requests","Review supplied rate-limit fields and Retry-After; confirm the provider's quota policy.","Do not assume retry safety or schedule retries."],
 500:["Internal Server Error","Review supplied error response, correlation context and authorised server logs.","The status alone cannot identify root cause."],
 502:["Bad Gateway","Review gateway and upstream response evidence.","Does not identify the organisation responsible."],
 503:["Service Unavailable","Review service availability evidence and supplied Retry-After.","No automatic retry or availability guarantee."],
 504:["Gateway Timeout","Review gateway/upstream timing and request completion evidence.","Not proof that a backend operation did not complete."]
});
function httpStatus(code){
 if(!Number.isInteger(code)||code<100||code>599)fail("INVALID_STATUS");
 const e=statuses[code];return {code,known:!!e,label:e?.[0]||"Not in selected reference",checks:e?.[1]||"Review the documented provider-specific status semantics and supplied evidence.",limitation:e?.[2]||"No diagnosis from an unrecognised status.",source:code===429?RATE:HTTP};
}
const auth=Object.freeze({
 basic:{label:"Basic",description:"Username/password credentials represented by a scheme-specific encoded value, not encryption.",checks:["Confirm documented scheme and authorised access separately.","Use approved credential handling over protected transport; never paste the credential here."],source:"https://www.rfc-editor.org/info/rfc7617/"},
 bearer:{label:"Bearer",description:"Possession of a bearer token can grant access; JWT is only one possible token format.",checks:["Check the documented audience, scope and expiry with an authorised tool.","JWT decoding does not establish signature, issuer or audience trust."],source:BEARER},
 "api-key":{label:"API key",description:"Provider-defined credential whose placement, permissions and expiry depend on the API.",checks:["Check provider documentation and approved secret storage.","Do not place real keys in URLs, logs or Toolbox."],source:HTTP},
 oauth2:{label:"OAuth 2.0",description:"Authorisation framework with distinct client, resource owner, authorisation server and resource server roles.",checks:["Confirm the documented grant, issuer, audience and scope using approved tools.","Do not exchange, refresh, acquire or verify credentials in Toolbox."],source:OAUTH}
});
function authenticationReference(id){if(!Object.hasOwn(auth,id))fail("UNSUPPORTED_AUTH_REFERENCE");return {...auth[id],limitations:["Conceptual reference only. No authentication flow or verification."]}}
const directory=Object.freeze([
 {id:"curl",name:"cURL",publisher:"curl project",url:"https://curl.se/docs/manpage.html",platform:"Supported curl builds on Windows, macOS and Linux; version/options vary.",access:"Existing installed executable or approved installation; endpoint authorisation required.",sensitivity:"Arguments, headers, bodies, console and history may expose secrets.",effects:"Can send requests, change remote state, write files and follow configured behaviours. Review environment and version.",evidence:"Manually sanitised response status/header/body evidence only; not a generic curl transcript importer."},
 {id:"powershell",name:"PowerShell Invoke-RestMethod",publisher:"Microsoft",url:"https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-restmethod?view=powershell-7",platform:"Windows PowerShell 5.1 and PowerShell 7.x profiles differ; consult edition-specific help.",access:"Approved shell installation and permissions; authorised endpoint.",sensitivity:"Commands, objects, history and errors can retain credentials or customer data.",effects:"Executes actual network requests and can change remote state; redirect and encoding semantics vary.",evidence:"Manually sanitised selected response fields; no automatic script or object import."},
 {id:"devtools",name:"Chrome DevTools Network",publisher:"Google",url:"https://developer.chrome.com/docs/devtools/network/reference",platform:"Chrome desktop Developer Tools; feature and HAR export vary by version.",access:"Browser and authorised page/session; organisational policy applies.",sensitivity:"HAR may contain URLs, bodies, identifiers and credential material even after sanitisation.",effects:"Inspection is local but reloading or interacting with a page causes requests; replay can change state.",evidence:"Use the existing HAR Timeline Workbench for supported local capture evidence. Do not import raw captures into API tools."},
 {id:"postman",name:"Postman API Client — reference only",publisher:"Postman",url:"https://learning.postman.com/docs/use/send-requests/requests",platform:"Desktop client or web app with agent; capabilities differ.",access:"Installation/account/agent may be required; use only organisation-approved configuration.",sensitivity:"Requests, history, environment variables and workspaces may retain or sync sensitive data.",effects:"Sends real requests; cloud agents use external servers. Do not submit internal or sensitive data to unapproved services.",evidence:"Manually sanitised selected status/header/body only; no collection, environment or credentials import."}
]);
function toolsDirectory(){return {reviewDate:"2026-12-05",entries:directory.map(x=>({...x})),limitations:["Class C official references only, not endorsements, integrations or permissions to use tools.","No executable download, external launch or user-data-bearing link."]}}
const api=Object.freeze({httpStatus,authenticationReference,toolsDirectory});
if(node)module.exports=api;else root.toolboxApiReference=api;
})(typeof self!=="undefined"?self:globalThis);
