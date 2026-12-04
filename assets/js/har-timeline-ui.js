"use strict";
window.toolboxHarTimelineUI={mount(root){
 root.replaceChildren();const engine=window.toolboxCaptureEvidence,roles=["Affected / first capture","Working / second capture","Optional third capture"];let alive=true,revision=0,synthetic=false;
 const make=(tag,text,parent=root)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e};
 const button=(label,parent,fn)=>{const b=make("button",label,parent);b.type="button";b.addEventListener("click",fn);return b};
 make("p","Class A — local processing. Up to three HAR files, 5 MiB and 10,000 entries per file. Use authorised sanitised captures. No URLs or raw timestamps in output.");
 make("p","The waterfall shows the first 200 supported timed requests per capture in chronological order. Overlap is request concurrency, not TCP connection concurrency.");
 const action=make("div");action.className="actions";button("Load synthetic example",action,()=>example());
 const slots=roles.map((role,i)=>{
  const field=make("fieldset");field.className="connectivity-role";make("legend",role,field);
  const label=make("label","Local HAR file",field),file=make("input",undefined,label);file.type="file";file.accept=".har,.json,application/json";
  const status=make("p","No capture imported.",field);status.setAttribute("role","status");
  const slot={file,status,value:null,token:0};
  file.addEventListener("change",async()=>{const f=file.files?.[0];file.value="";if(!f)return;const token=++slot.token;slot.value=null;changed();status.textContent="Reading local evidence…";try{if(!Number.isFinite(f.size)||f.size>5*1024*1024)throw Error("Size limit");const raw=await f.text();if(!alive||token!==slot.token)return;slot.value=engine.timeline(raw);status.textContent="Capture imported: "+slot.value.aggregate.counts.total+" entries."}catch{if(!alive||token!==slot.token)return;status.textContent="Import failed. Check HAR format and limits."}changed()});
  button("Clear capture "+(i+1),field,()=>{slot.token++;slot.value=null;file.value="";status.textContent="No capture imported.";changed()});return slot;
 });
 const label=make("label","I confirm the capture conditions are comparable");const confirmed=make("input",undefined,label);confirmed.type="checkbox";confirmed.id="har-comparable";confirmed.addEventListener("change",render);
 const note=make("p","");note.setAttribute("role","status");
 const display=make("div");display.className="har-waterfalls";
 const outputLabel=make("label","Minimised aggregate comparison (review before sharing)"),output=make("textarea",undefined,outputLabel);output.readOnly=true;output.id="har-timeline-report";output.rows=12;
 const controls=make("div");controls.className="actions";const status=make("p","");status.setAttribute("role","status");
 function changed(){confirmed.checked=false;render()}
 function render(){
  if(!alive)return;revision++;display.replaceChildren();status.textContent="";
  note.textContent=(synthetic?"Contains synthetic demonstration data. Reset before real work. ":"")+(confirmed.checked?"Comparable conditions confirmed by engineer.":"Calculated differences withheld until comparability confirmed.");
  const captures=slots.map(s=>s.value);
  for(const [i,c] of captures.entries()){if(!c)continue;const section=make("section",undefined,display);make("h3",roles[i],section);make("p","Timed requests: "+c.timedRequests+"; peak request overlap: "+(c.peakOverlappingRequests??"unavailable")+"; median duration: "+(c.requestDurationMs.median??"unavailable")+" ms; omitted timeline rows: "+c.omittedTimelineRows,section);
   make("p","Each row uses a relative start offset and total duration. Phase details are numeric; TLS is included in connect.",section);
   for(const r of c.timeline){const row=make("div",undefined,section);row.className="har-waterfall-row";make("span","Request "+r.request+" · "+(r.status??"No HTTP status")+(r.error?" · "+r.error:"")+" · start "+r.offsetMs+" ms · duration "+r.total+" ms",row);
    const track=make("div",undefined,row);track.className="har-waterfall-track";const bar=make("div",undefined,track);bar.className="har-waterfall-bar";const scale=Math.max(1,c.observedRequestSpanMs??1);bar.style.marginLeft=Math.min(100,r.offsetMs/scale*100)+"%";bar.style.width=Math.min(100,r.total/scale*100)+"%";track.setAttribute("aria-hidden","true");
    if(r.phases){const details=make("details",undefined,row);make("summary","Reported timing phases",details);make("p",Object.entries(r.phases).map(([k,v])=>k+": "+(v===null?"unavailable":v+" ms")).join(" · "),details);}
   }
  }
  const report={...engine.multi(captures,confirmed.checked),containsSyntheticExample:synthetic,details:captures.map(c=>c?{counts:c.aggregate.counts,timings:c.aggregate.timings,errorCategories:c.errorCategories,missingStart:c.missingStart,missingDuration:c.missingDuration,invalidPhaseTotals:c.invalidPhaseTotals}:null)};
  output.value=JSON.stringify(report,null,2);
 }
 function reset(){synthetic=false;confirmed.checked=false;for(const s of slots){s.token++;s.file.value="";s.value=null;s.status.textContent="No capture imported."}render()}
 function example(){reset();synthetic=true;const build=(durations,fail)=>JSON.stringify({log:{entries:durations.map((v,i)=>({startedDateTime:new Date(Date.UTC(2026,0,1)+i*40).toISOString(),time:v,request:{url:"https://example.test/resource-"+i},response:{status:fail&&i===0?0:200},_error:fail&&i===0?"net::ERR_CONNECTION_TIMED_OUT":undefined,timings:{send:1,wait:v-2,receive:1}}))}});for(const [i,v] of [[0,[1200,200,480]],[1,[160,100,200]],[2,[180,150,190]]]){slots[i].value=engine.timeline(build(v,i===0));slots[i].status.textContent="Synthetic capture — "+v.length+" entries."}render()}
 button("Copy output",controls,async()=>{const n=++revision;try{await navigator.clipboard.writeText(output.value);if(alive&&n===revision)status.textContent="Output copied. Review before sharing."}catch{if(alive&&n===revision){output.focus();output.select();status.textContent="Clipboard unavailable. Copy selected text manually."}}});
 button("Reset",controls,reset);render();return {readOutput:()=>alive?output.value:"",destroy(){alive=false;revision++;for(const s of slots){s.token++;s.value=null;s.file.value=""}output.value="";root.replaceChildren()}};
}};
