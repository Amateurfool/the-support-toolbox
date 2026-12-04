"use strict";
(function(root){
const net=typeof module==="object"&&module.exports?require("./network.js"):root.toolboxNetwork;
const LIMIT=500000;
function bounded(s){if(typeof s!=="string"||s.length>LIMIT)throw Error("Input limit: 500,000 characters.");return s}
function object(s){let x;try{x=JSON.parse(bounded(s))}catch{throw Error("Provide a valid bounded JSON object.")}if(!x||typeof x!=="object"||Array.isArray(x))throw Error("Expected a JSON object.");return x}
function ipv6Subnet(s){
 const m=bounded(s).trim().match(/^([^/\s]+)\/(0|[1-9]\d{0,2})(?:\s+\/(0|[1-9]\d{0,2}))?$/);
 if(!m||+m[2]>128)throw Error("Use IPv6/prefix, optionally followed by a child /prefix (0–128).");
 const a=net.ip(m[1]);if(a.version!==6)throw Error("An IPv6 address is required.");
 const p=+m[2],bits=BigInt("0x"+a.expanded.replace(/:/g,"")),size=1n<<BigInt(128-p),start=bits/size*size;
 const hex=n=>n.toString(16).padStart(32,"0").match(/.{4}/g).join(":");
 const child=m[3]===undefined?null:+m[3];if(child!==null&&(child<p||child>128))throw Error("Child prefix must be between the parent prefix and 128.");
 const children=child===null?null:(1n<<BigInt(child-p)).toString();
 return {source:"Local IPv6 arithmetic",address:a.expanded,classification:a.classification,prefix:p,network:hex(start)+"/"+p,firstAddress:hex(start),lastAddress:hex(start+size-1n),totalAddresses:size.toString(),broadcast:null,childPrefix:child,childSubnetCount:children,limitations:["Address counts are exact decimal strings; no addresses enumerated.","IPv6 has no broadcast address. First/last are mathematical boundaries, not assignability advice. No routing or reachability claim."]};
}
function mtu(s){
 const x=object(s),v=x.ipVersion,m=x.mtu,over=x.extraIpHeaderBytes??0,tcp=x.tcpOptionBytes??0;
 if(![4,6].includes(v)||!Number.isInteger(m)||m<68||m>65535||!Number.isInteger(over)||over<0||over>2048||over%4!==0||(v===4&&over>40)||!Number.isInteger(tcp)||tcp<0||tcp>40||tcp%4!==0)throw Error("Enter IP version 4 or 6, MTU 68–65535, and valid header/option byte counts.");
 const ip=v===4?20:40,baseMss=m-ip-20,available=baseMss-over-tcp,echo=m-ip-over-8;
 if(available<0||echo<0)throw Error("Headers exceed MTU.");
 return {source:"Local packet-size arithmetic",ipVersion:v,mtu:m,fixedIpHeaderBytes:ip,extraIpHeaderBytes:over,tcpOptionBytes:tcp,nominalTcpMss:baseMss,estimatedTcpPayloadWithOptions:available,estimatedIcmpEchoPayload:echo,observations:v===6&&m<1280?["Below the IPv6 minimum link MTU of 1280 bytes; investigate context."]:[],limitations:["MTU is the supplied IP-layer packet limit, not measured path MTU.","Nominal TCP MSS subtracts fixed IP and TCP headers; options reduce actual payload. Tunnel/encapsulation overhead is not automatically inferred. No packets sent or configuration changed."]};
}
function cache(s){
 const lines=bounded(s).split(/\r\n|\r|\n/),start=lines.findIndex(x=>x.trim()),fields=Object.create(null);
 if(start<0)throw Error("Paste one HTTP response header block.");
 const status=lines[start].trim().match(/^HTTP\/(?:1\.[01]|2(?:\.0)?|3(?:\.0)?)\s+([1-5]\d\d)(?:\s|$)/i);
 if(!status)throw Error("Start with an HTTP response status line.");
 let ignored=0;for(const line of lines.slice(start+1)){if(!line.trim())break;const h=line.match(/^([!#$%&'*+.^_\x60|~0-9A-Za-z-]+):[ \t]*(.*)$/);if(!h){ignored++;continue}const k=h[1].toLowerCase();if(["cache-control","age","expires","date","etag","last-modified","vary","set-cookie","x-cache","cf-cache-status","via"].includes(k))(fields[k]??=[]).push(h[2].trim())}
 const directives=Object.create(null);let malformed=0;
 // Split on commas outside quoted strings; do not return arbitrary values.
 for(const line of fields["cache-control"]??[]){
  let part="",quoted=false,escape=false;const parts=[];
  for(const c of line){if(escape){part+=c;escape=false;continue}if(quoted&&c==="\\"){part+=c;escape=true;continue}if(c==='"')quoted=!quoted;if(c===","&&!quoted){parts.push(part);part=""}else part+=c}
  if(quoted||escape){malformed++;continue}parts.push(part);
  for(const item of parts){const m=item.trim().match(/^([a-z][a-z0-9_-]*)(?:\s*=\s*(.+))?$/i);if(!m){malformed++;continue}const key=m[1].toLowerCase();(directives[key]??=[]).push(m[2]??null)}
 }
 const has=k=>Object.hasOwn(directives,k),numeric=arr=>arr?.length===1&&typeof arr[0]==="string"&&/^\d{1,10}$/.test(arr[0])&&+arr[0]<=2147483648?+arr[0]:null;
 const max=numeric(directives["max-age"]),shared=numeric(directives["s-maxage"]),age=numeric(fields.age);
 const obs=[];if(has("no-store"))obs.push("no-store directive shown; response storage is prohibited by this directive, subject to protocol context.");
 if(has("no-cache"))obs.push("no-cache directive shown; reuse generally requires validation (qualified forms may apply to named fields).");
 if(has("private"))obs.push("private directive shown; shared-cache storage is restricted (qualified forms may apply to named fields).");
 if(has("public")&&has("private"))obs.push("Both public and private supplied; review conflicting policy.");
 if(has("max-age")&&max===null||has("s-maxage")&&shared===null)obs.push("Malformed or repeated freshness directive; do not infer freshness.");
 if(age!==null&&max!==null&&age>=max)obs.push("Reported Age meets or exceeds declared max-age; not a complete current-age calculation.");
 if(fields["set-cookie"])obs.push("Set-Cookie present; cookie value omitted. Header alone does not establish cacheability.");
 const known=["public","private","no-store","no-cache","must-revalidate","proxy-revalidate","immutable","max-age","s-maxage","stale-while-revalidate","stale-if-error"];
 return {source:"Pasted HTTP response evidence",status:+status[1],directives:known.filter(has),maxAgeSeconds:max,sharedMaxAgeSeconds:shared,reportedAgeSeconds:age,malformedDirectiveCount:malformed,unknownDirectiveCount:Object.keys(directives).filter(k=>!known.includes(k)).length,unrecognisedHeaderLines:ignored,headerPresence:Object.fromEntries(["expires","date","etag","last-modified","vary","set-cookie","x-cache","cf-cache-status","via"].map(k=>[k,!!fields[k]])),observations:obs,limitations:["One response block; request context, current age, qualified directives, validators and intermediary behaviour are not fully evaluated.","Cache markers are not proof of a hit or miss. Raw header values, cookies and unknown directive names omitted. No HTTP requests."]};
}
function host(s){if(typeof s!=="string"||s.length>253)return null;const h=s.toLowerCase().replace(/\.$/,"");return h.split(".").every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))?h:null}
function iso(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s))return null;const v=Date.parse(s);return Number.isFinite(v)&&new Date(v).toISOString()===s.replace("Z",".000Z")?v:null}
function tls(s){
 const x=object(s),target=host(x.dnsName),from=iso(x.notBefore),to=iso(x.notAfter),at=iso(x.observedAt);
 if(!target||/^\d+(?:\.\d+){3}$/.test(target)||from===null||to===null||at===null||from>to||!Array.isArray(x.dnsSans)||x.dnsSans.length>200)throw Error("Provide an ASCII DNS name, DNS SAN array and valid UTC observation/validity timestamps.");
 let match=false,invalid=0;
 for(const value of x.dnsSans){
  if(typeof value!=="string"){invalid++;continue}
  if(value.startsWith("*.")){const h=host(value.slice(2));if(!h||!h.includes(".")){invalid++;continue}const p=target.split(".");if(p.length===h.split(".").length+1&&p.slice(1).join(".")===h)match=true}
  else{const h=host(value);if(!h){invalid++;continue}if(h===target)match=true}
 }
 return {source:"Manually supplied TLS certificate evidence",nameObservation:match?"Matching DNS SAN shown":invalid?"No matching supported SAN shown; some entries unsupported":"No matching DNS SAN shown",sanCount:x.dnsSans.length,unsupportedSanCount:invalid,validityObservation:at<from?"Before stated validity":at>to?"After stated validity":"Within stated validity dates",secondsUntilStatedExpiry:Math.trunc((to-at)/1000),reportedProtocol:["TLS 1.0","TLS 1.1","TLS 1.2","TLS 1.3"].includes(x.protocol)?x.protocol:null,limitations:["Only supplied ASCII DNS SAN names and UTC dates are compared; no common-name fallback, IP SAN or other identity types.","Not a certificate parser, trust-chain, revocation, signature, key-strength or TLS handshake validation. No network connection. SAN strings and target omitted from output."]};
}
function latency(s){
 const blocks=bounded(s).split(/^=== COMPARISON ===[ \t]*$/m);if(blocks.length!==2||blocks.some(x=>!x.trim()))throw Error("Provide two evidence blocks separated by === COMPARISON ===.");
 const parse=block=>{
  const ls=block.trim().split(/\r?\n/);if(ls.length>10000)throw Error("Maximum 10,000 lines per block.");
  if(ls[0].trim()==="SAMPLES"){
   const vals=[];let timeout=0,censored=0;
   for(const line of ls.slice(1)){const l=line.trim();if(!l)continue;if(/^timeout$/i.test(l)){timeout++;continue}if(/^<\s*1$/.test(l)){censored++;continue}if(!/^\d{1,8}(?:\.\d{1,6})?$/.test(l)||+l>86400000)throw Error("Samples must be milliseconds, <1, or timeout.");vals.push(+l)}
   const n=vals.length+censored+timeout;if(!n)throw Error("No samples supplied.");const a=vals.sort((a,b)=>a-b),count=a.length;
   return {format:"Explicit samples",attempts:n,timeoutCount:timeout,timeoutPercent:Number((timeout/n*100).toFixed(2)),exactSamples:count,censoredSamples:censored,medianExactMs:count?(a[(count-1)>>1]+a[count>>1])/2:null,p95ExactMs:count?a[Math.ceil(.95*count)-1]:null,reportedPacketLossPercent:null,reportedLatencySummary:null};
  }
  const normalised=block.split(/\r\n|\r|\n/).map(line=>/^\s*\d+\s+bytes from\s+/i.test(line)?"Ping reply: "+line.trim():line).join("\n");
  const r=net.pingTrace(normalised);if(r.hops.length)throw Error("Use ping summaries, not traceroute hops, for latency comparison.");
  if(r.packetLossPercent===null&&r.reportedLatencySummary===null&&r.replyCount===0)throw Error("No supported ping evidence recognised.");
  const loss=r.packetLossPercent;
  const summary=r.reportedLatencySummary;
  const exact=r.replySamples.filter(x=>!x.lessThan&&Number.isFinite(x.ms)&&x.ms>=0).map(x=>x.ms).sort((a,b)=>a-b),n=exact.length;
  return {format:"Pasted ping evidence",attempts:null,timeoutCount:null,timeoutPercent:null,exactSamples:n,censoredSamples:r.replySamples.filter(x=>x.lessThan).length,medianExactMs:n?(exact[(n-1)>>1]+exact[n>>1])/2:null,p95ExactMs:n?exact[Math.ceil(.95*n)-1]:null,reportedPacketLossPercent:loss!==null&&loss>=0&&loss<=100?loss:null,reportedLatencySummary:summary&&Object.values(summary).every(x=>Number.isFinite(x)&&x>=0)?summary:null,sampleListTruncated:r.replyCount>r.replySamples.length};
 };
 return {source:"Supplied latency evidence",affected:parse(blocks[0]),comparison:parse(blocks[1]),limitations:["Use matching targets, protocols, devices and test conditions. The tool cannot verify comparability.","Timeouts in explicit samples and reported ping packet loss are distinct metrics. Percentiles exclude censored and missing values; p95 uses nearest rank of exact samples only.","Ping replies and traceroute hops do not prove application reachability or root cause. No packets sent."]};
}
const api=Object.freeze({ipv6Subnet,mtu,cache,tls,latency});if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxAdvancedNetwork=api;
})(typeof window!=="undefined"?window:globalThis);
