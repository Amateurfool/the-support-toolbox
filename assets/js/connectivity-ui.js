"use strict";
window.toolboxConnectivityUI={mount(root){
root.replaceChildren();
const engine=window.toolboxNetworkEvidence,roles=["Affected connection","Working connection / hotspot","VPN on affected connection (optional)"],outcomes=["Not checked","Loads normally","Loads slowly","Partially loads","Fails to load","Access denied / HTTP error"];
let alive=true,revision=0,synthetic=false;
const make=(tag,txt,parent=root)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;parent.append(el);return el};
const button=(label,parent,fn)=>{const b=make("button",label,parent);b.type="button";b.addEventListener("click",fn);return b};
make("p","Class A — local browser processing. No network requests, diagnostic scripts or automatic configuration changes.");
make("p","Use the same exact target, device, browser and capture conditions on each connection. Switch networks yourself. Record actual navigation outcomes, not fetch timings. Import only authorised HAR files; captures may contain credentials and personal or confidential data. Prefer sanitised exports. Target and provider labels and notes are optional, local-only, and excluded from the aggregate report. Never enter credentials or confidential details unless your organisation has authorised this tool.");
const privateFields=[];
function privateInput(label,id,parent,max,multiline=false){
 const l=make("label",label,parent),el=make(multiline?"textarea":"input",undefined,l);el.id=id;el.maxLength=max;el.setAttribute("autocomplete","off");el.setAttribute("spellcheck","false");if(multiline)el.rows=3;
 privateFields.push(el);return el;
}
const context=make("fieldset");context.className="connectivity-context";make("legend","Investigation context — excluded from report",context);
const target=privateInput("Target URL or label (not opened)","connectivity-target",context,2048);
privateInput("Device, browser and capture conditions","connectivity-device",context,500);
privateInput("Investigation notes (local only)","connectivity-notes",context,3000,true);
const demoControls=make("div");demoControls.className="actions";
button("Load synthetic example",demoControls,()=>loadExample());
const fields=roles.map((role,i)=>{
 const section=make("fieldset");section.className="connectivity-role";make("legend",role,section);
 const provider=privateInput("Provider / connection label (local only)","connectivity-provider-"+i,section,200);
 privateInput("Connection notes (local only)","connectivity-note-"+i,section,2000,true);
 const l=make("label","Observed navigation outcome",section),outcome=make("select",undefined,l);
 for(const v of outcomes){const o=make("option",v,outcome);o.value=v}
 outcome.value=outcomes[0];
 const tl=make("label","Observed load time in seconds (optional)",section),time=make("input",undefined,tl);time.type="number";time.min="0";time.max="3600";time.step="0.1";
 const fl=make("label","Import local HAR (maximum 5 MiB)",section),file=make("input",undefined,fl);file.type="file";file.accept=".har,.json,application/json";
 const status=make("p","No capture imported.",section);status.setAttribute("role","status");
 const native=privateInput("Optional pasted Test-NetConnection result (local only)","connectivity-windows-"+i,section,20000,true);
 const nativeStatus=make("p","No Windows result supplied.",section);nativeStatus.setAttribute("role","status");
 const field={role,outcome,time,file,status,native,nativeStatus,aggregate:null,token:0};
 file.addEventListener("change",async()=>{
  const token=++field.token,f=file.files?.[0];file.value="";
  if(!f)return;
  field.aggregate=null;changed();status.textContent="Reading local evidence…";
  try{
   if(!Number.isFinite(f.size)||f.size>5*1024*1024)throw Error("File exceeds 5 MiB.");
   const raw=await f.text();
   if(!alive||token!==field.token)return;
   field.aggregate=engine.analyseHar(raw);
   status.textContent="Capture imported: "+field.aggregate.counts.total+" entries. Raw capture not retained by this utility.";
  }catch(e){if(!alive||token!==field.token)return;status.textContent="Import failed. Check HAR format and size limits.";field.aggregate=null;}
  changed();
 });
 button("Clear "+role+" capture",section,()=>{field.token++;file.value="";field.aggregate=null;status.textContent="No capture imported.";changed()});
 outcome.addEventListener("change",changed);time.addEventListener("input",changed);
 return field;
});
make("h3","Connection comparison");
const cl=make("label","I confirm the recorded tests used the same target, device, browser and comparable capture conditions");
const confirmed=make("input",undefined,cl);confirmed.type="checkbox";confirmed.id="connectivity-comparable";
confirmed.addEventListener("change",render);
for(const el of privateFields)el.addEventListener("input",changed);
const demoNotice=make("p","");demoNotice.setAttribute("role","status");
function changed(){confirmed.checked=false;render()}
const charts=make("div");charts.className="connectivity-charts";charts.setAttribute("aria-label","HAR median timing comparison");
const comparisonNote=make("p","");comparisonNote.setAttribute("role","status");
const summary=make("div");summary.setAttribute("aria-label","Connection comparison summary");
make("p","Review the aggregate output before copying. Counts and timings may still be confidential. Different captures are not necessarily comparable; no causal diagnosis is made.");
const ol=make("label","Aggregate report (review before sharing)"),output=make("textarea",undefined,ol);output.readOnly=true;output.id="connectivity-report";output.rows=14;
const controls=make("div");controls.className="actions";
const message=make("p","");message.setAttribute("role","status");
const seconds=field=>{const raw=field.time.value;if(raw==="")return null;const n=Number(raw);return Number.isFinite(n)&&n>=0&&n<=3600?n:null};
function report(){
 const list=fields.map(f=>{
 let windows=null;try{windows=engine.windowsConnection(f.native.value);f.nativeStatus.textContent=windows?"Selected Windows indicators recognised. Not an application or TLS test.":"No Windows result supplied."}catch{f.nativeStatus.textContent="Windows evidence not recognised or ambiguous; omitted."}
 return {role:f.role,outcome:outcomes.includes(f.outcome.value)?f.outcome.value:outcomes[0],observedSeconds:seconds(f),har:f.aggregate,windows};
 });
 return {schema:"toolbox-connectivity-comparison-v2",source:"Observed and imported evidence; not a live test",containsSyntheticExample:synthetic,roles:list,comparison:engine.comparison(list,confirmed.checked),limitations:["Local target, provider, notes and raw Windows evidence are excluded. Selected Test-NetConnection indicators are imported observations only; no target, TCP application or TLS validation.","Observed times are manually entered; HAR timing is reported by the capture.","Status and timing differences do not identify the cause. Missing markers are not proof of a direct connection.","Review aggregate values for confidentiality before sharing."]};
}
function render(){
 if(!alive)return;
 revision++;
 const data=report();summary.replaceChildren();
 for(const f of data.roles){const p=make("p",undefined,summary);const strong=make("strong",f.role+": ",p);make("span",f.outcome+"; "+(f.observedSeconds===null?"time not recorded":f.observedSeconds+" s")+"; "+(f.har?f.har.counts.total+" HAR entries, "+f.har.counts.timeouts+" explicit connection timeouts":"no HAR capture"),p)}
 demoNotice.textContent=synthetic?"Contains synthetic demonstration data. Reset before starting a real investigation.":"";
 comparisonNote.textContent=confirmed.checked?"Comparable conditions confirmed by engineer; differences shown in report. This does not establish cause.":"Comparability not confirmed. Raw summaries are shown; calculated differences are withheld.";
 charts.replaceChildren();
 const measures=[["duration","Request duration"],["dns","DNS"],["connect","Connection"],["ssl","TLS"],["wait","Waiting"],["receive","Receiving"]];
 for(const [key,label] of measures){
  const row=make("fieldset",undefined,charts);make("legend",label+" — median milliseconds",row);
  const vals=data.comparison.values.map(v=>v.medianMs[key]),max=Math.max(1,...vals.filter(v=>v!==null));
  vals.forEach((v,i)=>{
   const line=make("div",undefined,row);line.className="connectivity-bar";
   const samples=data.roles[i].har?.timings[key]?.samples??0;
   make("span",roles[i]+": "+(v===null?"Not available":v+" ms ("+samples+" samples)"),line);
   if(v!==null){const bar=make("meter",undefined,line);bar.min=0;bar.max=max;bar.value=v;bar.setAttribute("aria-label",roles[i]+" "+label+" median "+v+" milliseconds");}
  });
 }
 output.value=JSON.stringify(data,null,2);message.textContent="";
}
button("Copy output",controls,async()=>{
 const current=++revision,text=output.value;if(!text)return;
 try{await navigator.clipboard.writeText(text);if(alive&&current===revision)message.textContent="Output copied. Review before sharing."}
 catch{if(alive&&current===revision){output.focus();output.select();message.textContent="Clipboard unavailable. Copy the selected text manually."}}
});
function reset(){revision++;synthetic=false;confirmed.checked=false;for(const el of privateFields)el.value="";for(const f of fields){f.token++;f.outcome.value=outcomes[0];f.time.value="";f.file.value="";f.aggregate=null;f.status.textContent="No capture imported."}render()}
function loadExample(){
 reset();synthetic=true;target.value="Synthetic example — example.test";
 const makeHar=(durations,timeout)=>JSON.stringify({log:{entries:durations.map((v,i)=>({request:{url:"https://example.test/resource-"+i},response:{status:timeout&&i===0?0:200},_error:timeout&&i===0?"net::ERR_CONNECTION_TIMED_OUT":undefined,time:v,timings:{dns:i===0?20:-1,connect:40,ssl:25,wait:v-80,receive:10}}))}});
 for(const [i,durations,timeout,observed,outcome] of [[0,[12000,240,480],true,"12.5","Loads slowly"],[1,[180,120,160],false,"0.8","Loads normally"],[2,[220,160,180],false,"1.1","Loads normally"]]){
  const f=fields[i];f.aggregate=engine.analyseHar(makeHar(durations,timeout));f.status.textContent="Synthetic demonstration capture — "+durations.length+" entries.";f.time.value=observed;f.outcome.value=outcome;
 }
 render();
}
button("Reset",controls,reset);render();
return {readOutput:()=>alive?output.value:"",destroy(){alive=false;revision++;synthetic=false;confirmed.checked=false;for(const el of privateFields)el.value="";for(const f of fields){f.token++;f.aggregate=null;f.file.value="";f.time.value="";f.outcome.value=outcomes[0]}output.value="";root.replaceChildren()}};
}};
