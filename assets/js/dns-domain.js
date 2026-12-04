"use strict";
(function(root){
const net=typeof module==="object"&&module.exports?require("./network.js"):root.toolboxNetwork;
const LIMIT=500000,MAX=2000;
function bounded(s){if(typeof s!=="string"||s.length>LIMIT)throw Error("Input exceeds 500,000 characters or is not text.");return s;}
function name(s){if(typeof s!=="string")return null;if(s===".")return ".";const n=s.toLowerCase().replace(/\.$/,"");return n.length<=253&&n.split(".").every(x=>/^[a-z0-9_-]{1,63}$/.test(x))?n+".":null}
function txt(s){const parts=[...s.matchAll(/"([^"\\]*)"/g)];return parts.length&&s.replace(/"[^"\\]*"/g,"").trim()===""?parts.map(x=>x[1]).join(""):null}
function canonical(type,value){
 const v=value.trim(),p=v.split(/\s+/);
 if(type==="A"||type==="AAAA"){try{const a=net.ip(v);return a.version===(type==="A"?4:6)?a.expanded||v:null}catch{return null}}
 if(["NS","CNAME","PTR","DNAME"].includes(type))return name(v);
 if(type==="MX"){const n=name(p[1]);return p.length===2&&/^\d{1,5}$/.test(p[0])&&+p[0]<=65535&&n?+p[0]+" "+n:null}
 if(type==="TXT")return txt(v);
 if(type==="DS")return p.length>=4&&p.slice(0,3).every(x=>/^\d{1,5}$/.test(x))&&/^[a-f0-9]+$/i.test(p.slice(3).join(""))?p.slice(0,3).map(Number).join(" ")+" "+p.slice(3).join("").toUpperCase():null;
 // Uninterpreted RDATA is intentionally not used for equality claims.
 return null;
}
function parse(s){
 bounded(s);const records=[],headers=[],questions=[],flags=[];let section="unspecified",unrecognised=0,malformed=0;
 for(const line of s.split(/\r?\n/)){
  const l=line.trim();if(!l)continue;
  const h=l.match(/^;;.*HEADER.*status:\s*([A-Z0-9]+),/i);if(h){headers.push(h[1].toUpperCase());section="unspecified";continue}
  const f=l.match(/^;; flags:\s*([^;]*);/);if(f){flags.push(f[1].trim().split(/\s+/));continue}
  const sec=l.match(/^;; (QUESTION|ANSWER|AUTHORITY|ADDITIONAL) SECTION:/);if(sec){section=sec[1].toLowerCase();continue}
  const q=l.match(/^;([^;\s]+)\s+IN\s+([A-Z0-9]+)$/i);if(section==="question"&&q){const n=name(q[1]);if(n)questions.push({owner:n,type:q[2].toUpperCase()});continue}
  if(l.startsWith(";"))continue;
  const m=l.match(/^(\S+)\s+(\d+)\s+IN\s+([A-Z][A-Z0-9]*)\s+(.+)$/i);
  if(!m){unrecognised++;continue}
  if(records.length>=MAX)throw Error("Record limit of 2,000 exceeded.");
  const owner=name(m[1]),ttl=Number(m[2]),type=m[3].toUpperCase(),value=canonical(type,m[4]);
  if(!owner||!Number.isSafeInteger(ttl)||ttl>2147483647){malformed++;continue}
  records.push({owner,ttl,type,value,section});if(value===null)malformed++;
 }
 return {records,headers,questions,flags,unrecognised,malformed};
}
function split(s,marker){const parts=bounded(s).split(new RegExp("^"+marker+"\\s*$","m"));if(parts.length!==2||parts.some(x=>!x.trim()))throw Error("Provide two non-empty evidence blocks separated by "+marker+".");return parts.map(parse)}
const set=arr=>[...new Set(arr)].sort();
const diff=(a,b)=>a.filter(x=>!b.includes(x));
// Native console formats cannot establish raw DNS RCODE, AD, server identity or completeness.
// The Question line is explicitly engineer-supplied, never inferred from returned names.
function nativeResolver(s){
 const lines=s.trim().split(/\r?\n/),q=lines.shift()?.match(/^Question:\s+(\S+)\s+IN\s+(A|AAAA|NS|CNAME|PTR)$/i);
 if(!q||!name(q[1]))throw Error("Native evidence requires Question: hostname IN A (or AAAA, NS, CNAME, PTR) as first line.");
 const question={owner:name(q[1]),type:q[2].toUpperCase()};
 const records=[],headers=[],flags=[];let unrecognised=0,malformed=0,format=null;
 const add=(owner,type,value,ttl,section)=>{
  if(records.length>=MAX)throw Error("Record limit of 2,000 exceeded.");
  const n=name(owner),v=canonical(type,value);
  if(!n||v===null||ttl!==null&&(!Number.isInteger(ttl)||ttl<0||ttl>2147483647)){malformed++;return}
  records.push({owner:n,ttl,type,value:v,section});
 };
 const head=lines.findIndex(l=>/^\s*Name\s+Type\s+TTL\s+Section\s+(IPAddress|NameHost)\s*$/i.test(l));
 if(head>=0){
  format="Resolve-DnsName selected table";
  for(const line of lines.slice(0,head))if(line.trim())unrecognised++;
  const col=lines[head].trim().split(/\s+/).at(-1).toLowerCase();
  for(const l of lines.slice(head+1)){
   if(!l.trim()||/^\s*[-\s]+\s*$/.test(l))continue;
   const m=l.trim().match(/^(\S+)\s+(A|AAAA|NS|CNAME|PTR)\s+(\d+)\s+(Answer|Authority|Additional)\s+(\S+)$/i);
   if(!m){unrecognised++;continue}
   const type=m[2].toUpperCase();
   if((col==="ipaddress")!==["A","AAAA"].includes(type)){malformed++;continue}
   add(m[1],type,m[5],Number(m[3]),m[4].toLowerCase());
  }
 }else{
  format="nslookup address list";let answer=null,continuation=false,serverCount=0,answerCount=0;
  if(!["A","AAAA"].includes(question.type))throw Error("This nslookup format supports only A or AAAA address lists.");
  for(const l of lines){
   if(!l.trim()){continuation=false;continue}
   if(/^\s*Server:/i.test(l)){serverCount++;answer=null;continuation=false;continue}
   if(/^\s*Non-authoritative answer:\s*$/i.test(l)){continuation=false;continue}
   const m=l.match(/^\s*Name:\s*(\S+)\s*$/i);if(m){answer=name(m[1]);answerCount++;continuation=false;if(answer!==question.owner)malformed++;continue}
   const addr=l.match(/^\s*Address(?:es)?:\s*(\S+)\s*$/i);
   const candidate=addr?.[1]||(continuation?l.match(/^\s+(\S+)\s*$/)?.[1]:null);
   if(candidate){
    // Resolver address is not a returned answer.
    if(!answer&&addr&&answerCount===0)continue;
    if(answer){let ip;try{ip=net.ip(candidate)}catch{malformed++;continuation=false;continue}
     const type=ip.version===4?"A":"AAAA";
     if(type!==question.type){malformed++;continuation=false;continue}
     add(answer,type,candidate,null,"answer");continuation=true;continue;}
   }
   unrecognised++;continuation=false;
  }
  if(serverCount>1||answerCount!==1)malformed++;
 }
 const eligible=records.filter(r=>r.section==="answer");
 // Limit comparison to direct answers of the supplied owner/type; chains and partial
 // native output require review in the original utility.
 const nativeComparable=eligible.length>0&&eligible.every(r=>r.owner===question.owner&&r.type===question.type)&&!unrecognised&&!malformed;
 return {records,headers,questions:[question],flags,unrecognised,malformed,format,nativeComparable};
}
function resolver(s){
 const parts=bounded(s).split(/^=== RESOLVER B ===[ \t]*$/m);
 if(parts.length!==2||parts.some(x=>!x.trim()))throw Error("Provide two non-empty evidence blocks separated by === RESOLVER B ===.");
 const [a,b]=parts.map(p=>/^Question:/i.test(p.trim())?nativeResolver(p):parse(p));
 if([a,b].some(x=>x.headers.length>1||x.questions.length>1||x.flags.length>1))throw Error("Provide one DNS response per resolver.");
 const summary=x=>({format:x.format??"dig-style",questionOrigin:x.format?"Engineer supplied":"Reported question section",reportedStatus:x.headers[0]??null,reportedAD:x.flags.length?x.flags[0].includes("ad"):null,question:x.questions[0]??null,answerRecords:x.records.filter(r=>r.section==="answer"||r.section==="unspecified").length,unrecognisedLines:x.unrecognised,unsupportedOrMalformedRdata:x.malformed});
 const sa=summary(a),sb=summary(b);
 const comparable=!!sa.question&&!!sb.question&&sa.question.owner===sb.question.owner&&sa.question.type===sb.question.type&&(a.format?a.nativeComparable:sa.reportedStatus!==null)&&(b.format?b.nativeComparable:sb.reportedStatus!==null);
 const collect=x=>x.records.filter(r=>(r.section==="answer"||r.section==="unspecified")&&r.value!==null);
 const aa=collect(a),bb=collect(b),key=r=>JSON.stringify([r.owner,r.type,r.value]),ka=set(aa.map(key)),kb=set(bb.map(key));
 const describe=(keys,rows)=>keys.map(k=>{const r=rows.find(x=>key(x)===k);return {owner:r.owner,type:r.type,value:r.type==="TXT"?"[TXT value omitted]":r.value}});
 const matchingTtl=ka.filter(k=>kb.includes(k)).map(k=>{const r=aa.find(x=>key(x)===k);return {owner:r.owner,type:r.type,ttlA:set(aa.filter(x=>key(x)===k&&x.ttl!==null).map(x=>x.ttl)),ttlB:set(bb.filter(x=>key(x)===k&&x.ttl!==null).map(x=>x.ttl))}});
 return {source:"Pasted DNS evidence, not live resolution",resolverA:sa,resolverB:sb,matchingQuestion:comparable,comparison:comparable?{sameReportedStatus:sa.reportedStatus!==null&&sb.reportedStatus!==null?sa.reportedStatus===sb.reportedStatus:null,onlyA:describe(diff(ka,kb),aa),onlyB:describe(diff(kb,ka),bb),matchingSupportedRecords:ka.filter(k=>kb.includes(k)).length,matchingTtl}:null,limitations:["One dig-style response or supported English Windows address/name table per block. Native input requires engineer-supplied Question line; DNS response status and AD remain unknown.","Unsupported or malformed data is excluded. Native comparison requires direct matching owner/type and no unrecognised or malformed lines; dig comparison requires question/status evidence. Unknown TTL is omitted. Differences can be legitimate; no proof of complete response.","AD is a reported resolver flag, not independent DNSSEC validation. Review names and addresses before sharing."]};
}
function tags(value){const map=Object.create(null),duplicates=[];let invalid=0;for(const t of value.split(";")){if(!t.trim())continue;const m=t.trim().match(/^([a-z][a-z0-9_]*)\s*=\s*(.*)$/i);if(!m){invalid++;continue}const k=m[1].toLowerCase();if(Object.hasOwn(map,k))duplicates.push(k);else map[k]=m[2].trim()}return {map,duplicates,invalid}}
function email(s){
 const p=parse(s),groups=new Map();
 for(const r of p.records.filter(r=>r.section==="answer"||r.section==="unspecified")){
  if(r.value===null)continue;const k=r.owner;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);
 }
 const owners=[];
 for(const [owner,rows] of groups){
  const mx=set(rows.filter(r=>r.type==="MX").map(r=>r.value)),records=set(rows.filter(r=>r.type==="TXT").map(r=>r.value));
  const spf=records.filter(x=>/^v=spf1(?:\s|$)/i.test(x)),dmarc=owner.startsWith("_dmarc.")?records.filter(x=>/^v\s*=\s*DMARC1(?:\s*;|\s*$)/i.test(x)):[],dkim=owner.includes("._domainkey.")?records:[],aliases=set(rows.filter(r=>r.type==="CNAME").map(r=>r.value));
  if(!(mx.length||spf.length||dmarc.length||dkim.length||aliases.length))continue;
  const issues=[];
  if(mx.includes("0 .")&&mx.length>1)issues.push("Null MX is mixed with other MX records; review.");
  if(mx.some(x=>x.endsWith(" .")&&x!=="0 ."))issues.push("Root exchange with nonzero preference is not a standard null MX.");
  if(spf.length>1)issues.push("Multiple distinct SPF records for this owner; verify a single current RRset.");
  if(dmarc.length>1)issues.push("Multiple distinct DMARC policy records for this owner; verify the current RRset.");
  const spfSummary=spf.map(x=>{const terms=x.trim().split(/\s+/).slice(1),lookupTerms=terms.filter(t=>/^[+?~-]?(?:include:|a(?:[:/]|$)|mx(?:[:/]|$)|ptr(?::|$)|exists:|redirect=)/i.test(t)).length;return {topLevelLookupTerms:lookupTerms,allQualifiers:terms.filter(t=>/^[+?~-]?all$/i.test(t)).map(t=>t.length===3?"+":t[0]),review:lookupTerms>10?"More than ten top-level lookup-causing terms; review evaluation paths.":"Recursive lookup count not evaluated."}});
  const dm=dmarc.map(x=>{const t=tags(x),policy=t.map.p??null;return {declaredPolicy:["none","quarantine","reject"].includes(policy)?policy:policy===null?"not supplied":"unrecognised",assessmentIfOtherwiseValid:policy===null?"RFC 9989 defaults absent p to none":null,testingTag:["y","n"].includes(t.map.t)?t.map.t:null,reportingAddressesPresent:Object.hasOwn(t.map,"rua")||Object.hasOwn(t.map,"ruf"),duplicateTagCount:t.duplicates.length,malformedTagCount:t.invalid}});
  const dk=dkim.map(x=>{const t=tags(x),key=t.map.p;return {publicKeyField:key===undefined?"not shown":key===""?"empty (revocation indicator)":"present, not validated",keyType:["rsa","ed25519"].includes(t.map.k)?t.map.k:t.map.k===undefined?"not supplied":"other",duplicateTagCount:t.duplicates.length,malformedTagCount:t.invalid}});
  owners.push({owner,mx,mxObservation:mx.length===1&&mx[0]==="0 ."?"Null MX shown — declares no inbound mail":mx.length?"MX evidence supplied":"No MX evidence supplied (not proof of absence)",spf:spfSummary,dmarc:dm,dkim:dk,aliases,issues});
 }
 return {source:"Pasted email DNS evidence",owners,unrecognisedLines:p.unrecognised,unsupportedOrMalformedRdata:p.malformed,limitations:["Dig-style IN records only, no network queries. Distinct records grouped by owner; repeated observations may reflect different times.","No recursive SPF evaluation, DMARC discovery/tree walk, DKIM cryptographic validation, mail delivery test or authentication verdict.","DKIM selector must already be known; CNAME targets are not followed. Unshown records are not necessarily absent.","Raw TXT values, reporting addresses and public key material omitted from output. Owner names and MX/CNAME targets remain sensitive."]};
}
function delegation(s){
 const [parent,child]=split(s,"=== CHILD ===");
 const ns=x=>x.records.filter(r=>r.type==="NS"&&r.value!==null&&r.section!=="additional"&&r.section!=="question");
 const pa=ns(parent),ch=ns(child),po=set(pa.map(r=>r.owner)),co=set(ch.map(r=>r.owner));
 const comparable=po.length===1&&co.length===1&&po[0]===co[0]&&parent.headers.length<=1&&child.headers.length<=1;
 const a=set(pa.map(r=>r.value)),b=set(ch.map(r=>r.value)),zone=comparable?po[0]:null;
 return {source:"Pasted parent and child DNS evidence",parentOwners:po,childOwners:co,parentNameservers:a,childNameservers:b,comparison:comparable?{zone,onlyParent:diff(a,b),onlyChild:diff(b,a),matching:set(a.filter(x=>b.includes(x)))}:null,parentDSRecords:zone?parent.records.filter(r=>r.owner===zone&&r.type==="DS"&&r.value!==null&&r.section!=="additional").length:null,childDNSKEYRecordsShown:zone?child.records.filter(r=>r.owner===zone&&r.type==="DNSKEY"&&r.section!=="additional").length:null,limitations:["Supply parent referral and child apex response for the same zone. The tool cannot verify provenance or authority.","Only supplied NS records compared. Glue reachability, lame delegation and DNSSEC chain not tested. DS/DNSKEY counts are indicators, not cryptographic validation.","No evidence is not proof of absence."]};
}
function rdap(s){
 let p;try{p=JSON.parse(bounded(s))}catch{throw Error("Provide a bounded RDAP JSON domain object.");}
 if(!p||p.objectClassName!=="domain"||Array.isArray(p))throw Error("Expected one RDAP domain object, not a search result or error.");
 const list=(v,label)=>{if(v===undefined)return [];if(!Array.isArray(v)||v.length>MAX)throw Error("Invalid or oversized "+label+" array.");return v};
 const eventTypes=["registration","expiration","last changed","last update of RDAP database","transfer","deletion","reinstantiation","reregistration"];
 const events=list(p.events,"events").filter(e=>e&&eventTypes.includes(e.eventAction)&&typeof e.eventDate==="string"&&e.eventDate.length<=40&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(e.eventDate)&&Number.isFinite(Date.parse(e.eventDate))).map(e=>({action:e.eventAction,date:new Date(e.eventDate).toISOString()}));
 const statuses=list(p.status,"status"),known=["active","inactive","locked","pending create","pending delete","pending renew","pending transfer","pending update","client delete prohibited","client renew prohibited","client transfer prohibited","client update prohibited","server delete prohibited","server renew prohibited","server transfer prohibited","server update prohibited","redemption period","add period","auto renew period","renew period","transfer period","validated","associated"];
 const ns=list(p.nameservers,"nameservers");const secure=p.secureDNS;
 return {source:"Imported RDAP domain JSON, not live registration data",domain:name(p.ldhName),nameservers:set(ns.map(x=>name(x?.ldhName)).filter(Boolean)),events,status:set(statuses.filter(x=>known.includes(x))),otherStatusCount:statuses.filter(x=>!known.includes(x)).length,reportedDelegationSigned:typeof secure?.delegationSigned==="boolean"?secure.delegationSigned:null,reportedZoneSigned:typeof secure?.zoneSigned==="boolean"?secure.zoneSigned:null,limitations:["Selected RDAP fields only. Entity/contact records, handles, links, notices, raw unknown fields and actor data omitted.","Registration dates/status are supplied evidence, not verified ownership, current availability or expiry prediction. DNSSEC fields are reported indicators only. Review domain and nameserver names before sharing."]};
}
const api=Object.freeze({resolver,email,delegation,rdap});if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxDNSDomain=api;
})(typeof window!=="undefined"?window:globalThis);
