"use strict";
(function(root){
 const modes=Object.freeze({
  "query":"Advanced Query Builder","join":"JOIN Builder","where":"WHERE Builder","date":"Date Expression Builder",
  "format":"Advanced SQL Formatter","explain":"Query Explainer","safety":"Advanced Safety Checker","compare":"SQL Comparison","preview":"Modification Preview",
  "insert":"SQL INSERT Generator","update":"SQL UPDATE Generator","in-list":"Parameterised IN List Generator","table":"Table Definition Builder","index":"Index Script Builder","procedure":"Stored Procedure Builder","transaction":"Transaction Builder","types":"SQL Data Type Reference","reference":"SQL Quick Reference and Snippets","convert":"SQL Dialect Converter","plan":"SQL Server Execution Plan Viewer","schema":"SQL Schema Comparison","test-data":"SQL Test Data Generator","scratchpad":"SQL Scratchpad","simulate":"SQL Query Simulator"
 });
 const dialects=[["sqlserver","SQL Server / T-SQL"],["mysql","MySQL"],["postgres","PostgreSQL"],["sqlite","SQLite"]];
 const builderModes=new Set(["query","join","where","date"]);
 const scriptModes=new Set(["insert","update","in-list","table","index","procedure","transaction","types","reference","convert"]);
 const types=["text","integer","decimal","boolean","date","datetime","guid","binary"];
 const operators=["=","<>","<",">","<=",">=","LIKE","NOT LIKE","IN","NOT IN","BETWEEN","NOT BETWEEN","IS NULL","IS NOT NULL"];
 function mount(host,mode,options={}){
  if(!Object.hasOwn(modes,mode))throw Error("Unknown SQL workbench mode");
  const B=root.toolboxSQLBuilder,R=root.toolboxSQLReview,S=root.toolboxSQLScripts,F=root.toolboxSQLReference,E=root.toolboxSQLEvidence,W=root.toolboxSQLWorkspace;
  if(mode==="scratchpad")return root.toolboxSQLScratchpadUI.mount(host);
  if(mode==="simulate")return root.toolboxSQLSimulatorUI.mount(host,options);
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
  const preview=field(outputPanel,"Review-only SELECT preview","textarea");preview.readOnly=true;preview.closest("label").hidden=true;
  const previewParams=field(outputPanel,"Preview parameter mapping","textarea");previewParams.readOnly=true;previewParams.closest("label").hidden=true;
  const reportPanel=make(host,"section");reportPanel.hidden=true;reportPanel.setAttribute("aria-label","Evidence summary");
  const status=make(host,"p");status.setAttribute("role","status");
  const actions=make(host,"div");actions.className="actions";
  let raw=null,read=()=>{},restore=()=>{},configMode=null,fields=[],readConfig=null,readGenerator=null,reviewBundle="",bundleCopy=null,bundleExport=null;
  const invalidate=()=>{revision++;outputText=parameterText="";output.value=params.value=preview.value=previewParams.value="";params.closest("label").hidden=preview.closest("label").hidden=previewParams.closest("label").hidden=true;status.textContent="";reviewBundle="";if(bundleCopy)bundleCopy.hidden=true;if(bundleExport)bundleExport.hidden=true;reportPanel.hidden=true;reportPanel.replaceChildren()};
  host.addEventListener("input",invalidate);const onChange=e=>{if(e.target.tagName==="SELECT")invalidate()};host.addEventListener("change",onChange);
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
  function typedRows(parent,label,kind,max=20){
   const box=make(parent,"fieldset");make(box,"legend",label);const list=make(box,"div"),rows=[];
   const ddl=kind==="ddl"||kind==="procedure",options=ddl?["integer","bigint","decimal","boolean","text","varchar","date","datetime","guid","binary"]:types;
   function add(){
    if(rows.length>=max){status.textContent="Row limit reached.";return}
    const line=make(list,"fieldset");make(line,"legend",label+" entry");const g=make(line,"div");g.className="sql-controls";
    const name=field(g,label+" name"),type=field(g,label+" type","select",options);
    const length=ddl?field(g,"Text length","input",[],"100"):null,precision=ddl?field(g,"Decimal precision","input",[],"18"):null,scale=ddl?field(g,"Decimal scale","input",[],"2"):null;
    const nullable=kind==="ddl"?field(g,"Nullable","select",[["no","No"],["yes","Yes"]]):null;
    const row={line,name,type,length,precision,scale,nullable};rows.push(row);
    button(line,"Remove "+label.toLowerCase(),()=>{rows.splice(rows.indexOf(row),1);line.remove();invalidate();addButton.focus()});invalidate();name.focus();
   }
   const addButton=button(box,"Add "+label.toLowerCase(),add);
   return {get(){return rows.map(r=>({name:r.name.value.trim(),type:r.type.value,...(r.type.value==="varchar"?{length:integer(r.length.value,"Length",1,4000)}:{}),...(r.type.value==="decimal"&&ddl?{precision:integer(r.precision.value,"Precision",1,38),scale:integer(r.scale.value,"Scale",0,38)}:{}),...(r.nullable?{nullable:r.nullable.value==="yes"}:{})}))},clear(){rows.splice(0).forEach(r=>r.line.remove())}};
  }
  function localImport(parent,label,target,max,accept){
   const l=make(parent,"label",label),file=make(l,"input");file.type="file";file.accept=accept;file.setAttribute("aria-label",label);
   file.addEventListener("change",async e=>{
    e.stopPropagation();
    const selected=file.files?.[0];file.value="";
    if(!selected)return;
    invalidate();const run=revision;
    if(selected.size>max){status.textContent="File exceeds supported size.";return}
    try{
      const bytes=new Uint8Array(await selected.arrayBuffer());if(!alive||run!==revision)return;
      let encoding="utf-8";
      if(bytes[0]===255&&bytes[1]===254)encoding="utf-16le";
      else if(bytes[0]===254&&bytes[1]===255)encoding="utf-16be";
      const value=new TextDecoder(encoding,{fatal:true}).decode(bytes);
      if(value.length>max||value.includes("\0"))throw Error("Input limit or unsupported encoding");
      target.value=value;target.focus();invalidate();status.textContent="File imported locally.";
     }
    catch{if(alive&&run===revision)status.textContent="Unable to read supported file."}
   });
  }
  function evidenceTable(title,headers,rows){
   make(reportPanel,"h3",title);const wrap=make(reportPanel,"div");wrap.style.overflowX="auto";const table=make(wrap,"table");table.style.width="100%";table.style.tableLayout="fixed";
   const head=make(table,"thead"),tr=make(head,"tr");
   for(const label of headers){const th=make(tr,"th",label);th.scope="col";th.style.overflowWrap="anywhere"}
   const body=make(table,"tbody");
   for(const row of rows.slice(0,200)){const line=make(body,"tr");for(const value of row){const td=make(line,"td",value===null||value===undefined?"Not reported":String(value));td.style.overflowWrap="anywhere";td.style.verticalAlign="top"}}
   if(rows.length>200)make(reportPanel,"p","First 200 entries displayed here; review the bounded report for remaining details.");
  }
  function planHierarchy(p){
   make(reportPanel,"h3","Saved operator hierarchy");
   make(reportPanel,"p","Selected operator relationships from the imported plan. Not a complete SSMS plan or a performance recommendation. Costs are estimates; actual counters can be totals.");
   const tree=make(reportPanel,"ul");tree.className="sql-plan-tree";const nodes=new Map();
   for(const op of p.operators.slice(0,200)){
    const parent=nodes.get(op.parentOperator),depth=parent?parent.depth+1:0;
    let list=tree;
    if(parent&&depth<=6){if(!parent.list){parent.list=make(parent.item,"ul");parent.list.className="sql-plan-tree"}list=parent.list;}
    const item=make(list,"li");item.dataset.operator=String(op.index);const label=make(item,"div");label.className="sql-plan-node";
    make(label,"strong","#"+op.index+" "+(op.physical??op.logical??"Unknown operation"));
    if(op.parentOperator!==null)make(label,"small"," Parent #"+op.parentOperator);
    const target=op.object?[op.object.schema,op.object.table,op.object.index].filter(Boolean).join(" · "):"";
    if(target)make(label,"p",target);
    make(label,"p","Estimated rows: "+(op.estimatedRows??"Not reported")+" · Actual rows total: "+(op.actualRows??"Not reported")+" · Reported executions: "+(op.actualExecutions??"Not reported"));
    nodes.set(op.index,{item,list:null,depth});
   }
   if(p.operators.length>200)make(reportPanel,"p","Hierarchy shows the first 200 operators; use the detailed report for remaining bounded evidence.");
   if(!p.operators.length)make(reportPanel,"p","No supported relational operators found.");
  }
  if(mode==="test-data"){
   inputPanel.hidden=true;
   const g=group(form,"Synthetic dataset"),count=field(g,"Row count","input",[],"10"),seed=field(g,"Seed","input",[],"42"),format=field(g,"Export format","select",["json","csv","tsv","sql"]),table=field(g,"SQL target table","input",[],"test_data");
   const box=make(form,"fieldset");make(box,"legend","Synthetic columns");const list=make(box,"div"),rows=[];
   function add(name="",kind="sequence"){
    if(rows.length>=20){status.textContent="Column limit reached.";return}
    const line=make(list,"fieldset");make(line,"legend","Column");const g=make(line,"div");g.className="sql-controls";
    const row={line,name:field(g,"Column name","input",[],name),kind:field(g,"Generator type","select",W.kinds,kind),min:field(g,"Minimum or sequence start","input",[],"1"),max:field(g,"Maximum","input",[],"100"),nullPercent:field(g,"NULL percent","input",[],"0")};
    rows.push(row);button(line,"Remove column",()=>{rows.splice(rows.indexOf(row),1);line.remove();invalidate();addButton.focus()});invalidate();
   }
   const addButton=button(box,"Add column",()=>add());
   const defaults=()=>{rows.splice(0).forEach(x=>x.line.remove());add("id","sequence");add("status","status")};defaults();
   make(form,"p","Deterministic synthetic fixtures. SQL output uses separate statement bindings; GUID-shaped values are not cryptographically random.");
   readGenerator=()=>({count:integer(count.value,"Rows",1,1000),seed:integer(seed.value,"Seed",0,4294967295),columns:rows.map(x=>({name:x.name.value.trim(),kind:x.kind.value, nullPercent:integer(x.nullPercent.value,"NULL percent",0,100),...(x.kind.value==="sequence"?{start:integer(x.min.value,"Start",0,1000000000)}:["integer","decimal"].includes(x.kind.value)?{min:integer(x.min.value,"Minimum",-1000000,1000000),max:integer(x.max.value,"Maximum",-1000000,1000000)}:{})}))});
   if(typeof options.openSimulator==="function")button(actions,"Send synthetic dataset to simulator",()=>{try{const g=readGenerator();root.toolboxSQLSimulator.dataset("generated",g);if(root.confirm("Open the simulator with this synthetic generator definition? Existing generator fields will be cleared."))options.openSimulator({generator:g})}catch{status.textContent="Unable to transfer this generator definition."}});
   read=()=>{
    const data=W.generate(readGenerator());
    const out=W.exportData(data,format.value,dialect.value,table.value.trim());
    return {sql:out.text,parameters:out.parameters,notice:out.notice};
   };restore=()=>{count.value="10";seed.value="42";table.value="test_data";defaults()};
  }else if(mode==="plan"||mode==="schema"){
   dialect.value="sqlserver";dialect.closest("label").hidden=true;
   if(mode==="plan"){
    raw=field(inputPanel,"Showplan XML","textarea");raw.maxLength=E.MAX_XML;
    localImport(inputPanel,"Import .sqlplan or XML",raw,E.MAX_XML,".sqlplan,.xml,text/xml,application/xml");
    make(inputPanel,"p","Saved SQL Server Showplan XML only. Use authorised non-sensitive plans. Costs are not durations; actual row counters can represent totals.");
    read=()=>({report:E.plan(raw.value),notice:"Review estimated and actual counters in context; no live query or tuning action is performed."});
   }else{
    raw=field(inputPanel,"First schema snapshot JSON","textarea");
    const second=field(inputPanel,"Second schema snapshot JSON","textarea");
    localImport(inputPanel,"Import first snapshot",raw,500000,".json,application/json");
    localImport(inputPanel,"Import second snapshot",second,500000,".json,application/json");
    make(inputPanel,"p","Compare matching snapshot formats: v1 exact definition text, v2 structured metadata, or SQL Server column-catalogue JSON. Never infer database completeness or run migration scripts from these results.");
    const formats=make(inputPanel,"details");make(formats,"summary","Snapshot formats and review-only SQL Server capture template");
    make(formats,"p","Version 1: {version:1,objects:[{schema,table,kind,name,definition}]}. Version 2: {version:2,dialect,objects:[{schema,table,kind,name,metadata}]}. Supports table, column, primaryKey, foreignKey, index and constraint metadata. The limited SQL Server column-catalogue adapter accepts the JSON array from the template below; it does not capture keys or indexes. Metadata visibility depends on permissions. SQL Server 2016+ reference only; actual database compatibility has not been tested. Review and run separately only in an authorised test database.");
    const template=make(formats,"pre",E.catalogQuery);template.style.whiteSpace="pre-wrap";template.style.overflowWrap="anywhere";
    button(formats,"Copy review-only metadata template",async()=>{const run=revision;try{await navigator.clipboard.writeText(E.catalogQuery);if(alive&&run===revision)status.textContent="Review-only metadata template copied. Verify permissions and target database."}catch{if(alive&&run===revision)status.textContent="Clipboard unavailable; select and copy the displayed template manually."}});
    button(inputPanel,"Load synthetic schema example",()=>{
     const snapshot=(type,nullable)=>JSON.stringify({version:2,dialect:"sqlserver",objects:[{schema:"dbo",table:"SyntheticBookings",kind:"table",name:"",metadata:{}},{schema:"dbo",table:"SyntheticBookings",kind:"column",name:"ID",metadata:{typeSchema:"sys",dataType:type,nullable}},{schema:"dbo",table:"SyntheticBookings",kind:"primaryKey",name:"PK_SyntheticBookings",metadata:{columns:["ID"]}}]},null,2);
     raw.value=snapshot("int",false);second.value=snapshot("bigint",false);invalidate();raw.focus()
    });
    read=()=>({report:E.compareSchemas(raw.value,second.value),notice:"Changes are relative to the second snapshot. Verify dependencies and definitions independently."});
   }
  }else if(scriptModes.has(mode)){
   inputPanel.hidden=true;
   if(["insert","update","table"].includes(mode)){
    const g=group(form,"Target table"),table=field(g,"Table or schema.table");
    if(mode==="insert"){
     const cols=typedRows(form,"Column","parameter",50),count=field(g,"Number of rows","input",[],"1");
     read=()=>S.insert({table:table.value.trim(),columns:cols.get(),rows:integer(count.value,"Rows",1,100)},dialect.value);restore=()=>{cols.clear();count.value="1"};
    }else if(mode==="update"){
     const sets=typedRows(form,"Assignment","parameter"),keys=typedRows(form,"Condition","parameter");
     make(form,"p","Equality conditions are required and joined with AND. Preview uses independently numbered parameters.");
     read=()=>S.update({table:table.value.trim(),assignments:sets.get(),conditions:keys.get()},dialect.value);restore=()=>{sets.clear();keys.clear()};
    }else{
     const cols=typedRows(form,"Column","ddl",50),pk=field(g,"Primary key columns (comma separated)");
     read=()=>S.tableDefinition({table:table.value.trim(),columns:cols.get(),primaryKey:split(pk.value)},dialect.value);restore=()=>cols.clear();
    }
   }else if(mode==="in-list"){
    const g=group(form,"Parameter list"),column=field(g,"Column (optional)"),operator=field(g,"List operator","select",["IN","NOT IN"]),type=field(g,"Value type","select",types),count=field(g,"Value count","input",[],"3");
    read=()=>S.inList({...(column.value.trim()?{column:column.value.trim()}:{}),operator:operator.value,type:type.value,count:integer(count.value,"Count",1,200)},dialect.value);restore=()=>{count.value="3"};
   }else if(mode==="index"){
    const g=group(form,"Index definition"),table=field(g,"Table or schema.table"),name=field(g,"Index name"),asc=field(g,"Ascending keys (comma separated)"),desc=field(g,"Descending keys (comma separated)"),include=field(g,"Included columns (comma separated)"),unique=field(g,"Unique index","select",[["no","No"],["yes","Yes"]]);
    read=()=>S.indexScript({table:table.value.trim(),name:name.value.trim(),keys:[...split(asc.value).map(column=>({column,direction:"ASC"})),...split(desc.value).map(column=>({column,direction:"DESC"}))],include:split(include.value),unique:unique.value==="yes"},dialect.value);
   }else if(mode==="procedure"){
    dialect.value="sqlserver";dialect.disabled=true;
    const g=group(form,"Procedure template"),name=field(g,"Procedure name"),p=typedRows(form,"Parameter","procedure");
    read=()=>S.procedure({name:name.value.trim(),parameters:p.get()},dialect.value);restore=()=>p.clear();
   }else if(mode==="transaction"){
    const g=group(form,"Transaction template"),end=field(g,"Transaction ending","select",[["rollback","ROLLBACK"],["commit","COMMIT"]]),handling=field(g,"T-SQL TRY/CATCH","select",[["no","No"],["yes","Yes"]]);
    read=()=>S.transaction({kind:end.value,errorHandling:handling.value==="yes"},dialect.value);
   }else if(mode==="types"||mode==="reference"){
    const g=group(form,"Reference search"),query=field(g,"Search reference");query.maxLength=200;
    if(mode==="types")dialect.closest("label").hidden=true;
    read=()=>({report:mode==="types"?F.dataTypes(query.value):F.reference(query.value,dialect.value),notice:"Review database version, compatibility and reference limitations."});
   }else{
    const target=field(controls,"Target dialect","select",dialects,"postgres"),kind=field(controls,"Conversion mode","select",[["structured","Structured SELECT JSON"],["timestamp","Current timestamp expression"]]);
    const config=field(form,"Conversion input","textarea");
    make(form,"p","Limited structured regeneration or isolated timestamp correspondence only. Arbitrary SQL translation is not supported.");
    read=()=>{
     if(kind.value==="timestamp")return F.convertTimestamp(config.value,dialect.value,target.value);
     if(config.value.length>100000)throw Error("Configuration limit");
     const result=F.convertStructured(JSON.parse(config.value),dialect.value,target.value);
     return {sql:result.target,parameters:result.targetParameters,notice:result.notice};
    };restore=()=>{target.value="postgres"};
   }
  }else if(builderModes.has(mode)){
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
    readConfig=()=>{
     if(configMode.value==="structured"){if(json.value.length>100000)throw Error("Configuration limit");const c=JSON.parse(json.value);if(!c||typeof c!=="object"||Array.isArray(c))throw Error("Expected a configuration object");return {...c,dialect:dialect.value};}
     const c={dialect:dialect.value,from:base(),columns:split(columns.value),distinct:distinct.value==="yes",joins:j.get(),groupBy:split(groupBy.value)};
     if(aggregate.value)c.columns.push({aggregate:aggregate.value,column:aggregateColumn.value.trim(),...(aggregateAlias.value.trim()?{alias:aggregateAlias.value.trim()}:{})});
     const wc=w.get(),hc=h.get();if(wc)c.where=wc;if(hc)c.having=hc;
     if(order.value.trim())c.orderBy=[{column:order.value.trim(),direction:direction.value}];
     if(limit.value.trim())c.limit=integer(limit.value,"Row limit",1,100000);
     if(offset.value.trim())c.offset=integer(offset.value,"Offset",0,10000000);
     return c;
    };
    read=()=>B.select(readConfig());
    if(typeof options.openSimulator==="function")button(actions,"Send structured query to simulator",()=>{try{const q=readConfig();B.select(q);if(root.confirm("Open the simulator with this structured definition? Unsupported operations will be refused. Existing builder fields will be cleared. No SQL will be executed."))options.openSimulator({query:q})}catch{status.textContent="Unable to transfer this structured query."}});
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
    if(r.preview){preview.value=r.preview;previewParams.value=JSON.stringify(r.previewParameters??[],null,2);preview.closest("label").hidden=previewParams.closest("label").hidden=false;}
    if(mode==="plan"){const p=r.report;reportPanel.hidden=false;make(reportPanel,"p",p.statements.length+" statements, "+p.operators.length+" relational operators, "+p.warnings.length+" warning records, "+p.missingIndexes.length+" missing-index suggestions.");planHierarchy(p);evidenceTable("Relational operators",["Operator","Parent","Physical operation","Estimated rows","Actual rows (total)","Reported executions"],p.operators.map(o=>[o.index,o.parentOperator,o.physical,o.estimatedRows,o.actualRows,o.actualExecutions]));if(p.warnings.length)evidenceTable("Reported warnings",["Operator","Types"],p.warnings.map(w=>[w.operator,w.types.join(", ")]));if(p.missingIndexes.length){make(reportPanel,"p","Optimizer suggestions only — do not create indexes automatically. Estimated impact is not measured performance improvement.");evidenceTable("Missing-index suggestions",["Object","Reported estimated impact","Column groups"],p.missingIndexes.map(i=>[[i.schema,i.table].filter(Boolean).join("."),i.estimatedImpact,i.columnGroups.map(g=>(g.usage??"Unknown")+": "+g.columns.join(", ")).join("; ")]));}}
    if(mode==="schema"){const p=r.report;reportPanel.hidden=false;make(reportPanel,"p","Format: "+p.format+" · "+Object.entries(p.counts).map(([k,v])=>k+": "+v).join(" · "));make(reportPanel,"p",p.notice);evidenceTable("Added",["Schema","Table","Object","Definition"],p.added.map(o=>[o.schema,o.table,o.kind+" "+o.name,o.definition]));evidenceTable("Removed",["Schema","Table","Object","Definition"],p.removed.map(o=>[o.schema,o.table,o.kind+" "+o.name,o.definition]));evidenceTable("Changed",["Schema / table","Object","Changed fields","Before","After"],p.changed.map(o=>[o.before.schema+"."+o.before.table,o.before.kind+" "+o.before.name,o.changedFields?.join(", ")??"Definition text",o.before.definition,o.after.definition]));make(reportPanel,"h3","Migration review — not migration SQL");const checklist=make(reportPanel,"ul");for(const item of p.migrationReview)make(checklist,"li",item);if(p.truncated)make(reportPanel,"p","Detailed changes are capped; totals include all detected changes.");}
    if(parameterText||r.preview){const bundle={kind:"review-only-sql-template",dialect:r.dialect??dialect.value,notice:r.notice??"No SQL executed or validated. Review and bind separately.",output:outputText,parameters:r.parameters??[],...(r.preview?{preview:r.preview,previewParameters:r.previewParameters??[]}:{})};reviewBundle=JSON.stringify(bundle,null,2);if(reviewBundle.length>2000000)throw Error("Review bundle size limit");bundleCopy.hidden=bundleExport.hidden=false;}
    status.textContent=(r.notice||"Review results; lexical findings are not a safety assurance.")+(reviewBundle?" Copy/export the review bundle to retain parameter definitions and preview mappings.":"");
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
  bundleCopy=button(actions,"Copy review bundle",async()=>{
   if(!reviewBundle)return;const run=revision;
   try{await navigator.clipboard.writeText(reviewBundle);if(alive&&run===revision)status.textContent="Review bundle copied with bindings and warnings."}
   catch{if(alive&&run===revision)status.textContent="Clipboard unavailable; use Export review bundle instead."}
  });bundleCopy.hidden=true;
  bundleExport=button(actions,"Export review bundle",()=>{
   if(!reviewBundle)return;const url=URL.createObjectURL(new Blob([reviewBundle],{type:"application/json;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="sql-review-bundle.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });bundleExport.hidden=true;
  button(actions,"Reset",()=>{
   for(const e of host.querySelectorAll("input,textarea,select")){if(e.tagName==="SELECT")e.selectedIndex=0;else e.value=""}
   restore();invalidate();dialect.focus();
  });
  function destroy(){if(!alive)return;alive=false;invalidate();host.removeEventListener("input",invalidate);host.removeEventListener("change",onChange);for(const e of host.querySelectorAll("input,textarea"))e.value="";host.replaceChildren();}
  return Object.freeze({readOutput:()=>alive?outputText:"",readParameters:()=>alive?parameterText:"",acceptInput(value){if(!alive||!raw||typeof value!=="string"||!value.trim()||value.length>500000||raw.value)throw Error("Destination input unavailable");root.toolboxConnected.receive(raw,value,invalidate)},destroy});
 }
 root.toolboxSQLAdvancedUI=Object.freeze({mount,modes});
})(window);
