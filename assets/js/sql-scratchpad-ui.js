"use strict";
(function(root){
 function mount(host){
  host.replaceChildren();const model=root.toolboxSQLWorkspace.scratchpad();let alive=true,revision=0;
  const make=(parent,tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e};
  const field=(parent,label,kind="input")=>{const l=make(parent,"label",label),e=make(l,kind);e.setAttribute("aria-label",label);e.autocomplete="off";e.spellcheck=false;return e};
  const button=(parent,label,fn)=>{const b=make(parent,"button",label);b.type="button";b.addEventListener("click",fn);return b};
  make(host,"p","Session-only SQL notes. No SQL is executed or saved automatically. Export explicitly if you need a copy. Exported work may contain sensitive data.");
  const nav=make(host,"div");nav.className="actions";const actions=make(host,"div");actions.className="actions";
  const fields=make(host,"div");fields.className="sql-controls";
  const title=field(fields,"Tab title");title.maxLength=80;
  const dialect=field(fields,"Tab dialect","select");for(const [id,label] of [["sqlserver","SQL Server"],["mysql","MySQL"],["postgres","PostgreSQL"],["sqlite","SQLite"]]){const o=make(dialect,"option",label);o.value=id}
  const panels=make(host,"div");panels.className="workbench-panels";
  const sql=field(panels,"Scratchpad SQL","textarea");sql.maxLength=100000;
  const notes=field(panels,"Scratchpad notes","textarea");notes.maxLength=10000;
  const status=make(host,"p");status.setAttribute("role","status");
  function active(){return model.get().active}
  function save(){if(!alive)return false;try{model.update(active(),{title:title.value,dialect:dialect.value,sql:sql.value,notes:notes.value});revision++;status.textContent="";return true}catch{status.textContent="Tab title must be non-empty and fields must stay within limits.";return false}}
  function render(){
   const data=model.get(),t=data.tabs.find(x=>x.id===data.active);nav.replaceChildren();
   for(const item of data.tabs){const b=button(nav,item.title,()=>{if(save()){model.select(item.id);render();sql.focus()}});b.setAttribute("aria-pressed",String(item.id===data.active));}
   title.value=t.title;dialect.value=t.dialect;sql.value=t.sql;notes.value=t.notes;
  }
  for(const e of [title,dialect,sql,notes])e.addEventListener("input",()=>{revision++;status.textContent=""});
  title.addEventListener("change",()=>{if(save())render()});
  button(actions,"Add tab",()=>{if(!save())return;try{model.add({title:"Query "+(model.get().tabs.length+1),dialect:"sqlserver",sql:"",notes:""});render();sql.focus()}catch{status.textContent="Maximum ten tabs."}});
  button(actions,"Remove active tab",()=>{if(!root.confirm("Remove active scratchpad tab and its contents?"))return;model.remove(active());revision++;render();sql.focus()});
  button(actions,"Copy output",async()=>{if(!save()||!sql.value)return;const run=revision;try{await navigator.clipboard.writeText(sql.value);if(alive&&run===revision)status.textContent="SQL copied."}catch{if(alive&&run===revision){sql.focus();sql.select();status.textContent="Copy the selected SQL manually."}}});
  button(actions,"Export workspace",()=>{if(!save())return;const text=model.serialize();if(text.length>1500000){status.textContent="Export exceeds limit.";return}const url=URL.createObjectURL(new Blob([text],{type:"application/json;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="sql-scratchpad.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  const file=field(host,"Import workspace");file.type="file";file.accept=".json,application/json";
  file.addEventListener("change",async()=>{
   const f=file.files?.[0];file.value="";if(!f)return;if(f.size>1500000){status.textContent="Import exceeds limit.";return}
   if(!root.confirm("Replace all scratchpad tabs with the imported workspace?"))return;
   const run=++revision;
   try{const text=await f.text();if(!alive||run!==revision)return;model.restore(text);render();status.textContent="Workspace imported locally."}
   catch{if(alive&&run===revision)status.textContent="Invalid workspace; existing tabs retained."}
  });
  button(actions,"Reset",()=>{if(!root.confirm("Discard all scratchpad tabs?"))return;model.restore('{"version":1,"tabs":[{"title":"Query","dialect":"sqlserver","sql":"","notes":""}],"activeIndex":0}');revision++;render();sql.focus()});
  render();
  return Object.freeze({readOutput(){return alive?sql.value:""},acceptInput(value){if(!alive||typeof value!=="string"||!value.trim()||value.length>100000||sql.value)throw Error("Destination unavailable");root.toolboxConnected.receive(sql,value,()=>{});if(!save()){sql.value="";throw Error("Destination could not save the transferred text.")}},destroy(){if(!alive)return;alive=false;revision++;model.destroy();for(const e of host.querySelectorAll("input,textarea"))e.value="";host.replaceChildren()}});
 }
 root.toolboxSQLScratchpadUI=Object.freeze({mount});
})(window);
