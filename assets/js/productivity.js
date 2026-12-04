"use strict";
window.toolboxProductivity=(()=>{
 const byId=id=>document.getElementById(id),root=document.documentElement;
 const palette=byId("quick-dialog"),query=byId("quick-query"),results=byId("quick-results"),count=byId("quick-count"),focus=byId("focus-mode"),layout=byId("layout-mode"),guard=byId("discard-protection");
 const registry=window.toolboxRegistry;
 let activeRoot=null,dirtyCheck=null,touched=false,enabled=false,wide=false,focused=false,commands=[],matches=[],selected=0,actions=null;
 const make=(parent,tag,txt)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;parent.append(el);return el};
 function findCommands(text,list=commands){const words=String(text).trim().slice(0,200).toLowerCase().split(/\s+/).filter(Boolean);return list.filter(c=>words.every(w=>(c.label+" "+c.group+" "+(c.keywords||[]).join(" ")).toLowerCase().includes(w)))}
 function hasWork(){if(!activeRoot)return false;return !!dirtyCheck?.()||touched||Array.from(activeRoot.querySelectorAll("textarea,input")).some(e=>e.type==="file"?!!e.files?.length:!!e.readOnly&&!!e.value)}
 function allow(message="Leave this utility and discard its current input and output?"){return (!enabled&&!dirtyCheck)||!hasWork()||window.confirm(message)}
 function clear(){if(activeRoot)activeRoot.dataset.layoutEligible="false";activeRoot=null;dirtyCheck=null;touched=false;layout.hidden=true}
 function activate(node,id,check=null){activeRoot=node;dirtyCheck=check;touched=false;const eligible=!!node.querySelector(".workbench-panels")&&!["sql-query-builder","sql-advanced-query-builder","uuid-and-guid-generator"].includes(id)&&node===byId("sql-root");node.dataset.layoutEligible=String(eligible);layout.hidden=!eligible;for(const button of node.querySelectorAll("button")){const label=button.textContent.trim();const shortcut=["Process","Generate","Calculate","Simulate query"].includes(label)?"Control+Enter Meta+Enter":["Copy output","Copy simulation report"].includes(label)?"Alt+Shift+C":label==="Reset"?"Alt+Shift+R":"";if(shortcut)button.setAttribute("aria-keyshortcuts",shortcut)}}
 function note(){if(activeRoot)touched=true}
 function bindRoot(node){
  node.addEventListener("input",()=>{if(activeRoot===node)note()},true);
  node.addEventListener("change",()=>{if(activeRoot===node)note()},true);
  node.addEventListener("click",e=>{
   if(activeRoot!==node)return;
   const button=e.target?.closest?.("button");if(!button||button.disabled)return;
   const label=button.textContent.trim();
   if(label==="Reset"||label.startsWith("Load ")||/^Remove (step|event|condition|join|column|assignment|parameter)(?: |$)/.test(label)){
    if(!allow(label==="Reset"?"Reset this utility and discard its current input and output?":"Replace or remove current workbench data?")){e.preventDefault();e.stopImmediatePropagation();return}
    if(label==="Reset")touched=false;else touched=true;
   }else if(["Process","Generate","Calculate","Simulate query"].includes(label)||/^Add (step|event|condition|join|column|assignment|parameter|tab)$/.test(label))touched=true;
  },true);
 }
 function setLayout(value){wide=!!value;root.dataset.workbenchLayout=wide?"wide":"stacked";layout.setAttribute("aria-pressed",String(wide));layout.textContent=wide?"Stacked layout":"Side-by-side layout"}
 function setFocus(value){focused=!!value;root.dataset.focusMode=focused?"on":"off";focus.setAttribute("aria-pressed",String(focused));focus.textContent=focused?"Show navigation":"Focus mode"}
 function select(index){selected=Math.max(0,Math.min(index,matches.length-1));for(const [i,b] of Array.from(results.querySelectorAll("button")).entries()){b.setAttribute("aria-current",i===selected?"true":"false");if(i===selected)b.scrollIntoView?.({block:"nearest"})}if(matches.length)count.textContent=matches.length+" matching commands. Selected: "+matches[selected].label+" — "+matches[selected].group;}
 function refresh(){const found=findCommands(query.value);matches=found;results.replaceChildren();count.textContent=found.length?found.length+" matching commands":"No matching commands.";for(const [i,c] of found.entries()){const b=make(results,"button");b.type="button";make(b,"span",c.label);make(b,"small",c.group);b.addEventListener("click",()=>execute(i));}select(0)}
 function execute(i){const c=matches[i];if(!c)return; if(c.discards&&!c.sameSession?.()&&!allow())return;palette.close();query.value="";results.replaceChildren();matches=[];count.textContent="";c.run()}
 function modalOpen(){return palette.open||byId("settings-dialog").open||byId("help-dialog").open}
 function open(){if(modalOpen())return;query.value="";palette.showModal();refresh();query.focus()}
 function action(labels){if(!activeRoot)return false;const button=Array.from(activeRoot.querySelectorAll("button")).find(b=>!b.disabled&&labels.includes(b.textContent.trim()));if(!button)return false;button.click();return true}
 function key(e){
  if(e.defaultPrevented||e.isComposing||e.repeat||typeof e.key!=="string")return false;
  const k=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey;
  if(modalOpen())return false;
  if(ctrl&&e.shiftKey&&!e.altKey&&k==="k"){e.preventDefault();open();return true}
  let labels=null;
  if(ctrl&&!e.shiftKey&&!e.altKey&&k==="enter")labels=["Process","Generate","Calculate","Simulate query"];
  else if(e.altKey&&e.shiftKey&&!ctrl&&k==="c")labels=["Copy output","Copy simulation report"];
  else if(e.altKey&&e.shiftKey&&!ctrl&&k==="r")labels=["Reset"];
  if(labels&&activeRoot&&action(labels)){e.preventDefault();return true}return false;
 }
 function init(api){
  actions=api;commands=[...registry.filter(t=>t.status==="Available").map(t=>({label:t.name,group:t.category,keywords:t.keywords,discards:true,sameSession:()=>actions.sameSession?.(t),run:()=>actions.openTool(t)})),...api.categories.map(name=>({label:name,group:"Navigation",discards:true,run:()=>actions.navigate(name)})),{label:"Help Centre",group:"Application",run:()=>window.toolboxHelp.open()},{label:"Settings",group:"Application",run:()=>actions.settings()},{label:"Keyboard shortcuts",group:"Application",run:()=>window.toolboxHelp.open("Keyboard shortcuts","Application features")},{label:"Toggle focus mode",group:"Application",run:()=>{setFocus(!focused);focus.focus()}},{label:"Switch theme",group:"Application",run:()=>actions.theme()}];
  bindRoot(byId("sql-root"));bindRoot(byId("demo-root"));
  byId("quick-open").addEventListener("click",open);query.addEventListener("input",refresh);palette.addEventListener("close",()=>{if(palette.open)return;query.value="";results.replaceChildren();matches=[];count.textContent=""});
  palette.addEventListener("keydown",e=>{const k=e.key;if(!["ArrowDown","ArrowUp","Enter"].includes(k)||e.isComposing)return;if(k==="Enter"&&e.target!==query)return;e.preventDefault();if(k==="Enter")execute(selected);else{select(selected+(k==="ArrowDown"?1:-1));query.focus()}});
  focus.addEventListener("click",()=>setFocus(!focused));layout.addEventListener("click",()=>setLayout(!wide));guard.addEventListener("change",()=>{enabled=!!guard.checked});
  setFocus(false);setLayout(false);guard.checked=false;clear();
 }
 return Object.freeze({init,activate,clear,note,allow,key,findCommands,hasWork,modalOpen});
})();
