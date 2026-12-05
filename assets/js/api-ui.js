"use strict";
(function(root){
const METHODS=["GET","HEAD","POST","PUT","PATCH","DELETE","OPTIONS"];
const AUTH=["none","basic-placeholder","bearer-placeholder","api-key-placeholder","oauth2-reference"];
const SCENARIOS=[["bad-request","400 Bad Request"],["unauthorised","401 Unauthorized"],["forbidden","403 Forbidden"],["not-found","404 Not Found"],["media-type","415 Unsupported Media Type"],["rate-limit","429 Too Many Requests"],["server-error","500 Internal Server Error"],["gateway","502 / 503 / 504"],["unexpected-data","Unexpected response data"],["webhook","Webhook failure"],["soap","SOAP integration failure"],["browser","Browser-only failure"],["intermittent","Intermittent integration failure"]];
const MUTATIONS=new Set(["import","remove","note-add","note-update","note-remove","restore","reset"]);
const REFERENCE_URLS=new Set(["https://curl.se/docs/manpage.html","https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-restmethod?view=powershell-7","https://developer.chrome.com/docs/devtools/network/reference","https://learning.postman.com/docs/use/send-requests/requests","https://www.rfc-editor.org/rfc/rfc9110.html","https://www.rfc-editor.org/info/rfc6585/","https://www.rfc-editor.org/info/rfc7617/","https://www.rfc-editor.org/info/rfc6750/","https://www.rfc-editor.org/info/rfc6749/"]);
const JSON_EXAMPLE='{\n  "id": 1001,\n  "name": "Fictional item"\n}';
const SCHEMA_EXAMPLE='{"type":"object","required":["id"],"properties":{"id":{"type":"integer"},"name":{"type":"string"}},"additionalProperties":false}';
const XSD_EXAMPLE='<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">\n <xs:element name="Order"><xs:complexType><xs:sequence>\n  <xs:element name="Id" type="xs:integer"/>\n  <xs:element name="Ready" type="xs:boolean"/>\n </xs:sequence></xs:complexType></xs:element>\n</xs:schema>';
const SPEC_EXAMPLE='{\n "openapi": "3.1.0",\n "paths": {"/items": {"get": {"parameters":[{"name":"page","in":"query"}],"responses":{"200":{"description":"Example"}}}}}\n}';
function mount(host,initialMode,opts={}){
 let alive=true,mode=initialMode,generation=0,sequence=0,revision=0,worker=null,pending=null,ready=false,epoch=0,draft=false;
 let summary={sources:[],restoredSources:[],totalBytes:0,noteCount:0},notes=[],reviewValue="",reviewRev=-1,reviewEpoch=-1,reviewed=false,exportKind="",transferable=false;
 const registry=opts.registry||[],urls=new Set();
 const make=(p,t,txt)=>{const n=document.createElement(t);if(txt!==undefined)n.textContent=txt;p.append(n);return n};
 const button=(p,label,fn)=>{const b=make(p,"button",label);b.type="button";b.addEventListener("click",fn);return b};
 const field=(p,label,kind="text",value="",choices=[])=>{
  const l=make(p,"label",label),e=make(l,kind==="textarea"?"textarea":kind==="select"?"select":"input");
  if(kind!=="textarea"&&kind!=="select")e.type=kind;
  if(kind==="select")for(const v of choices){const a=Array.isArray(v)?v:[v,v],o=make(e,"option",a[1]);o.value=a[0]}
  if(kind==="checkbox")e.checked=!!value;else if(kind!=="file")e.value=String(value);
  if(kind==="textarea"){e.rows=5;e.maxLength=1048576}
  if(kind==="text")e.maxLength=8192;
  e.setAttribute("aria-label",label);e.autocomplete="off";e.spellcheck=false;e.setAttribute("autocapitalize","off");return e;
 };
 const box=(p,label)=>{const b=make(p,"fieldset");make(b,"legend",label);return b};
 const explain=(p,t)=>{const n=make(p,"p",t);n.className="muted";return n};
 const number=(p,label,value,min,max)=>{const e=field(p,label,"number",value);e.min=String(min);e.max=String(max);e.step="1";return e};
 const optionalNumber=e=>e.value===""?null:Number(e.value);
 const confirm=t=>root.confirm(t);
 host.replaceChildren();host.classList.add("log-workbench","api-workbench");
 make(host,"p","Local construction, analysis and synthetic simulation only. No live HTTP requests, webhook delivery, authentication or command execution. Use fictional or authorised non-sensitive data. Never enter live credentials, access tokens, cookies or customer information.");
 const status=make(host,"p","Initialising local API worker…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const nav=make(host,"div");nav.className="log-mode-nav";
 const modeSelect=field(nav,"API & Integration mode","select",mode,registry.map(t=>[t.apiMode,t.name]));
 modeSelect.addEventListener("change",()=>{const t=registry.find(t=>t.apiMode===modeSelect.value);if(t){if(opts.switchTool)opts.switchTool(t);else setMode(t.apiMode)}modeSelect.value=mode});
 const actions=make(host,"div");actions.className="actions";
 const cancel=button(actions,"Cancel operation",()=>{if(pending&&confirm("Terminate the local worker and discard the entire temporary investigation?"))terminate("Operation cancelled. Temporary investigation discarded; reset to restart.")});
 const reset=button(actions,"Reset investigation",()=>{if(!hasWork()||confirm("Discard all temporary API evidence, notes and output?"))restart()});
 cancel.disabled=true;
 const evidence=make(host,"details");make(evidence,"summary","Shared investigation evidence (local only)");
 explain(evidence,"Import selected local UTF-8 files or paste evidence. JSON/XML/OpenAPI documents: up to 1 MiB each; manual text: up to 2 MiB. Eight sources and 8 MiB combined. No filename or contents sent outside this tab.");
 const sourceKind=field(evidence,"Evidence format","select","json",["json","xml","openapi","manual"]);
 const sourceOrigin=field(evidence,"Evidence origin","select","manual",["manual","imported","synthetic"]);
 const sourceText=field(evidence,"Paste local evidence","textarea","");sourceText.maxLength=2097152;
 const sourceFile=field(evidence,"Choose local evidence file","file");sourceFile.accept=".json,.xml,.txt,application/json,text/xml,text/plain";
 const importButton=button(evidence,"Import local evidence",async()=>{
  if(sourceFile.files?.length&&sourceText.value){status.textContent="Choose either a local file or pasted evidence, not both.";return}
  if(!sourceFile.files?.length&&!sourceText.value){status.textContent="Select a file or paste evidence.";return}
  if(!confirm("Import this authorised evidence into temporary memory? Uncommitted mode fields will be cleared."))return;
  const args={kind:sourceKind.value,origin:sourceOrigin.value};
  if(sourceFile.files?.length){const f=sourceFile.files[0],max=args.kind==="manual"?2097152:1048576;if(f.size>max){status.textContent="Selected file exceeds the supported size.";return}args.blob=f.slice(0,f.size)}
  else args.text=sourceText.value;
  const v=await run("import",args,{refresh:true,show:false});
  if(v){sourceText.value="";sourceFile.value="";draft=false}
 });
 const sourceSummary=make(evidence,"p"),sourceList=make(evidence,"div");sourceList.className="log-sources";
 const content=make(host,"section");
 const result=make(host,"section");result.hidden=true;make(result,"h3","Local result");
 const details=make(result,"div");details.className="api-result-details";
 const output=field(result,"Exact output for review","textarea","");output.rows=12;output.readOnly=true;
 const review=field(result,"I have reviewed the exact output for accuracy, authorisation and confidentiality","checkbox",false);
 const resultActions=make(result,"div");resultActions.className="actions";
 const copy=button(resultActions,"Copy reviewed output",async()=>{
  const text=reviewedOutput();if(!text)return;
  try{await navigator.clipboard.writeText(text);if(alive&&reviewedOutput()===text)status.textContent="Reviewed output copied."}
  catch{if(alive){output.focus();output.select();status.textContent="Clipboard unavailable; copy the selected reviewed text manually."}}
 });
 const download=button(resultActions,"Download reviewed output",()=>{
  const text=reviewedOutput();if(!text||exportKind==="command")return;
  const ext=exportKind==="json"?"json":"txt",u=URL.createObjectURL(new Blob([text],{type:ext==="json"?"application/json":"text/plain;charset=utf-8"}));urls.add(u);
  const a=document.createElement("a");a.href=u;a.download="support-toolbox-api-output."+ext;a.click();setTimeout(()=>{URL.revokeObjectURL(u);urls.delete(u)},1000);
 });
 review.addEventListener("change",()=>{reviewed=review.checked&&!!reviewValue&&reviewRev===revision&&reviewEpoch===epoch&&output.value===reviewValue;updateReview()});
 function updateReview(){copy.disabled=!reviewedOutput();download.disabled=!reviewedOutput()||exportKind==="command";download.hidden=exportKind==="command"}
 function reviewedOutput(){return alive&&!pending&&reviewed&&reviewRev===revision&&reviewEpoch===epoch&&output.value===reviewValue?reviewValue:""}
 function readOutput(){return mode==="investigation"&&transferable?reviewedOutput():""}
 function invalidate(){reviewValue="";reviewRev=-1;reviewEpoch=-1;reviewed=false;exportKind="";transferable=false;review.checked=false;review.disabled=true;output.value="";details.replaceChildren();result.hidden=true;updateReview()}
 function hasWork(){return !!(pending||draft||summary.sources.length||summary.restoredSources.length||summary.noteCount||reviewValue||!result.hidden)}
 function syncBusy(){
  cancel.disabled=!pending;modeSelect.disabled=!!pending||!ready;reset.disabled=false;
  for(const e of [...content.querySelectorAll("input,textarea,select,button"),...evidence.querySelectorAll("input,textarea,select,button")])e.disabled=!!pending||!ready;
  review.disabled=!!pending||!reviewValue;updateReview();
 }
 function terminate(message){
  generation++;ready=false;const p=pending;pending=null;if(p){clearTimeout(p.timer);p.reject(Error("SESSION_CLOSED"))}
  try{worker?.terminate()}catch{}worker=null;summary={sources:[],restoredSources:[],totalBytes:0,noteCount:0};notes=[];draft=false;epoch++;
  sourceText.value="";sourceFile.value="";content.replaceChildren();invalidate();updateSources();syncBusy();
  if(alive)status.textContent=message;
 }
 function request(op,args={}){
  if(!alive||!worker||pending||(!ready&&op!=="init"))return Promise.reject(Error("WORKER_UNAVAILABLE_OR_BUSY"));
  const requestId=++sequence,g=generation,expected=revision;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>terminate("Local processing deadline exceeded. Investigation discarded; reset to restart."),10000);
   pending={requestId,g,expected,op,resolve,reject,timer};syncBusy();
   try{worker.postMessage({v:1,generation:g,requestId,expectedRevision:expected,op,args})}catch{terminate("Worker communication failed. Investigation discarded.")}
  });
 }
 function start(){
  const g=++generation;revision=0;
  try{worker=new Worker(new URL("assets/js/api-worker.js",document.baseURI))}catch{status.textContent="Dedicated local worker unavailable. No main-thread fallback.";syncBusy();return}
  worker.onmessage=({data:m})=>{
   const p=pending;if(!alive||!p||g!==generation||m?.generation!==g||m.requestId!==p.requestId)return;
   const expected=m.type==="result"&&MUTATIONS.has(p.op)?p.expected+1:p.expected;
   if(m.v!==1||!["result","error"].includes(m.type)||!Number.isSafeInteger(m.revision)||m.revision!==expected){terminate("Unexpected worker response. Investigation discarded.");return}
   clearTimeout(p.timer);pending=null;
   if(m.type==="error")p.reject(Error(typeof m.payload?.code==="string"?m.payload.code:"PROCESSING_FAILED"));
   else{if(revision!==m.revision){revision=m.revision;invalidate()}p.resolve(m.payload)}
   syncBusy();
  };
  worker.onerror=worker.onmessageerror=()=>{if(alive&&g===generation)terminate("Local worker failed. Investigation discarded; reset to restart.")};
  request("init").then(s=>{if(!alive||generation!==g)return;summary=s;ready=true;updateSources();renderMode();status.textContent="Local API worker ready.";syncBusy()}).catch(()=>{});
 }
 function restart(){terminate("Resetting local investigation…");start()}
 function updateSources(){
  sourceSummary.textContent=summary.sources.length+" active sources · "+summary.totalBytes+" bytes · "+summary.restoredSources.length+" unresolved restored source summaries · "+summary.noteCount+" notes.";
  sourceList.replaceChildren();
  for(const s of summary.sources){const b=box(sourceList,s.id+" — "+s.kind);explain(b,s.origin+" · "+s.bytes+" bytes · "+s.profile);button(b,"Remove "+s.id,async()=>{if(confirm("Remove this local source? References may become unresolved and mode fields will clear."))await run("remove",{id:s.id},{refresh:true,show:false})})}
  for(const s of summary.restoredSources){const b=box(sourceList,s.id+" — unresolved");explain(b,s.kind+" · original evidence not restored")}
 }
 function addLinks(data){
  const links=[];
  if(data&&typeof data.source==="string"&&REFERENCE_URLS.has(data.source))links.push(["Official reference",data.source]);
  if(Array.isArray(data?.entries))for(const e of data.entries)if(REFERENCE_URLS.has(e.url))links.push([e.name+" — official documentation",e.url]);
  if(links.length){const ul=make(details,"ul");for(const [label,url] of links){const a=make(make(ul,"li"),"a",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer"}}
 }
 function display(data,options={}){
  details.replaceChildren();result.hidden=false;
  let value="",kind="json",meta=null,allow=true,transfer=false;
  if(options.report){value=options.report==="json"?data.json:data.text;kind=options.report==="json"?"json":"text";meta=data.limitations;transfer=options.report==="text"}
  else if(mode==="rest"){value=JSON.stringify(data,null,2);kind="json"}
  else if(mode==="curl"||mode==="powershell"){value=data.text;kind="command";meta=data.warnings}
  else if(mode==="soap"){value=data.text;kind="text";meta={headers:data.headers,origin:data.origin,warnings:data.warnings}}
  else if(mode==="webhook"||mode==="mapping"){value=data.output;kind="json";meta={origin:data.origin,issues:data.issues,limitations:data.limitations}}
  else if(mode==="response"){value=JSON.stringify(data.report,null,2);kind="json";if(data.preview){make(details,"h4","Explicit local preview — not exported");const p=make(details,"pre",JSON.stringify(data.preview,null,2));p.className="api-pre"}}
  else{value=JSON.stringify(data,null,2);kind="json"}
  if(meta){const p=make(details,"pre",JSON.stringify(meta,null,2));p.className="api-pre"}
  if(data?.status&&["pass","fail","unsupported","invalid-schema","invalid-instance"].includes(data.status))make(details,"p","Validation outcome: "+data.status+" — within the selected profile only.");
  addLinks(data);
  output.value=value;reviewValue=allow?value:"";reviewRev=revision;reviewEpoch=epoch;exportKind=kind;transferable=transfer;reviewed=false;review.checked=false;review.disabled=!reviewValue;updateReview();
 }
 async function refresh(){
  summary=await request("status");
  if(mode==="investigation")notes=await request("notes");
  updateSources();draft=false;renderMode();
 }
 async function run(op,args={},options={}){
  const g=generation,e=epoch;invalidate();status.textContent="Processing locally…";
  try{
   const data=await request(op,args);
   if(!alive||generation!==g||epoch!==e)return null;
   if(options.refresh)await refresh();
   if(!alive||generation!==g||epoch!==e)return null;
   if(options.show!==false)display(data,options);
   status.textContent="Completed locally. Review limitations and exact output before using it.";syncBusy();return data;
  }catch(error){if(alive&&generation===g&&epoch===e){status.textContent="Unable to process: "+(/^[A-Z_0-9]+$/.test(error.message||"")?error.message:"PROCESSING_FAILED")+". Check the supported input profile.";syncBusy()}return null}
 }
 function textSource(p,label,value="",kinds=null){
  const b=box(p,label),choices=[["","Paste text"],...summary.sources.filter(s=>!kinds||kinds.includes(s.kind)).map(s=>[s.id,s.id+" — "+s.kind])];
  const source=field(b,label+" source","select","",choices),t=field(b,label,"textarea",value);
  function visibility(){t.hidden=!!source.value;t.parentElement.hidden=!!source.value}
  source.addEventListener("change",visibility);visibility();
  return ()=>source.value?{sourceId:source.value}:t.value;
 }
 function pairs(p,label,initial=[]){
  const b=box(p,label),rows=make(b,"div"),values=[];rows.className="api-pairs";
  function addRow(a="",v=""){
   if(values.length>=200){status.textContent="Pair limit reached.";return}
   const row=make(rows,"div");row.className="api-pair-row";
   const n=field(row,label+" name "+(values.length+1),"text",a),val=field(row,label+" value "+(values.length+1),"text",v);
   const entry={n,val,row};values.push(entry);
   button(row,"Remove pair",()=>{row.remove();values.splice(values.indexOf(entry),1);draft=true;invalidate()});
  }
  for(const [a,v] of initial)addRow(a,v);
  button(b,"Add pair",()=>{addRow();draft=true;invalidate()});
  return ()=>values.filter(x=>x.n.value!==""||x.val.value!=="").map(x=>[x.n.value,x.val.value]);
 }
 function requestForm(p){
  const b=box(p,"Request configuration");
  const method=field(b,"HTTP method","select","GET",METHODS),url=field(b,"Canonical HTTP(S) endpoint without query or fragment","text","https://api.example.test/v1/items");
  explain(b,"Use a canonical absolute HTTP(S) URL. Enter query parameters separately. All methods can have effects if executed elsewhere.");
  const queryPairs=pairs(b,"Query parameters",[["page","1"]]),headerPairs=pairs(b,"Request headers",[["Accept","application/json"]]);
  const bodyKind=field(b,"Body type","select","none",["none","text","json","xml","form"]);
  const bodyText=textSource(b,"Request body","",["json","xml","manual"]);
  const auth=field(b,"Authentication reference (no credential entry)","select","none",AUTH);
  return ()=>({method:method.value,url:url.value,queryPairs:queryPairs(),headerPairs:headerPairs(),bodyKind:bodyKind.value,bodyText:bodyText(),authPlaceholder:auth.value});
 }
 function responseForm(p,label,body=JSON_EXAMPLE){
  const b=box(p,label),code=number(b,label+" HTTP status (blank = unknown)",200,100,599),origin=field(b,label+" evidence origin","select","synthetic",["synthetic","manual","imported"]);
  const headers=pairs(b,label+" headers",[["Content-Type","application/json"]]),kind=field(b,label+" body type","select","json",["none","text","json","xml"]),text=textSource(b,label+" body",body,["json","xml","manual"]);
  const timing=number(b,label+" reported milliseconds (optional)","",0,86400000),basis=field(b,label+" reported timing basis","select","reported-total",["reported-total","reported-server","reported-other"]);
  return ()=>({status:optionalNumber(code),headers:headers(),bodyKind:kind.value,bodyText:text(),origin:origin.value,reportedTiming:timing.value===""?null:{milliseconds:Number(timing.value),basis:basis.value}});
 }
 function invoke(p,label,op,args,options={}){button(p,label,()=>{try{run(op,args(),options)}catch{status.textContent="Check the supplied input fields."}})}
 function noteForm(p,existing=null){
  const b=box(p,existing?"Edit "+existing.id:"Add observation or hypothesis");
  const kind=field(b,"Note classification","select",existing?.kind||"observation",["observation","hypothesis"]),text=field(b,"Note text (local; avoid identifiers)","textarea",existing?.text||"");text.maxLength=4096;
  const privateFlag=field(b,"Private note — excluded from reports","checkbox",existing?.private||false);
  const refs=[],selected=new Set(existing?.references.map(v=>v.id)||[]);
  const ids=[...new Set([...summary.sources.map(s=>s.id),...summary.restoredSources.map(s=>s.id),...selected])];
  if(ids.length){explain(b,"Evidence references (unresolved originals are marked).");for(const id of ids){const check=field(b,"Reference "+id+(summary.sources.some(s=>s.id===id)?"":" (unresolved)"),"checkbox",selected.has(id));refs.push([id,check])}}
  button(b,existing?"Update note":"Add note",()=>run(existing?"note-update":"note-add",{...(existing?{id:existing.id}:{}),kind:kind.value,text:text.value,private:privateFlag.checked,references:refs.filter(([,c])=>c.checked).map(([id])=>id)},{refresh:true,show:false}));
 }
 function investigationMode(){
  explain(content,"Notes stay in this temporary session. Private notes and unselected notes are excluded from reports. Original evidence is never recovered from a snapshot.");
  noteForm(content);
  const selections=[];
  for(const n of notes){
   const b=box(content,n.id+" — "+n.kind+(n.private?" (private)":""));make(b,"p",n.text);explain(b,n.references.map(r=>r.id+(r.resolved?"":" (unresolved)")).join(", ")||"No evidence references");
   if(!n.private)selections.push([n.id,field(b,"Include "+n.id+" in reviewed report","checkbox",false)]);
   button(b,"Edit note",()=>{if(b.querySelector("fieldset"))return;noteForm(b,n);draft=true;invalidate()});
   button(b,"Remove "+n.id,()=>{if(confirm("Remove this note?"))run("note-remove",{id:n.id},{refresh:true,show:false})});
  }
  const report=box(content,"Prepare reviewed output");
  explain(report,"Default report includes only source summaries. Select specific non-private notes above to include them. Review the exact output for residual sensitivity.");
  const selected=()=>selections.filter(([,c])=>c.checked).map(([id])=>id);
  invoke(report,"Prepare text report","prepare-report",()=>({selected:selected()}),{report:"text"});
  invoke(report,"Prepare JSON snapshot","prepare-report",()=>({selected:selected()}),{report:"json"});
  const restore=box(content,"Restore minimised snapshot");
  explain(restore,"Restore only when no original sources are active. This replaces notes; source references remain unresolved.");
  const t=field(restore,"Snapshot JSON","textarea","");t.maxLength=524288;
  const file=field(restore,"Choose local snapshot","file");file.accept=".json,application/json";
  button(restore,"Restore snapshot",()=>{if(file.files?.length&&t.value){status.textContent="Choose a file or pasted snapshot, not both.";return}if(!confirm("Replace the current investigation notes with this minimised snapshot?"))return;const f=file.files?.[0];if(f&&f.size>524288){status.textContent="Snapshot exceeds 512 KiB.";return}run("restore",f?{blob:f.slice(0,f.size)}:{text:t.value},{refresh:true,show:false})});
 }
 function renderMode(){
  content.replaceChildren();const meta=registry.find(t=>t.apiMode===mode);make(content,"h3",meta?.name||"API & Integration");
  if(meta?.description)explain(content,meta.description);
  switch(mode){
   case "rest":{const a=requestForm(content);invoke(content,"Preview request locally","request",a);break}
   case "headers":{const p=pairs(content,"Request headers",[["Accept","application/json"]]);invoke(content,"Inspect headers","headers",()=>({pairs:p()}));break}
   case "query":{const p=pairs(content,"Ordered query parameters",[["q","example value"],["page","1"]]),m=field(content,"Encoding mode","select","query",["query","form"]);invoke(content,"Build parameters","query",()=>({pairs:p(),mode:m.value}));break}
   case "auth-config":{const a=field(content,"Authentication configuration","select","none",AUTH);invoke(content,"Inspect configuration","authentication",()=>({mode:a.value}));break}
   case "soap":{
    const v=field(content,"SOAP version","select","1.1",["1.1","1.2"]),ns=field(content,"Namespace URI","text","urn:example:service"),action=field(content,"Action identifier","text","urn:example:find"),operation=field(content,"Operation name","text","Find"),p=pairs(content,"Synthetic element fields",[["Name","Example"]]);
    invoke(content,"Build synthetic SOAP envelope","soap",()=>({version:v.value,namespace:ns.value,action:action.value,operation:operation.value,fields:p()}));break}
   case "curl":case "powershell":{
    const profile=field(content,"Command profile","select",mode==="curl"?"posix-curl":"powershell-7-template",mode==="curl"?[["posix-curl","POSIX curl"],["powershell-curl-template","PowerShell curl.exe — fictional template"]]:[["powershell-5.1-template","Windows PowerShell 5.1 — fictional template"],["powershell-7-template","PowerShell 7.x — fictional template"]]);
    explain(content,"Review-only text. Windows profiles currently show fictional templates, not interpolated request data. No executable downloads or execution.");
    const a=requestForm(content);invoke(content,"Generate review-only command","command",()=>({request:a(),profile:profile.value}));break}
   case "webhook":{
    const e=field(content,"Fictional event type","text","order.created"),id=field(content,"Fictional event ID","text","example-1"),t=field(content,"Explicit UTC timestamp","text","2026-12-05T08:00:00Z"),p=textSource(content,"Fictional JSON payload",JSON_EXAMPLE,["json"]);
    invoke(content,"Build synthetic webhook payload","webhook",()=>({eventType:e.value,id:id.value,timestamp:t.value,payload:p()}));break}
   case "response":{
    const a=responseForm(content,"Response");const reveal=field(content,"Reveal bounded local payload and selected header preview (not exported)","checkbox",false);
    button(content,"Inspect supplied response",()=>{if(!reveal.checked||confirm("Reveal potentially sensitive local preview? Review before sharing; preview is not included in the report."))run("response",{response:a(),reveal:reveal.checked})});break}
   case "compare-response":{const a=responseForm(content,"Response A"),b=responseForm(content,"Response B",'{"id":1001,"name":"Changed fictional item"}');invoke(content,"Compare supplied responses","compare-response",()=>({a:a(),b:b()}));break}
   case "http-status":{const c=number(content,"HTTP status code",400,100,599);invoke(content,"Inspect status","http-status",()=>({code:Number(c.value)}));break}
   case "error-response":{const a=responseForm(content,"Error response",'{"status":400,"title":"Fictional bad request","code":"EXAMPLE"}');invoke(content,"Inspect error response","error-response",a);break}
   case "pagination":{
    const page=number(content,"Page number (optional)",1,0,1000000000),offset=number(content,"Offset (optional)",0,0,1000000000),limit=number(content,"Limit (optional)",25,0,1000000000),total=number(content,"Reported total (optional)","",0,1000000000);
    const cursor=field(content,"Fictional opaque cursor (optional)","text",""),link=field(content,"Selected Link header (optional)","textarea",'<https://api.example.test/items?page=2>; rel="next"');
    invoke(content,"Inspect pagination evidence","pagination",()=>({page:page.value||null,offset:offset.value||null,limit:limit.value||null,total:total.value||null,cursor:cursor.value,link:link.value}));break}
   case "retry":{
    const c=number(content,"Reported HTTP status",429,100,599),a=field(content,"Retry-After value","text","60"),t=field(content,"Explicit reference UTC (for HTTP-date)","text","2026-12-05T08:00:00Z"),l=number(content,"Reported quota limit (optional)","",0,1000000000),r=number(content,"Reported quota remaining (optional)","",0,1000000000);
    invoke(content,"Interpret retry evidence","retry",()=>({status:optionalNumber(c),retryAfter:a.value,referenceUtc:t.value,quotaLimit:l.value||null,quotaRemaining:r.value||null}));break}
   case "json-schema":case "xsd":{
    const isJson=mode==="json-schema";explain(content,"Restricted supported profile only. Unknown assertions, constructs or references withhold a verdict; not full standards conformance.");
    const s=textSource(content,"Schema",isJson?SCHEMA_EXAMPLE:XSD_EXAMPLE,[isJson?"json":"xml"]),i=textSource(content,"Instance",isJson?JSON_EXAMPLE:"<Order><Id>1001</Id><Ready>true</Ready></Order>",[isJson?"json":"xml"]);
    invoke(content,"Validate supported profile",mode,()=>({schema:s(),instance:i()}));break}
   case "mapping":{
    const s=textSource(content,"Source JSON",JSON_EXAMPLE,["json"]),m=field(content,"Literal mapping definitions (JSON path arrays)","textarea",'[{"from":["id"],"to":["item","id"]},{"from":["name"],"to":["item","name"]}]');m.maxLength=65536;
    explain(content,"Use string property names and integer array indices; no expressions. Missing values are reported, null is preserved.");
    invoke(content,"Preview mapped JSON","mapping",()=>({source:s(),mappings:m.value}));break}
   case "content-type":{
    const v=field(content,"Declared Content-Type","text","application/json; charset=utf-8"),k=field(content,"Selected body kind","select","json",["none","text","json","xml"]),t=textSource(content,"Supplied body",JSON_EXAMPLE,["json","xml","manual"]);
    invoke(content,"Inspect content type","content-type",()=>({value:v.value,bodyKind:k.value,bodyText:t()}));break}
   case "contract":{const a=textSource(content,"OpenAPI document A",SPEC_EXAMPLE,["json","openapi"]),b=textSource(content,"OpenAPI document B",SPEC_EXAMPLE.replace('"200"','"201"'),["json","openapi"]);invoke(content,"Compare selected contract metadata","contract",()=>({a:a(),b:b()}));break}
   case "openapi":{const t=textSource(content,"OpenAPI JSON document",SPEC_EXAMPLE,["json","openapi"]),o=number(content,"Endpoint offset",0,0,1000),n=number(content,"Endpoints per page",50,1,200);invoke(content,"View endpoint catalogue","openapi",()=>({text:t(),offset:Number(o.value),pageSize:Number(n.value)}));break}
   case "auth-reference":{const a=field(content,"Authentication concept","select","bearer",["basic","bearer","api-key","oauth2"]);invoke(content,"View authentication guidance","auth-reference",()=>({id:a.value}));break}
   case "directory":{explain(content,"Official publisher documentation only. External tools may transmit sensitive data or change state; use organisationally approved configurations.");invoke(content,"View reviewed external references","directory",()=>({}));break}
   case "mock":{const s=number(content,"Fictional response status",200,100,599),seed=number(content,"Deterministic example seed",42,0,999999),count=number(content,"Number of fictional items",3,0,100);invoke(content,"Generate fictional response","mock",()=>({status:Number(s.value),seed:Number(seed.value),count:Number(count.value)}));break}
   case "simulate":{const a=field(content,"Fictional event sequence JSON","textarea",'[{"id":"example-1","eventType":"order.created","timestamp":"2026-12-05T08:00:01Z","outcome":"success"},{"id":"example-1","eventType":"order.created","timestamp":"2026-12-05T08:00:00Z","outcome":"failure"}]');a.maxLength=65536;explain(content,"Up to 100 fictional events; outcomes are supplied, not measured. No delivery or scheduling.");invoke(content,"Simulate local event sequence","simulate",()=>({events:a.value}));break}
   case "workflow":{const a=field(content,"Investigation scenario","select","bad-request",SCENARIOS);invoke(content,"Show guided checks","workflow",()=>({id:a.value}));break}
   case "investigation":investigationMode();break;
   default:explain(content,"Unsupported API mode.");
  }
  const links=make(content,"div");links.className="actions";
  for(const [label,id] of [["Open existing JWT Inspector","jwt-inspector"],["Open HTTP Header Analyser","http-header-analyser"],["Open JSON Formatter","json-formatter-and-validator"],["Open HAR Timeline Workbench","har-timeline-workbench"]]){
   const t=opts.allRegistry?.find(x=>x.id===id);
   if(t)button(links,label,()=>{if(!hasWork()||confirm("Leave this API session and discard its temporary evidence?"))opts.switchTool(t)});
  }
  syncBusy();
 }
 async function setModeAsync(next){if(mode==="investigation"){try{notes=await request("notes")}catch{status.textContent="Unable to load local notes.";return}}if(alive&&mode===next)renderMode()}
 function setMode(next){
  if(!alive||pending||!registry.some(t=>t.apiMode===next))return false;
  if(next===mode)return true;
  if((draft||reviewValue)&&!confirm("Switch mode and discard uncommitted input/output? Shared imported evidence and notes stay in this session."))return false;
  epoch++;mode=next;modeSelect.value=mode;draft=false;invalidate();content.replaceChildren();setModeAsync(next);return true;
 }
 function touch(){draft=true;invalidate()}
 content.addEventListener("input",touch);content.addEventListener("change",touch);
 evidence.addEventListener("input",touch);evidence.addEventListener("change",touch);
 function destroy(){if(!alive)return;alive=false;terminate("");for(const u of urls)URL.revokeObjectURL(u);urls.clear();host.classList.remove("log-workbench","api-workbench");host.replaceChildren()}
 start();return {apiSession:true,setMode,hasWork,readOutput,destroy};
}
root.toolboxApiUI=Object.freeze({mount});
})(window);
