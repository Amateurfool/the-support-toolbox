"use strict";
function run({pattern,flags,input,replacement,mode}){
if(typeof pattern!=="string"||pattern.length>2000||typeof input!=="string"||input.length>50000||typeof replacement!=="string"||replacement.length>1000)throw Error("Regex input limit");
if(!/^[dgimsuy]*$/.test(flags)||new Set(flags).size!==flags.length)throw Error("Unsupported or repeated flags");
const re=new RegExp(pattern,flags),matches=[];let m;
while((m=re.exec(input))!==null){if(m.length>100||matches.length*m.length>10000)throw Error("Capture limit");matches.push({index:m.index,match:m[0],captures:m.slice(1),groups:m.groups||null});if(matches.length>=500||!re.global&&!re.sticky)break;if(m[0]===""){const cp=input.codePointAt(re.lastIndex);re.lastIndex+=re.unicode&&cp>65535?2:1}}
if(mode==="replace"){if(replacement.includes(""use strict";
function run({pattern,flags,input,replacement,mode}){
if(typeof pattern!=="string"||pattern.length>2000||typeof input!=="string"||input.length>50000||typeof replacement!=="string"||replacement.length>1000)throw Error("Regex input limit");
if(!/^[dgimsuy]*$/.test(flags)||new Set(flags).size!==flags.length)throw Error("Unsupported or repeated flags");
const re=new RegExp(pattern,flags),matches=[];let m;
while((m=re.exec(input))!==null){matches.push({index:m.index,match:m[0],captures:m.slice(1),groups:m.groups||null});if(matches.length>=500||!re.global&&!re.sticky)break;if(m[0]===""){const cp=input.codePointAt(re.lastIndex);re.lastIndex+=re.unicode&&cp>65535?2:1}}
")||replacement.includes("$\u0027"))throw Error("Prefix/suffix replacement tokens unsupported");if(input.length*(1+replacement.length)>5000000||replacement.includes("$")&&input.length>2000)throw Error("Replacement expansion limit");const result=input.replace(new RegExp(pattern,flags),replacement);if(result.length>200000)throw Error("Replacement output limit");return {matches,limitReached:matches.length===500,replacement:result}}
return {matches,limitReached:matches.length===500};
}
if(typeof module!=="undefined")module.exports={run};else self.onmessage=e=>{try{self.postMessage({ok:true,result:run(e.data)})}catch(error){self.postMessage({ok:false,error:error.message})}};
