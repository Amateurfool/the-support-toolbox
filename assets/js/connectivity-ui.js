"use strict";
window.toolboxConnectivityUI={mount(root){
root.replaceChildren();
const engine=window.toolboxNetworkEvidence,roles=["Affected connection","Working connection / hotspot","VPN on affected connection (optional)"],outcomes=["Not checked","Loads normally","Loads slowly","Partially loads","Fails to load","Access denied / HTTP error"];
let alive=true,revision=0;
const make=(tag,txt,parent=root)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;parent.append(el);return el};
const button=(label,parent,fn)=>{const b=make("button",label,parent);b.type="button";b.addEventListener("click",fn);return b};
make("p","Class A — local browser processing. No network requests, diagnostic scripts or automatic configuration changes.");
make("p","Use the same exact target, device, browser and capture conditions on each connection. Switch networks yourself. Record actual navigation outcomes, not fetch timings. Import only authorised HAR files; captures may contain credentials and personal or confidential data. Prefer sanitised exports. No target URL is required or retained.");
const fields=roles.map(role=>{
 const section=make("fieldset");make("legend",role,section);
 const l=make("label","Observed navigation outcome",section),outcome=make("select",undefined,l);
 for(const v of outcomes){const o=make("option",v,outcome);o.value=v}
 outcome.value=outcomes[0];
 const tl=make("label","Observed load time in seconds (optional)",section),time=make("input",undefined,tl);time.type="number";time.min="0";time.max="3600";time.step="0.1";
 const fl=make("label","Import local HAR (maximum 5 MiB)",section),file=make("input",undefined,fl);file.type="file";file.accept=".har,.json,application/json";
 const status=make("p","No capture imported.",section);status.setAttribute("role","status");
 const field={role,outcome,time,file,status,aggregate:null,token:0};
 file.addEventListener("change",async()=>{
  const token=++field.token,f=file.files?.[0];file.value="";
  if(!f)return;
  field.aggregate=null;render();status.textContent="Reading local evidence…";
  try{
   if(!Number.isFinite(f.size)||f.size>5*1024*1024)throw Error("File exceeds 5 MiB.");
   const raw=await f.text();
   if(!alive||token!==field.token)return;
   field.aggregate=engine.analyseHar(raw);
   status.textContent="Capture imported: "+field.aggregate.counts.total+" entries. Raw capture not retained by this utility.";
  }catch(e){if(!alive||token!==field.token)return;status.textContent="Import failed. Check HAR format and size limits.";field.aggregate=null;}
  render();
 });
 button("Clear "+role+" capture",section,()=>{field.token++;file.value="";field.aggregate=null;status.textContent="No capture imported.";render()});
 outcome.addEventListener("change",()=>render());time.addEventListener("input",()=>render());
 return field;
});
make("h3","Connection comparison");
const summary=make("div");summary.setAttribute("aria-label","Connection comparison summary");
make("p","Review the aggregate output before copying. Counts and timings may still be confidential. Different captures are not necessarily comparable; no causal diagnosis is made.");
const ol=make("label","Aggregate report (review before sharing)"),output=make("textarea",undefined,ol);output.readOnly=true;output.rows=14;
const controls=make("div");controls.className="actions";
const message=make("p","");message.setAttribute("role","status");
const seconds=field=>{const raw=field.time.value;if(raw==="")return null;const n=Number(raw);return Number.isFinite(n)&&n>=0&&n<=3600?n:null};
function report(){return {schema:"toolbox-connectivity-comparison-v1",source:"Observed and imported evidence; not a live test",roles:fields.map(f=>({role:f.role,outcome:outcomes.includes(f.outcome.value)?f.outcome.value:outcomes[0],observedSeconds:seconds(f),har:f.aggregate})),limitations:["Same target and capture conditions must be confirmed by the engineer.","Observed times are manually entered; HAR timing is reported by the capture.","Status and timing differences do not identify the cause. Missing markers are not proof of a direct connection."]}}
function render(){
 if(!alive)return;
 revision++;
 const data=report();summary.replaceChildren();
 for(const f of data.roles){const p=make("p",undefined,summary);const strong=make("strong",f.role+": ",p);make("span",f.outcome+"; "+(f.observedSeconds===null?"time not recorded":f.observedSeconds+" s")+"; "+(f.har?f.har.counts.total+" HAR entries, "+f.har.counts.timeouts+" explicit connection timeouts":"no HAR capture"),p)}
 output.value=JSON.stringify(data,null,2);message.textContent="";
}
button("Copy output",controls,async()=>{
 const current=++revision,text=output.value;if(!text)return;
 try{await navigator.clipboard.writeText(text);if(alive&&current===revision)message.textContent="Output copied. Review before sharing."}
 catch{if(alive&&current===revision){output.focus();output.select();message.textContent="Clipboard unavailable. Copy the selected text manually."}}
});
function reset(){revision++;for(const f of fields){f.token++;f.outcome.value=outcomes[0];f.time.value="";f.file.value="";f.aggregate=null;f.status.textContent="No capture imported."}render()}
button("Reset",controls,reset);render();
return {readOutput:()=>alive?output.value:"",destroy(){alive=false;revision++;for(const f of fields){f.token++;f.aggregate=null;f.file.value="";f.time.value="";f.outcome.value=outcomes[0]}output.value="";root.replaceChildren()}};
}};
