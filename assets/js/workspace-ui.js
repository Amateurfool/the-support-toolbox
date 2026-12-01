"use strict";
window.toolboxWorkspaceUI=(()=>{
 const make=(parent,tag,text="")=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const button=(parent,text,fn)=>{const e=make(parent,"button",text);e.type="button";e.addEventListener("click",fn);return e};
 const option=(parent,value,text)=>{const e=make(parent,"option",text);e.value=value;return e};
 const message=saved=>saved?"Workspace updated.":"Updated for this session; browser storage unavailable.";
 function collections(root,{prefs,registry,selected,onSelect,refresh,notice}){
  root.replaceChildren();const groups=prefs.get().collections;
  make(root,"p","Create collections of utility shortcuts. Use non-sensitive names only; names and utility IDs are stored locally.");
  const chooser=make(make(root,"label","Collection"),"select");chooser.id="collection-chooser";option(chooser,"","Choose a collection");for(const g of groups)option(chooser,g.id,g.name);chooser.value=selected||"";chooser.addEventListener("change",()=>{onSelect(chooser.value);document.getElementById("collection-chooser")?.focus()});
  const name=make(make(root,"label","Collection name (1–40 characters)"),"input");name.id="collection-name";name.maxLength=40;name.autocomplete="off";name.spellcheck=false;
  const actions=make(root,"div");actions.className="actions";
  const act=fn=>{try{const saved=fn();refresh();document.getElementById("collection-chooser")?.focus();notice(message(saved))}catch(e){notice(e.message)}};
  button(actions,"Create collection",()=>act(()=>{const saved=prefs.createCollection(name.value);onSelect(prefs.get().collections.at(-1).id);return saved}));
  const g=groups.find(x=>x.id===selected);if(!g)return;
  name.value=g.name;
  button(actions,"Rename collection",()=>act(()=>prefs.renameCollection(g.id,name.value)));
  button(actions,"Delete collection",()=>{if(window.confirm("Delete this collection of shortcuts? Utilities and favourites will not be deleted."))act(()=>{const saved=prefs.deleteCollection(g.id);onSelect("");return saved})});
  const tool=make(make(root,"label","Add utility to collection"),"select");option(tool,"","Choose a utility");for(const t of registry.filter(t=>!g.tools.includes(t.id)))option(tool,t.id,t.name);
  button(root,"Add utility",()=>act(()=>{if(!tool.value)throw Error("Choose a utility.");return prefs.toggleMember(g.id,tool.value)}));
 }
 function tile(root,{tool,state,category,selected,prefs,refresh,notice,focus}){
  const row=make(root,"div");row.className="workspace-tile-actions";
  const act=(fn,id)=>{try{const saved=fn();refresh();focus(id);notice(message(saved))}catch(e){notice(e.message)}};
  const pin=button(row,state.pins.includes(tool.id)?"Unpin":"Pin",()=>act(()=>prefs.togglePin(tool.id),"pin-"+tool.id));pin.id="pin-"+tool.id;pin.setAttribute("aria-pressed",String(state.pins.includes(tool.id)));pin.setAttribute("aria-label",(state.pins.includes(tool.id)?"Unpin ":"Pin ")+tool.name);
  const g=state.collections.find(x=>x.id===selected);
  const list=category==="Favourites"?state.favourites:category==="Pinned tools"?state.pins:category==="My collections"?g?.tools:null;
  if(!list)return;
  if(category==="My collections"&&g)button(row,"Remove from collection",()=>act(()=>prefs.toggleMember(g.id,tool.id),"open-"+tool.id)).setAttribute("aria-label","Remove "+tool.name+" from collection");
  const index=list.indexOf(tool.id);
  for(const [delta,label] of [[-1,"Move up"],[1,"Move down"]]){const id="move-"+delta+"-"+tool.id;const b=button(row,label,()=>act(()=>category==="My collections"?prefs.moveMember(g.id,tool.id,delta):prefs.move(category==="Favourites"?"favourites":"pins",tool.id,delta),id));b.id=id;b.disabled=index+delta<0||index+delta>=list.length;b.setAttribute("aria-label",label+" "+tool.name)}
 }
 return Object.freeze({collections,tile});
})();
