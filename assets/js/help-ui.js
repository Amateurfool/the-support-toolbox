"use strict";
window.toolboxHelp=(()=>{
 const registry=window.toolboxRegistry,data=window.toolboxHelpData,topics=window.toolboxHelpTopics,glossary=window.toolboxGlossary;
 const sections=["All documentation","Application features","Category guides","Utility guides","Workflow guides","Troubleshooting","Technical glossary"];
 const entries=[...topics,...registry.map(t=>({title:t.name,section:"Utility guides",category:t.category,description:t.description,keywords:t.keywords,guide:data[t.id],id:t.id})),...glossary.map(g=>({...g,section:"Technical glossary"}))];
 function search(query="",section="All documentation"){
  const words=String(query).trim().slice(0,200).toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter(e=>(section==="All documentation"||e.section===section)&&words.every(w=>[e.title,e.section,e.category,e.description,e.body,...(e.keywords||[]),...Object.values(e.guide||{})].join(" ").toLowerCase().includes(w)));
 }
 const make=(parent,tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e};
 const byId=id=>document.getElementById(id);
 function guide(parent,e){
  make(parent,"p",e.description);
  for(const [label,key] of [["How to use","steps"],["Synthetic example","example"],["Expected result","result"],["Limitations and precautions","limits"]]){
   make(parent,"h4",label);const node=make(parent,key==="example"||key==="result"?"pre":"p",e.guide[key]);if(key==="example"||key==="result")node.className="help-example";
  }
  const advisory=window.toolboxSecurityAdvisories.forTool(e.id);if(advisory){const p=make(parent,"p",advisory);p.className="help-warning"}
 }
 function context(id){
  const panel=byId("utility-help");panel.replaceChildren();panel.open=false;const e=entries.find(x=>x.id===id);panel.hidden=!e;if(!e)return;
  make(panel,"summary","Help & instructions");guide(panel,e);
  const related=window.toolboxConnected.destinations(id).map(x=>registry.find(t=>t.id===x)?.name).filter(Boolean);if(related.length)make(panel,"p","Connected destinations: "+related.join(", ")+". See Connected Workbench help for transfer precautions.");
  const btn=make(panel,"button","Find this guide in Help Centre");btn.type="button";btn.addEventListener("click",()=>open(e.title,"Utility guides"));
 }
 const dialog=byId("help-dialog"),query=byId("help-query"),filter=byId("help-filter"),results=byId("help-results"),count=byId("help-count"),more=byId("help-more");
 let limit=24;
 function render(append=false){
  const found=search(query.value,filter.value);const start=append?results.children.length:0;if(!append)results.replaceChildren();count.textContent=found.length?("Showing "+Math.min(limit,found.length)+" of "+found.length+" help entries."):"No matching help entries. Try fewer words or a different section.";
  for(const e of found.slice(start,limit)){const d=make(results,"details");d.className="help-entry";make(d,"summary",e.title+" — "+(e.category||e.section));if(e.guide)guide(d,e);else make(d,"p",e.body)}
  more.hidden=found.length<=limit;
 }
 function open(q="",section="All documentation"){query.value=q;filter.value=section;limit=24;render();if(!dialog.open)dialog.showModal();query.focus()}
 function init(){
  for(const name of sections){const o=make(filter,"option",name);o.value=name}
  filter.value=sections[0];const refresh=()=>{limit=24;render()};
  query.addEventListener("input",refresh);filter.addEventListener("change",refresh);
  byId("help-clear").addEventListener("click",()=>{query.value="";filter.value=sections[0];refresh();query.focus()});
  more.addEventListener("click",()=>{limit+=24;render(true);if(more.hidden)query.focus()});
  byId("help-open").addEventListener("click",()=>open());
  dialog.addEventListener("close",()=>{if(dialog.open)return;query.value="";results.replaceChildren();count.textContent="";more.hidden=true});
  dialog.addEventListener("keydown",e=>{if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==="k"){e.preventDefault();e.stopPropagation();query.focus()}});
 }
 init();
 return Object.freeze({search,context,open});
})();
