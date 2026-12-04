"use strict";
(function(root){
 const modes=Object.freeze({
  "query":"Advanced Query Builder","join":"JOIN Builder","where":"WHERE Builder","date":"Date Expression Builder",
  "format":"Advanced SQL Formatter","explain":"Query Explainer","safety":"Advanced Safety Checker","compare":"SQL Comparison","preview":"Modification Preview"
 });
 const dialects=[["sqlserver","SQL Server / T-SQL"],["mysql","MySQL"],["postgres","PostgreSQL"],["sqlite","SQLite"]];
 const builderModes=new Set(["query","join","where","date"]);
 const types=["text","integer","decimal","boolean","date","datetime","guid","binary"];
 const operators=["=","<>","<",">","<=",">=","LIKE","NOT LIKE","IN","NOT IN","BETWEEN","NOT BETWEEN","IS NULL","IS NOT NULL"];
 function mount(host,mode,options={}){
  if(!Object.hasOwn(modes,mode))throw Error("Unknown SQL workbench mode");
  const B=root.toolboxSQLBuilder,R=root.toolboxSQLReview;
  host.replaceChildren();let alive=true,revision=0,outputText="",parameterText="";
  const make=(parent,tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e};
  const field=(parent,label,kind="input",choices=[],value="")=>{
   const l=make(parent,"label"),caption=make(l,"span",label),e=make(l,kind);
   // Name the control from the caption only, not the nested option labels.
   e.setAttribute("aria-label",label);
   if(kind==="select"){for(const v of choices){const o=make(e,"option",Array.isArray(v)?v[1]:v);o.value=Array.isArray(v)?v[0]:v;}}
   else{e.autocomplete="off";e.spellcheck=false;e.setAttribute("autocapitalize","off");if(kind==="input")e.maxLength=384;else e.maxLength=500000;}
   if(value!=="")e.value=value;
   return e;
  };
  const button=(parent,label,action)=>{const e=make(parent,"button",label);e.type="button";e.addEventListener("click",action);return e};
  make(host,"p","Local, review-only SQL processing. No live connections or execution. Use synthetic or authorised non-sensitive data.");
  const controls=make(host,"div");controls.className="sql-controls";
  const dialect=field(controls,"Database dialect","select",dialects);
  const form=make(host,"div");form.className="sql-advanced-form";
  const panel=make(host,"div");panel.className="workbench-panels";
  const inputPanel=make(panel,"div"),outputPanel=make(panel,"div");
  const output=field(outputPanel,"Output","textarea");output.readOnly=true;
  const params=field(outputPanel,"Parameter definitions (bind separately)","textarea");params.readOnly=true;params.closest("label").hidden=true;
  const status=make(host,"p");status.setAttribute("role","status");
  const actions=make(host,"div");actions.className="actions";
  let raw=null,read=()=>{},restore=()=>{},configMode=null,fields=[];
  const invalidate=()=>{revision++;outputText=parameterText="";output.value=params.value="";params.closest("label").hidden=true;status.textContent=""};
  host.addEventListener("input",invalidate);host.addEventListener("change",invalidate);
  const group=(parent,legend)=>{const f=make(parent,"fieldset");make(f,"legend",legend);const g=make(f,"div");g.className="sql-controls";return g};
  const integer=(v,label,min,max)=>{if(!/^-?\d+$/.test(v))throw Error(label+" requires an integer");const n=Number(v);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+" outside supported range");return n};
  const split=v=>v.split(",").map(x=>x.trim()).filter(Boolean);
  function tableFields(parent,label){
   const g=group(parent,label),name=field(g,"Table or schema.table"),alias=field(g,"Alias (optional)");
   return ()=>({name:name.value.trim(),...(alias.value.trim()?{alias:alias.value.trim()}:{})});
  }
  function conditionRows(parent,required,allowAggregate=false){
   const box=make(parent,"fieldset");make(box,"legend","Conditions");
   const logic=field(box,"Combine conditions","select",["AND","OR"]),list=make(box,"div"),rows=[];
   function add(){
    if(rows.length>=20){status.textContent="Condition row limit reached.";return}
    const line=make(list,"fieldset");make(line,"legend","Condition");const g=make(line,"div");g.className="sql-controls";
    const column=field(g,"Column"),operator=field(g,"Operator","select",operators),type=field(g,"Parameter type","select",types),count=field(g,"IN parameter count (if applicable)","input",[],"1");
    const aggregate=allowAggregate?field(g,"Aggregate (optional)","select",["","COUNT","SUM","AVG","MIN","MAX"]):null;
    const row={line,column,operator,type,count,aggregate};rows.push(row);
    button(line,"Remove condition",()=>{rows.splice(rows.indexOf(row),1);line.remove();invalidate();addButton.focus()});invalidate();column.focus();
   }
   const addButton=button(box,"Add condition",add);
   return {get(){
    if(!rows.length){if(required)throw Error("Add a condition first");return undefined}
    const items=rows.map(r=>({kind:"predicate",column:r.column.value.trim(),operator:r.operator.value,type:r.type.value,...(r.aggregate?.value?{aggregate:r.aggregate.value}:{}),...(["IN","NOT IN"].includes(r.operator.value)?{count:integer(r.count.value,"IN count",1,50)}:{})}));
    return items.length===1?items[0]:{kind:"group",operator:logic.value,items};
   },clear(){rows.splice(0).forEach(r=>r.line.remove());logic.selectedIndex=0}};
  }
  function joinRows(parent,required){
   const box=make(parent,"fieldset");make(box,"legend","Table relationships");const list=make(box,"div"),rows=[];
   function add(){
    if(rows.length>=12){status.textContent="Join row limit reached.";return}
    const line=make(list,"fieldset");make(line,"legend","Join");const g=make(line,"div");g.className="sql-controls";
    const type=field(g,"Join type","select",["INNER","LEFT","RIGHT","FULL","CROSS"]),name=field(g,"Joined table"),alias=field(g,"Joined alias (optional)"),left=field(g,"Left column"),right=field(g,"Right column");
    const row={line,type,name,alias,left,right};rows.push(row);
    button(line,"Remove join",()=>{rows.splice(rows.indexOf(row),1);line.remove();invalidate();addButton.focus()});invalidate();name.focus();
   }
   const addButton=button(box,"Add join",add);
   return {get(){
    if(required&&!rows.length)throw Error("Add a join first");
    return rows.map(r=>({type:r.type.value,table:{name:r.name.value.trim(),...(r.alias.value.trim()?{alias:r.alias.value.trim()}:{})},...(r.type.value==="CROSS"?{}:{on:[{left:r.left.value.trim(),right:r.right.value.trim()}]})}));
   },clear(){rows.splice(0).forEach(r=>r.line.remove())}};
  }
  if(builderModes.has(mode)){
   inputPanel.hidden=true;
   if(mode==="query"){
    configMode=field(controls,"Construction mode","select",[["visual","Visual fields"],["structured","Advanced structured JSON"]]);
    const visual=make(form,"div"),advanced=make(form,"div");advanced.hidden=true;
    const base=tableFields(visual,"Source table"),g=group(visual,"Projection and ordering");
    const columns=field(g,"Columns (comma separated)","input",[],"*"),distinct=field(g,"Distinct rows","select",[["no","No"],["yes","Yes"]]),aggregate=field(g,"Additional aggregate","select",["","COUNT","SUM","AVG","MIN","MAX"]),aggregateColumn=field(g,"Aggregate column","input",[],"*"),aggregateAlias=field(g,"Aggregate alias (optional)"),groupBy=field(g,"GROUP BY columns (comma separated)"),order=field(g,"Sort column"),direction=field(g,"Sort direction","select",["ASC","DESC"]),limit=field(g,"Row limit (optional)"),offset=field(g,"Offset (optional)");
    const j=joinRows(visual,false),w=conditionRows(visual,false),h=conditionRows(visual,false,true);
    const json=field(advanced,"Structured query JSON","textarea");
    make(advanced,"p","Advanced mode accepts the documented structured configuration for nested conditions, CTEs, UNION and subqueries. Raw SQL is not accepted here.");
    configMode.addEventListener("change",()=>{visual.hidden=configMode.value!=="visual";advanced.hidden=!visual.hidden});
    read=()=>{
     if(configMode.value==="structured"){if(json.value.length>100000)throw Error("Configuration limit");const c=JSON.parse(json.value);if(!c||typeof c!=="object"||Array.isArray(c))throw Error("Expected a configuration object");return B.select({...c,dialect:dialect.value});}
     const c={dialect:dialect.value,from:base(),columns:split(columns.value),distinct:distinct.value==="yes",joins:j.get(),groupBy:split(groupBy.value)};
     if(aggregate.value)c.columns.push({aggregate:aggregate.value,column:aggregateColumn.value.trim(),...(aggregateAlias.value.trim()?{alias:aggregateAlias.value.trim()}:{})});
     const wc=w.get(),hc=h.get();if(wc)c.where=wc;if(hc)c.having=hc;
     if(order.value.trim())c.orderBy=[{column:order.value.trim(),direction:direction.value}];
     if(limit.value.trim())c.limit=integer(limit.value,"Row limit",1,100000);
     if(offset.value.trim())c.offset=integer(offset.value,"Offset",0,10000000);
     return B.select(c);
    };
    restore=()=>{j.clear();w.clear();h.clear();configMode.value="visual";visual.hidden=false;advanced.hidden=true;columns.value="*";aggregateColumn.value="*"};
   }else if(mode==="join"){
    const base=tableFields(form,"Source table"),j=joinRows(form,true);
    read=()=>B.joins({from:base(),joins:j.get()},dialect.value);restore=()=>j.clear();
   }else if(mode==="where"){
    const w=conditionRows(form,true);read=()=>B.where(w.get(),dialect.value);restore=()=>w.clear();
   }else{
    const g=group(form,"Relative date expression"),column=field(g,"Date column (blank = current timestamp)"),unit=field(g,"Unit","select",["day","year","month","hour","minute","second"]),amount=field(g,"Signed amount","input",[],"-7");
    read=()=>B.dateExpression({unit:unit.value,amount:integer(amount.value,"Amount",-10000,10000),...(column.value.trim()?{column:column.value.trim()}:{})},dialect.value);restore=()=>{amount.value="-7"};
   }
  }else{
   raw=field(inputPanel,"SQL input","textarea");
   const second=mode==="compare"?field(inputPanel,"Second SQL input","textarea"):null;
   const comparison=second?field(controls,"Comparison mode","select",[["exact","Exact lexical"],["horizontal-space","Horizontal whitespace"]]):null;
   if(mode==="preview"){dialect.value="sqlserver";dialect.disabled=true;}
   read=()=>{
    if(!raw.value.trim())throw Error("Enter SQL first");
    if(mode==="format")return R.format(raw.value,dialect.value);
    if(mode==="preview")return R.preview(raw.value,dialect.value);
    if(mode==="compare")return {report:R.compare(raw.value,second.value,dialect.value,comparison.value)};
    if(mode==="explain")return {report:R.explain(raw.value,dialect.value)};
    return {report:R.safety(raw.value,dialect.value)};
   };
  }
  button(actions,"Process",()=>{
   invalidate();try{
    const r=read();
    outputText=typeof r.sql==="string"?r.sql:JSON.stringify(r.report,null,2);
    parameterText=r.parameters?.length?JSON.stringify(r.parameters,null,2):"";
    if(outputText.length>1000000)throw Error("Output limit");
    output.value=outputText;params.value=parameterText;params.closest("label").hidden=!parameterText;
    status.textContent=r.notice||"Review results; lexical findings are not a safety assurance.";
   }catch{invalidate();status.textContent="Unable to process. Check required fields, supported syntax, dialect and limits."}
  });
  button(actions,"Copy output",async()=>{
   if(!outputText){status.textContent="Process input first.";return}
   const run=revision;
   try{await navigator.clipboard.writeText(outputText);if(alive&&run===revision)status.textContent="Output copied; bind parameters separately."}
   catch{if(alive&&run===revision){output.focus();output.select();status.textContent="Clipboard unavailable; copy selected text manually."}}
  });
  button(actions,"Export output",()=>{
   if(!outputText){status.textContent="Process input first.";return}
   const url=URL.createObjectURL(new Blob([outputText],{type:"text/plain;charset=utf-8"}));
   const a=document.createElement("a");a.href=url;a.download="sql-workbench-output.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  button(actions,"Reset",()=>{
   for(const e of host.querySelectorAll("input,textarea,select")){if(e.tagName==="SELECT")e.selectedIndex=0;else e.value=""}
   restore();invalidate();dialect.focus();
  });
  function destroy(){if(!alive)return;alive=false;invalidate();host.removeEventListener("input",invalidate);host.removeEventListener("change",invalidate);for(const e of host.querySelectorAll("input,textarea"))e.value="";host.replaceChildren();}
  return Object.freeze({readOutput:()=>alive?outputText:"",readParameters:()=>alive?parameterText:"",acceptInput(value){if(!alive||!raw||typeof value!=="string"||!value.trim()||value.length>500000||raw.value)throw Error("Destination input unavailable");raw.value=value;invalidate();raw.focus()},destroy});
 }
 root.toolboxSQLAdvancedUI=Object.freeze({mount,modes});
})(window);
