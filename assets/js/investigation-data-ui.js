"use strict";
(function(root){
const mutations=new Set(["import","remove","reset","transformCommit","noteAdd","noteUpdate","noteRemove","restore"]);
const previewOps=new Set(["transformPreview","splitPreview","splitGroupPreview","appendPreview","syntheticPreview"]);
const modes=Object.freeze(["explore","profile","spreadsheet","schema","diagnose","compare","duplicates","reconcile","mapping","relationship","quality","validate","types","dates","characters","signature","hex","encoding","lines","fileCompare","transform","normalise","columns","splitMerge","synthetic","investigation","workflow"]);
function mount(host,initialMode,opts={}){
 const registry=opts.registry||[];let alive=true,mode=initialMode,worker=null,ready=false,generation=0,seq=0,revision=0,pending=null,epoch=0,dirty=false,summary={sources:[],budget:{}},noteCount=0,preview=null,reviewText="",reviewKind="",reviewRev=-1,reviewEpoch=-1,reviewAllowed=false,nextPage=null;
 const urls=new Set(),make=(p,t,txt)=>{const n=document.createElement(t);if(txt!==undefined)n.textContent=txt;p.append(n);return n};
 const button=(p,label,fn)=>{const b=make(p,"button",label);b.type="button";b.addEventListener("click",fn);return b};
 const field=(p,label,type,value="",choices=[])=>{const l=make(p,"label",label),n=make(l,type==="select"?"select":type==="textarea"?"textarea":"input");if(!["select","textarea"].includes(type))n.type=type;n.setAttribute("aria-label",label);n.autocomplete="off";n.spellcheck=false;n.setAttribute("autocapitalize","off");if(type==="select")for(const x of choices){const a=Array.isArray(x)?x:[x,x],o=make(n,"option",a[1]);o.value=a[0]}if(type==="checkbox")n.checked=!!value;else if(type!=="file")n.value=String(value);if(type==="textarea"){n.rows=5;n.maxLength=5242880}if(type==="text")n.maxLength=4096;return n};
 const explain=(p,t)=>{const n=make(p,"p",t);n.className="muted";return n};
 const number=(p,label,value,min,max)=>{const n=field(p,label,"number",value);n.min=String(min);n.max=String(max);n.step="1";return n};
 const box=(p,label)=>{const n=make(p,"fieldset");make(n,"legend",label);return n};
 const ids=v=>v.split(",").map(x=>x.trim()).filter(Boolean);
 const pairs=v=>ids(v).map(x=>{const a=x.split(":");if(a.length!==2||!a[0]||!a[1])throw Error("INVALID_MAPPING");return {left:a[0].trim(),right:a[1].trim()}});
 host.replaceChildren();host.classList.add("log-workbench","api-workbench","data-investigation-workbench");
 make(host,"p","Browser-local, read-only original evidence. Use fictional or authorised minimised data. No database engine, arbitrary SQL, live import, macro or formula execution. No automatic evidence transmission or persistence. Reset or cancel discards temporary evidence; not secure erasure.");
 const status=make(host,"p","Initialising local data worker…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const modeSelect=field(host,"Data investigation mode","select",mode,registry.map(t=>[t.dataInvestigationMode,t.name]));
 modeSelect.addEventListener("change",()=>{const t=registry.find(t=>t.dataInvestigationMode===modeSelect.value);if(t){if(opts.switchTool)opts.switchTool(t);else setMode(t.dataInvestigationMode)}modeSelect.value=mode});
 const actions=make(host,"div");actions.className="actions";
 const cancel=button(actions,"Cancel operation",()=>{if(pending&&root.confirm("Terminate the worker and discard this entire temporary investigation?"))terminate("Operation cancelled. Investigation discarded; reset to restart.")});
 const reset=button(actions,"Reset investigation",()=>{if(!hasWork()||root.confirm("Discard all evidence, derived datasets, notes and output?"))restart()});
 const evidence=make(host,"details");evidence.open=true;make(evidence,"summary","Shared investigation sources");
 explain(evidence,"4 sources, 20 MiB imported combined; tabular 5 MiB/source, 50,000 active records, 100 columns, 2 million cells; binary up to 20 MiB. Lower format and output limits apply. Spreadsheet profiles are restricted, not full Excel/LibreOffice compatibility.");
 const profile=field(evidence,"Import format","select","delimited",["delimited","json","ndjson","plain","xml","binary","xlsx","ods"]);
 const encoding=field(evidence,"Declared encoding (text files)","select","utf-8",["utf-8","utf-16le","utf-16be","windows-1252"]);
 const delim=field(evidence,"Delimiter","select",",",[[",","Comma"],["\t","Tab"],[";","Semicolon"],["|","Pipe"]]);
 const header=field(evidence,"First record is header","checkbox",true);
 const sheet=number(evidence,"Workbook sheet ordinal",1,1,100);
 const sourceText=field(evidence,"Paste local evidence","textarea");
 const sourceFile=field(evidence,"Choose local file","file");
 const imp=button(evidence,"Import local evidence",async()=>{
  const file=sourceFile.files?.[0],paste=sourceText.value;if(!!file===!!paste){status.textContent="Choose either pasted evidence or one local file.";return}
  if(!root.confirm("Import this fictional or authorised evidence into temporary memory?"))return;
  const args={profile:profile.value,origin:file?"imported":"manual",encoding:encoding.value};
  if(profile.value==="delimited")args.options={delimiter:delim.value,header:header.checked};
  else if(["xlsx","ods"].includes(profile.value))args.options={sheet:Number(sheet.value)};
  if(file){const cap=profile.value==="binary"?20*1048576:5*1048576;if(file.size>cap){status.textContent="Selected file exceeds the supported input size.";return}args.blob=file.slice(0,file.size)}else args.text=paste;
  const r=await run("import",args,{state:true});if(r){sourceText.value="";sourceFile.value="";dirty=false}
 });
 const sourceSummary=make(evidence,"p"),sourceList=make(evidence,"div");
 const content=make(host,"section"),result=make(host,"section");result.hidden=true;make(result,"h3","Local result");
 const resultInfo=make(result,"div"),output=field(result,"Exact output or analysis result","textarea");output.readOnly=true;output.rows=12;
 const review=field(result,"I have reviewed this exact output for accuracy, authorisation and confidentiality","checkbox",false);
 const resultActions=make(result,"div");resultActions.className="actions";
 const commit=button(resultActions,"Commit derived dataset",async()=>{if(!preview||preview.epoch!==epoch||preview.revision!==revision||!review.checked)return;if(!root.confirm("Create this derived dataset without changing the original source?"))return;await run("transformCommit",{token:preview.token},{state:true})});
 const copy=button(resultActions,"Copy reviewed output",async()=>{const text=readReviewed();if(!text||!reviewAllowed)return;try{await navigator.clipboard.writeText(text);if(alive)status.textContent="Reviewed output copied."}catch{if(alive){output.focus();output.select();status.textContent="Clipboard unavailable; copy the selected reviewed text manually."}}});
 const download=button(resultActions,"Download reviewed output",()=>{const text=readReviewed();if(!text||!reviewAllowed)return;const ext=reviewKind==="csv"?"csv":reviewKind==="txt"?"txt":"json",u=URL.createObjectURL(new Blob([text],{type:ext==="json"?"application/json":"text/plain;charset=utf-8"}));urls.add(u);const a=document.createElement("a");a.href=u;a.download="support-toolbox-data-output."+ext;a.click();setTimeout(()=>{URL.revokeObjectURL(u);urls.delete(u)},1000)});
 function readReviewed(){return alive&&!pending&&review.checked&&reviewText&&reviewRev===revision&&reviewEpoch===epoch&&output.value===reviewText?reviewText:""}
 function updateReview(){const ok=!!readReviewed();copy.disabled=download.disabled=!ok||!!preview||!reviewAllowed;commit.hidden=!preview;commit.disabled=!ok||!preview}
 review.addEventListener("change",updateReview);
 function invalidate(){reviewText="";reviewKind="";reviewRev=-1;reviewEpoch=-1;preview=null;reviewAllowed=false;nextPage=null;review.checked=false;output.value="";resultInfo.replaceChildren();result.hidden=true;updateReview()}
 function changed(){epoch++;dirty=true;invalidate()}
 for(const panel of [evidence,content]){panel.addEventListener("input",changed);panel.addEventListener("change",changed)}
 function hasWork(){return !!(pending||dirty||summary.sources.length||noteCount||reviewText||sourceText.value||sourceFile.files?.length)}
 function sync(){cancel.disabled=!pending;modeSelect.disabled=!!pending||!ready;for(const n of [...evidence.querySelectorAll("input,textarea,select,button"),...content.querySelectorAll("input,textarea,select,button")])n.disabled=!!pending||!ready;review.disabled=!!pending||!reviewText;updateReview()}
 function terminate(msg){generation++;ready=false;const p=pending;pending=null;if(p){clearTimeout(p.timer);p.reject(Error("SESSION_CLOSED"))}try{worker?.terminate()}catch{}worker=null;summary={sources:[],budget:{}};noteCount=0;dirty=false;epoch++;sourceText.value="";sourceFile.value="";content.replaceChildren();invalidate();renderSources();sync();if(alive)status.textContent=msg}
 function request(op,args={}){
  if(!alive||!worker||pending||!ready&&op!=="init")return Promise.reject(Error("WORKER_UNAVAILABLE_OR_BUSY"));
  const requestId=++seq,g=generation,expected=revision;
  return new Promise((resolve,reject)=>{const timer=setTimeout(()=>terminate("Local operation timed out. Entire investigation discarded; reset to restart."),10000);pending={requestId,g,expected,op,resolve,reject,timer};sync();try{worker.postMessage({v:1,generation:g,requestId,expectedRevision:expected,op,args})}catch{terminate("Worker communication failed. Investigation discarded.")}})
 }
 function start(){const g=++generation;revision=0;try{worker=new Worker(new URL("assets/js/investigation-data-worker.js",document.baseURI))}catch{status.textContent="Local worker unavailable. No main-thread fallback.";sync();return}
  worker.onmessage=({data:m})=>{const p=pending;if(!alive||!p||g!==generation||m?.generation!==g||m.requestId!==p.requestId)return;const expected=m.type==="result"&&mutations.has(p.op)?p.expected+1:p.expected;
  if(m.v!==1||!["result","error"].includes(m.type)||m.revision!==expected){terminate("Unexpected worker response. Investigation discarded.");return}
  clearTimeout(p.timer);pending=null;if(m.type==="error")p.reject(Error(typeof m.payload?.code==="string"?m.payload.code:"PROCESSING_FAILED"));else{if(revision!==m.revision){revision=m.revision;invalidate()}p.resolve(m.payload)}sync()};
  worker.onerror=worker.onmessageerror=()=>{if(alive&&generation===g)terminate("Local worker failed. Investigation discarded; reset to restart.")};
  request("init").then(s=>{if(!alive||generation!==g)return;summary=s;ready=true;renderSources();renderMode();status.textContent="Local data worker ready.";sync()}).catch(()=>{});
 }
 function restart(){terminate("Resetting investigation…");start()}
 function renderSources(){sourceSummary.textContent=summary.sources.length+" sources · "+(summary.budget.rawBytes||0)+" imported bytes · "+(summary.budget.rows||0)+" active records · "+(summary.budget.cells||0)+" active cells";sourceList.replaceChildren();for(const s of summary.sources){const r=make(sourceList,"div");make(r,"span",s.id+" · "+s.profile+" · "+s.recordCount+" records · "+s.columnCount+" columns"+(s.parents?.length?" · derived from "+s.parents.join(", "):"")+(s.formulaCount!==undefined?" · "+s.formulaCount+" formula cells":""));if(s.history?.length)make(r,"p","Operations: "+s.history.map(h=>h.operation).join(", "));button(r,"Remove "+s.id,async()=>{if(root.confirm("Remove this source and all dependent derived datasets? References become unresolved."))await run("remove",{id:s.id},{state:true})})}}
 function display(v,op){result.hidden=false;resultInfo.replaceChildren();reviewAllowed=!["notes","restore"].includes(op);nextPage=op==="page"?v.next:null;let text=JSON.stringify(v,null,2),kind="json";
  if(v&&typeof v.text==="string"&&["export","prepareReport"].includes(op)){text=v.text;kind=op==="prepareReport"?(v.format==="snapshot"?"json":"txt"):(v.profile.startsWith("csv")?"csv":"json");for(const line of v.limitations||[])explain(resultInfo,line);if(op==="export")explain(resultInfo,"Prefixed formula-like values: "+v.formulaLikeValuesPrefixed+" · Collapsed null/missing cells: "+v.collapsedNullOrMissing)}
  if(v?.rows&&Array.isArray(v.rows)&&v.rows.every(r=>Array.isArray(r.cells))){const table=make(resultInfo,"table");const tr=make(table,"tr");make(tr,"th","Record");const count=v.rows[0]?.cells.length||0;for(let i=0;i<count;i++)make(tr,"th","c"+(i+1));for(const row of v.rows){const r=make(table,"tr");make(r,"th",String(row.ordinal));for(const c of row.cells)make(r,"td",(c.kind==="missing"?"[missing]":c.kind==="null"?"[null]":String(c.value))+(c.truncated?" … [truncated]":"")+(c.formulaPresent===true?" [stored formula value or absent cache]":c.formulaPresent==="unknown"?" [formula presence unknown]":""))}explain(resultInfo,v.shown+" shown of "+v.total+" matching records. Cell types and source locators appear in detailed output.")}
  if(previewOps.has(op)){preview={token:v.token,revision,epoch};explain(resultInfo,"Review actual bounded preview and counts before committing. Original evidence remains unchanged.")}
  output.value=text;reviewText=text;reviewKind=kind;reviewRev=revision;reviewEpoch=epoch;review.checked=false;sync();
 }
 async function run(op,args={},options={}){if(pending)return null;invalidate();status.textContent="Processing locally…";try{const v=await request(op,args);if(!alive)return null;
  if(options.state){summary=v;renderSources();renderMode();dirty=false}
  else if(options.refresh){if(op.startsWith("note")||op==="restore")noteCount=Math.max(1,noteCount);renderMode();display(v,op)}
  else display(v,op);
  status.textContent="Local operation complete. Review findings and limitations.";sync();return v;
 }catch(e){if(alive&&ready)status.textContent="Operation not completed: "+(typeof e.message==="string"&&/^[A-Z0-9_]+$/.test(e.message)?e.message:"INVALID_INPUT");sync();return null}}
 function execute(p,label,op,args,options){return button(p,label,()=>{try{run(op,args(),options)}catch{status.textContent="Check the selected options and input."}})}
 function source(p,label="Dataset",kind="table"){const choices=summary.sources.filter(s=>kind==="any"||s.kind===kind||kind==="binary"&&s.profile.endsWith("-stored-values-v1")).map(s=>[s.id,s.id+" · "+s.profile+" · "+s.recordCount+" records"]);return field(p,label,"select",choices[0]?.[0]||"",choices)}
 function choose(p,label="Column ID",v="c1"){return field(p,label,"text",v)}
 function norm(p){return field(p,"Key normalisation","select","exact",["exact","trim","lower","trim-lower"])}
 function dateProfile(p){return field(p,"Date/time profile","select","iso-date",["iso-date","iso-time","dmy-slash","mdy-slash","dmy-dash","mdy-dash"])}
 function showSchema(p,id){execute(p,"Inspect column IDs and types","schema",()=>({id:id.value}))}
 function transformControls(p,id,kind){const steps=[];const list=make(p,"div"),op=field(p,"Transformation","select",kind==="columns"?"rename":"trim",kind==="columns"?["rename","select","add"]:kind==="normalise"?["trim","lower","upper","newline","date"]:["trim","lower","upper","newline","date","rename","select","add"]);
 const col=field(p,"Exact field label","text",""),name=field(p,"New field label","text",""),value=field(p,"Literal value for new field","text",""),selection=field(p,"Selected/reordered field labels (comma separated)","text",""),date=dateProfile(p);
 const redraw=()=>{list.replaceChildren();for(const [n,s] of steps.entries()){make(list,"p",(n+1)+". "+s.op+" "+(s.field||s.name||""));button(list,"Remove operation "+(n+1),()=>{steps.splice(n,1);changed();redraw()})}};
 button(p,"Add transformation step",()=>{if(steps.length>=20){status.textContent="Maximum 20 steps.";return}const o=op.value,s={op:o};if(["trim","lower","upper","newline","date","rename"].includes(o))s.field=col.value;if(o==="date")s.profile=date.value;if(o==="rename"||o==="add")s.name=name.value;if(o==="add")s.value=value.value;if(o==="select")s.fields=ids(selection.value);steps.push(s);changed();redraw()});
 execute(p,"Preview transformation","transformPreview",()=>({id:id.value,steps:steps.slice()}));showSchema(p,id);explain(p,"Use exact field labels from schema. Preview is invalidated when options or evidence change. No arbitrary expressions.");
 }
 function renderMode(){
 content.replaceChildren();const p=box(content,registry.find(t=>t.dataInvestigationMode===mode)?.name||"Data investigation");
 if(mode==="diagnose"){const v=field(p,"Delimited evidence to diagnose","textarea"),h=field(p,"Header present","checkbox",true);execute(p,"Diagnose candidate delimiters","diagnose",()=>({text:v.value,header:h.checked}));return}
 if(mode==="workflow"){const names=["CSV import failure","Column count or delimiter","Duplicate records","Missing migration records","Export discrepancies","Dates","Identifiers","Leading zeros","Hidden characters","Encoding","Line endings","File format","Missing parents","Field mapping","Blank/null/zero","Precision","Corrected copy","Synthetic reproduction"],v=field(p,"Guided investigation","select","DI01",names.map((x,i)=>["DI"+String(i+1).padStart(2,"0"),x]));execute(p,"Show guided checks","scenario",()=>({id:v.value}));return}
 if(mode==="synthetic"){const seed=number(p,"Seed",42,0,4294967295),rows=number(p,"Fictional rows",100,1,10000),defects=field(p,"Include deliberate defects","checkbox",false),template=field(p,"Fictional dataset template","select","inventory",["inventory","migration","transactions"]);execute(p,"Preview fictional dataset","syntheticPreview",()=>({seed:Number(seed.value),rows:Number(rows.value),defects:defects.checked,template:template.value}));return}
 if(mode==="investigation"){
  explain(p,"Manager and report builder: notes are private unless selected; source metadata only by default. User-confirmed findings are not independently verified. Incoming SQL/API/log/file exports: manually review and import a local copy; no automatic transfer.");
  const kind=field(p,"Note classification","select","private",["private","observation","hypothesis","confirmed"]),text=field(p,"Note text","textarea"),refs=field(p,"Source IDs to reference (comma separated)","text"),note=field(p,"Note ID for update or removal","text");
  execute(p,"Add note","noteAdd",()=>({kind:kind.value,text:text.value,references:ids(refs.value)}),{refresh:true});execute(p,"Show investigation notes","notes",()=>({}));execute(p,"Update note","noteUpdate",()=>({id:note.value,kind:kind.value,text:text.value,references:ids(refs.value)}),{refresh:true});execute(p,"Remove note","noteRemove",()=>({id:note.value}),{refresh:true});
  const selected=field(p,"Explicitly selected non-private note IDs (comma separated)","text"),format=field(p,"Report or snapshot","select","report",["report","snapshot"]);execute(p,"Prepare reviewed report or snapshot","prepareReport",()=>({selected:ids(selected.value),format:format.value}));
  const restore=field(p,"Paste minimised snapshot JSON into empty investigation","textarea");execute(p,"Restore projected metadata","restore",()=>({text:restore.value}),{refresh:true});return
 }
 if(mode==="compare"||mode==="reconcile"||mode==="relationship"||mode==="mapping"||mode==="fileCompare"||mode==="splitMerge"){
  const binary=mode==="fileCompare",a=source(p,mode==="relationship"?"Parent dataset":"Left dataset",binary?"binary":"table"),b=source(p,mode==="relationship"?"Child dataset":"Right dataset",binary?"binary":"table");
  if(binary){execute(p,"Compare bytes and hashes","fileCompare",()=>({left:a.value,right:b.value}));return}
  showSchema(p,a);showSchema(p,b);
  if(mode==="mapping"||mode==="splitMerge"){const map=field(p,"Explicit mapping left:right IDs (comma separated)","text","c1:c1");if(mode==="mapping")execute(p,"Preview field mapping","mapping",()=>({left:a.value,right:b.value,pairs:pairs(map.value)}));else{const start=number(p,"First record",1,1,50000),end=number(p,"Last record",1,1,50000);execute(p,"Preview row-range split","splitPreview",()=>({id:a.value,start:Number(start.value),end:Number(end.value)}));const groupColumn=choose(p,"Group column ID"),groupKind=field(p,"Exact group type","select","text",["text","number","boolean","null","missing"]),groupValue=field(p,"Group value","text");execute(p,"Preview group split","splitGroupPreview",()=>({id:a.value,column:groupColumn.value,kind:groupKind.value,value:groupValue.value}));execute(p,"Preview mapped append","appendPreview",()=>({left:a.value,right:b.value,pairs:pairs(map.value)}))}return}
  const ak=choose(p,"Left/parent key IDs (comma separated)"),bk=choose(p,"Right/child key IDs (comma separated)"),n=norm(p),empty=field(p,"Allow empty text keys","checkbox",false);
  if(mode==="relationship"){execute(p,"Inspect relationships","relationship",()=>({parent:a.value,child:b.value,options:{parentKeys:ids(ak.value),childKeys:ids(bk.value),normalisation:n.value,allowEmpty:empty.checked}}));return}
  const map=field(p,"Optional compared field mapping (left:right IDs)","text",""),view=mode==="reconcile"?field(p,"Reconciliation detail view","select","all",["all","missing","ambiguous","changed","invalid"]):null;execute(p,mode==="reconcile"?"Reconcile including missing records":"Compare datasets",mode,()=>({left:a.value,right:b.value,options:{leftKeys:ids(ak.value),rightKeys:ids(bk.value),normalisation:n.value,allowEmpty:empty.checked,...(map.value.trim()?{fields:pairs(map.value)}:{}),...(view?{view:view.value}:{})}}));return
 }
 const binary=["spreadsheet","signature","hex","encoding"].includes(mode),id=source(p,"Investigation source",binary?"binary":mode==="schema"||mode==="lines"?"any":"table");
 if(mode==="spreadsheet"){const fmt=field(p,"Workbook format","select","xlsx",["xlsx","ods"]);explain(p,"Import a workbook as binary to inspect sheet names; import selected sheet using XLSX/ODS profile and sheet ordinal above. Stored values only; no formula execution.");execute(p,"Inspect workbook metadata","spreadsheet",()=>({id:id.value,format:fmt.value}));return}
 if(mode==="signature"){const ext=field(p,"Declared file extension","text");execute(p,"Inspect byte signature","signature",()=>({id:id.value,extension:ext.value}));return}
 if(mode==="hex"){const off=number(p,"Byte offset",0,0,20*1048576),n=number(p,"Byte count (up to 3200 displayed)",256,1,4096);execute(p,"Inspect hexadecimal page","hex",()=>({id:id.value,offset:Number(off.value),count:Number(n.value)}));return}
 if(mode==="encoding"){const enc=field(p,"Selected encoding","select","utf-8",["utf-8","utf-16le","utf-16be","windows-1252"]);execute(p,"Inspect encoding evidence","encoding",()=>({id:id.value,encoding:enc.value}));return}
 if(["profile","schema","quality","lines"].includes(mode)){execute(p,"Process local evidence",mode,()=>({id:id.value}));return}
 if(mode==="explore"){
  showSchema(p,id);const off=number(p,"Record offset",0,0,50000),size=number(p,"Page size",20,1,200),col=choose(p,"Filter column ID"),literal=field(p,"Literal text filter (blank for none)","text"),sort=field(p,"Sort type","select","none",["none","text","number"]),sortCol=choose(p,"Sort column ID"),direction=field(p,"Sort direction","select","asc",["asc","desc"]);
  const pageArgs=()=>({id:id.value,options:{offset:Number(off.value),pageSize:Number(size.value),...(literal.value?{filter:{column:col.value,literal:literal.value}}:{}),...(sort.value!=="none"?{sort:{column:sortCol.value,kind:sort.value,direction:direction.value}}:{})}});
  execute(p,"Show record page","page",pageArgs);button(p,"Next page",()=>{const n=nextPage;if(n!==null&&n<=50000){off.value=String(n);changed();run("page",pageArgs())}});
  const ordinal=number(p,"Record ordinal",1,1,50000),detailCol=choose(p,"Detail column ID");execute(p,"Inspect full cell detail","detail",()=>({id:id.value,ordinal:Number(ordinal.value),column:detailCol.value}));
  const fmt=field(p,"Export profile","select","csv-safe",["csv-safe","csv-faithful","json-records"]);execute(p,"Prepare reviewed dataset export","export",()=>({id:id.value,profile:fmt.value}));return
 }
 if(mode==="duplicates"){const col=choose(p,"Selected key IDs (comma separated)"),full=field(p,"Full exact record representation","checkbox",false),n=norm(p),empty=field(p,"Allow empty keys","checkbox",false);showSchema(p,id);execute(p,"Find duplicate records","duplicates",()=>({id:id.value,options:{columns:ids(col.value),full:full.checked,normalisation:n.value,allowEmpty:empty.checked}}));return}
 if(mode==="characters"){const col=choose(p);showSchema(p,id);execute(p,"Inspect characters","characters",()=>({id:id.value,column:col.value}));return}
 if(mode==="types"||mode==="dates"){const col=choose(p),type=field(p,"Type","select",mode==="dates"?"date":"text",mode==="dates"?["date"]:["text","boolean","integer","decimal","date"]),dp=dateProfile(p);showSchema(p,id);execute(p,"Validate selected profile",mode,()=>({id:id.value,column:col.value,type:type.value,...(type.value==="date"?{profile:dp.value}:{})}));return}
 if(mode==="validate"){
  const rules=[],list=make(p,"div"),col=choose(p),kind=field(p,"Rule kind","select","required",["required","type","length","range","allowed"]),type=field(p,"Type","select","text",["text","boolean","integer","decimal","date"]),dp=dateProfile(p),lo=field(p,"Minimum","text","0"),hi=field(p,"Maximum","text","100"),allowed=field(p,"Allowed literal values (one per line, spaces preserved)","textarea",""),nulls=field(p,"Allow null","checkbox",false),empty=field(p,"Allow empty text","checkbox",false);
  function redraw(){list.replaceChildren();rules.forEach((r,i)=>{make(list,"p",(i+1)+". "+r.column+" — "+r.kind);button(list,"Remove rule "+(i+1),()=>{rules.splice(i,1);changed();redraw()})})}
  button(p,"Add validation rule",()=>{if(rules.length>=100)return;const r={column:col.value,kind:kind.value};if(r.kind==="required"){r.allowNull=nulls.checked;r.allowEmpty=empty.checked}else if(r.kind==="type"){r.type=type.value;if(r.type==="date")r.profile=dp.value}else if(r.kind==="length"||r.kind==="range"){r.min=r.kind==="length"?Number(lo.value):lo.value;r.max=r.kind==="length"?Number(hi.value):hi.value}else r.values=allowed.value.split("\n");rules.push(r);changed();redraw()});
  execute(p,"Validate rules and constraints","validate",()=>({id:id.value,rules:rules.slice()}));showSchema(p,id);return
 }
 if(["transform","normalise","columns"].includes(mode)){transformControls(p,id,mode);return}
 explain(p,"Unsupported mode.");
 }
 function setMode(next){if(!modes.includes(next)||!ready||pending)return false;if(next===mode)return true;if(dirty&&!root.confirm("Switch mode and discard uncommitted options? Shared imported evidence is retained."))return false;epoch++;dirty=false;invalidate();mode=next;modeSelect.value=next;renderMode();sync();return true}
 function destroy(){alive=false;terminate("");for(const u of urls)URL.revokeObjectURL(u);urls.clear();host.replaceChildren();host.classList.remove("log-workbench","api-workbench","data-investigation-workbench")}
 start();sync();return Object.freeze({dataInvestigationSession:true,setMode,hasWork,readOutput:()=>mode==="investigation"&&reviewKind==="txt"?readReviewed():"",destroy});
}
root.toolboxInvestigationDataUI=Object.freeze({modes,mount});
})(window);
