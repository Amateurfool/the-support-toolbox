"use strict";
window.toolboxNetworkInvestigationUI={mount(root){
 root.replaceChildren();const e=window.toolboxNetworkInvestigation;let alive=true,rev=0,items=[],claims=[];
 const make=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const button=(label,parent,fn)=>{const b=make("button",label,parent);b.type="button";b.addEventListener("click",fn);return b};
 function field(label,id,parent,multi=false){const l=make("label",label,parent),n=make(multi?"textarea":"input",undefined,l);n.id=id;n.setAttribute("autocomplete","off");n.setAttribute("spellcheck","false");return n}
 function choose(label,id,options,parent){const l=make("label",label,parent),s=make("select",undefined,l);s.id=id;for(const v of options){const o=make("option",v,s);o.value=v}s.value=options[0];return s}
 make("p","Class A — local investigation session. No automatic tests or conclusions. Source and synthetic markers are supplied claims, not authenticated provenance. Leaving clears the session. Export a reviewed minimised snapshot before navigating and restore manually if needed.");
 const context=make("fieldset");context.className="connectivity-context";make("legend","Private context — never in reports",context);
 const target=field("Target / case reference","investigation-target",context);target.maxLength=500;
 const notes=field("Private observations and working notes","investigation-notes",context,true);notes.maxLength=5000;
 const entry=make("fieldset");entry.className="connectivity-context";make("legend","Add reviewed evidence",entry);
 const input=field("Paste supported report JSON or snapshot (ten report types)","investigation-input",entry,true);input.maxLength=e.MAX;input.setAttribute("autocapitalize","off");
 const fl=make("label","Load local JSON (maximum 200 KiB)",entry),file=make("input",undefined,fl);file.type="file";file.accept=".json,.txt,application/json,text/plain";
 const status=make("p","");status.setAttribute("role","status");const actions=make("div",undefined,entry);actions.className="actions";
 const topic=choose("Manual evidence topic","investigation-topic",e.topics,entry),classification=choose("Evidence classification (engineer assigned)","investigation-classification",e.classifications,entry);classification.value="Observed";
 const elapsed=field("Optional relative observation time (seconds)","investigation-elapsed",entry);elapsed.type="number";elapsed.min="0";elapsed.max="604800";elapsed.step="0.001";
 make("p","Manual evidence adds only topic, classification and relative time; keep descriptive details in private notes.",entry);
 const timeline=make("div");timeline.id="investigation-timeline";
 const hypothesis=make("fieldset");hypothesis.className="connectivity-context";make("legend","Hypothesis tracker — engineer assigned",hypothesis);
 const ht=choose("Hypothesis","investigation-hypothesis",e.hypotheses,hypothesis),hs=choose("Assessment status","investigation-hypothesis-state",e.states,hypothesis);
 const refs=field("Evidence numbers, comma separated (optional)","investigation-refs",hypothesis);refs.maxLength=150;
 const tracker=make("div",undefined,hypothesis);
 const review=make("label","I have reviewed both the full snapshot and compact handover for accuracy, authorisation and confidentiality");
 const reviewed=make("input",undefined,review);reviewed.type="checkbox";reviewed.id="investigation-reviewed";
 const output=field("Full minimised restorable snapshot","investigation-output",root,true);output.readOnly=true;output.rows=16;
 const summary=field("Compact handover — exact onward transfer text","investigation-handover",root,true);summary.readOnly=true;summary.rows=10;
 const controls=make("div");controls.className="actions";
 function invalidate(){reviewed.checked=false;rev++;render()}
 function render(){if(!alive)return;timeline.replaceChildren();tracker.replaceChildren();make("h3","Evidence collection timeline ("+items.length+"/"+e.MAX_ITEMS+")",timeline);items.forEach((r,i)=>make("p","#"+(i+1)+" · "+r.topic+" · "+r.classification+" · "+r.source+(r.synthetic===true?" · SYNTHETIC":r.synthetic===null?" · synthetic origin unknown":" · not marked synthetic; unverified")+(r.metrics.elapsedSeconds!==undefined&&r.metrics.elapsedSeconds!==null?" · +"+r.metrics.elapsedSeconds+" s":""),timeline));for(const c of claims)make("p",c.topic+" — "+c.state+"; evidence "+(c.evidenceNumbers.join(", ")||"not linked"),tracker);output.value=items.length||claims.length?JSON.stringify(e.snapshot(items,claims),null,2):"";summary.value=output.value?e.handover(items,claims):"";status.textContent=""}
 function run(fn){try{fn();invalidate();status.textContent="Investigation updated. Review before sharing."}catch(err){status.textContent=err.message}}
 function add(item){if(items.length>=e.MAX_ITEMS)throw Error("Investigation contains 30 evidence items.");items.push(item)}
 input.addEventListener("input",()=>{rev++;reviewed.checked=false;status.textContent=""});
 for(const n of [target,notes])n.addEventListener("input",invalidate);
 button("Add imported evidence",actions,()=>run(()=>{add(e.importEvidence(input.value));input.value=""}));
 button("Restore snapshot",actions,()=>run(()=>{const r=e.restore(input.value);if((items.length||claims.length||target.value||notes.value)&&!window.confirm("Replace investigation and clear private context?"))throw Error("Restore cancelled.");items=r.items;claims=r.claims;input.value="";target.value=notes.value=""}));
 file.addEventListener("change",async()=>{const f=file.files?.[0];file.value="";if(!f)return;const n=++rev;reviewed.checked=false;try{if(!Number.isFinite(f.size)||f.size>200*1024)throw Error("File exceeds 200 KiB.");const raw=await f.text();if(!alive||n!==rev)return;if(raw.length>e.MAX)throw Error("Text exceeds limit.");input.value=raw;status.textContent="File loaded for manual review and addition or restore."}catch(err){if(alive&&n===rev)status.textContent=err.message}});
 button("Add manual observation",entry,()=>run(()=>{add(e.manual(topic.value,classification.value,elapsed.value));elapsed.value=""}));
 button("Update hypothesis",hypothesis,()=>run(()=>{const text=refs.value.trim();if(text&&!/^\d+(?:\s*,\s*\d+)*$/.test(text))throw Error("Enter comma-separated evidence numbers.");const numbers=text?[...new Set(text.split(",").map(Number))]:[];if(numbers.some(n=>!Number.isInteger(n)||n<1||n>items.length))throw Error("Evidence reference outside timeline.");claims=claims.filter(x=>x.topic!==ht.value);claims.push({topic:ht.value,state:hs.value,evidenceNumbers:numbers});refs.value=""}));
 function ready(){if(!output.value||!reviewed.checked){status.textContent="Generate evidence and confirm review of both outputs before sharing.";return false}return true}
 reviewed.addEventListener("change",()=>{rev++;status.textContent=""});
 button("Copy output",controls,async()=>{if(!ready())return;const n=++rev;try{await navigator.clipboard.writeText(output.value);if(alive&&n===rev)status.textContent="Reviewed report copied."}catch{if(alive&&n===rev){output.focus();output.select();status.textContent="Clipboard unavailable. Copy selected text manually."}}});
 button("Copy compact handover",controls,async()=>{if(!ready())return;const n=++rev;try{await navigator.clipboard.writeText(summary.value);if(alive&&n===rev)status.textContent="Reviewed compact handover copied."}catch{if(alive&&n===rev){summary.focus();summary.select();status.textContent="Clipboard unavailable. Copy selected text manually."}}});
 button("Export snapshot",controls,()=>{if(!ready())return;const url=URL.createObjectURL(new Blob([output.value],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="network-investigation.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 function reset(){items=[];claims=[];for(const n of [target,notes,input,elapsed,refs,file])n.value="";topic.value=e.topics[0];classification.value="Observed";ht.value=e.hypotheses[0];hs.value=e.states[0];invalidate()}
 button("Reset",controls,reset);render();
 return {readOutput:()=>alive&&reviewed.checked?summary.value:"",acceptInput(value){if(!alive)throw Error("Utility closed.");window.toolboxConnected.receive(input,value,()=>{rev++;reviewed.checked=false;status.textContent="Transferred evidence ready for manual review and addition."})},destroy(){alive=false;rev++;items=[];claims=[];for(const n of [target,notes,input,elapsed,refs,file,output,summary])n.value="";reviewed.checked=false;root.replaceChildren()}};
}};
