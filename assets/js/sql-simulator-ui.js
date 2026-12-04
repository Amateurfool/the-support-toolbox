"use strict";
(function(root){
 const S=root.toolboxSQLSimulator;
 const examples={
 rental:{label:"Vehicle rental — missing customer bookings",query:{from:{name:"Customers",alias:"c"},columns:["c.ID","c.Name","b.ID"],joins:[{type:"LEFT",table:{name:"Bookings",alias:"b"},on:[{left:"c.ID",right:"b.CustomerID"}]}],where:{kind:"predicate",column:"b.ID",operator:"IS NULL"}}},
 service:{label:"Service desk — ticket counts by priority",query:{from:{name:"Tickets"},columns:["Priority",{column:"*",aggregate:"COUNT",alias:"Total"}],groupBy:["Priority"],orderBy:[{column:"Total",direction:"DESC"}]}},
 inventory:{label:"Inventory — products missing a supplier",query:{from:{name:"Products",alias:"p"},columns:["p.ID","p.Name","s.ID"],joins:[{type:"LEFT",table:{name:"Suppliers",alias:"s"},on:[{left:"p.SupplierID",right:"s.ID"}]}],where:{kind:"predicate",column:"s.ID",operator:"IS NULL"}}}
 };
 function mount(host,options={}){
  host.replaceChildren();let alive=true,revision=0,report="";
  const make=(parent,tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e};
  const warn=(parent)=>{const block=make(parent,"section");block.className="sql-simulation-warning";block.setAttribute("aria-label","Simulation limitations");block.style.border="2px solid currentColor";block.style.padding="0.8rem";block.style.marginBlock="0.7rem";make(block,"strong","SIMULATION ONLY — No SQL is executed.");make(block,"p",S.warning);make(block,"p",S.model);return block};
  const field=(parent,label,kind,choices=[])=>{const l=make(parent,"label"),span=make(l,"span",label),e=make(l,kind);e.setAttribute("aria-label",label);if(kind==="select")for(const [id,name] of choices){const o=make(e,"option",name);o.value=id}else{e.autocomplete="off";e.spellcheck=false}return e};
  const button=(parent,label,action)=>{const b=make(parent,"button",label);b.type="button";b.addEventListener("click",action);return b};
  warn(host);
  make(host,"p","Choose a fictional dataset and sample investigation. Edit the structured query definition and enter fictional binding values in parameter order. Pasted SQL is not accepted. Dialect selection affects generated SQL only, never simulation semantics.");
  const controls=make(host,"div");controls.className="sql-controls";
  const fixture=field(controls,"Synthetic dataset","select",[...Object.entries(examples).map(([k,v])=>[k,v.label]),["generated","Generated synthetic table (test_data)"]]);
  const dialect=field(controls,"Generated SQL dialect","select",[["sqlserver","SQL Server"],["mysql","MySQL"],["postgres","PostgreSQL"],["sqlite","SQLite"]]);
  const available=make(host,"section");make(available,"h3","Synthetic dataset schema");
  const schema=make(available,"ul");
  let generator=options.generator??{count:10,seed:42,columns:[{name:"id",kind:"sequence"},{name:"status",kind:"status"}]};
  const generatorInput=field(available,"Synthetic generator definition JSON","textarea");generatorInput.maxLength=20000;generatorInput.value=JSON.stringify(generator,null,2);generatorInput.closest("label").hidden=true;
  const panels=make(host,"div");panels.className="workbench-panels";
  const inputs=make(panels,"div"),outputs=make(panels,"div");
  const config=field(inputs,"Structured query JSON","textarea");config.maxLength=50000;
  const values=field(inputs,"Fictional parameter values JSON array","textarea");values.maxLength=30000;
  make(inputs,"p","Example: [1, \"Open\", null]. Values are separate from the generated SQL. Do not enter customer or company records.");
  const resultArea=make(outputs,"section");resultArea.hidden=true;
  const output=field(resultArea,"Simulation report (includes warnings)","textarea");output.readOnly=true;
  const reportView=make(host,"section");reportView.hidden=true;
  const status=make(host,"p");status.setAttribute("role","status");
  const actions=make(host,"div");actions.className="actions";
  function invalidate(){revision++;report="";output.value="";resultArea.hidden=reportView.hidden=true;reportView.replaceChildren();status.textContent=""}
  function getGenerator(){if(generatorInput.value.length>20000)throw Error("Generator limit");return JSON.parse(generatorInput.value)}
  function schemaView(){schema.replaceChildren();generatorInput.closest("label").hidden=fixture.value!=="generated";try{for(const [name,t] of Object.entries(S.dataset(fixture.value,fixture.value==="generated"?getGenerator():undefined)))make(schema,"li",name+": "+t.columns.join(", ")+" ("+t.rows.length+" fictional rows)")}catch{make(schema,"li","Invalid or unsupported synthetic generator definition.")}}
  function loadExample(){config.value=JSON.stringify(fixture.value==="generated"?{from:{name:"test_data"},columns:["*"]}:examples[fixture.value].query,null,2);values.value="[]";schemaView();invalidate()}
  for(const e of [config,values])e.addEventListener("input",invalidate);
  generatorInput.addEventListener("input",()=>{schemaView();invalidate()});
  dialect.addEventListener("change",invalidate);
  fixture.addEventListener("change",()=>{schemaView();invalidate();status.textContent="Dataset changed. Load its example or edit the structured query."});
  function table(parent,headers,rows){
   const wrap=make(parent,"div");wrap.style.overflowX="auto";wrap.style.maxWidth="100%";const t=make(wrap,"table"),head=make(t,"thead"),tr=make(head,"tr");
   for(const h of headers){const th=make(tr,"th",h);th.scope="col";th.style.overflowWrap="anywhere"}
   const body=make(t,"tbody");
   for(const row of rows){const line=make(body,"tr");for(const value of row){const td=make(line,"td",value===null?"NULL":String(value));td.style.overflowWrap="anywhere"}}
  }
  button(actions,"Load dataset example",loadExample);
  button(actions,"Simulate query",()=>{
   invalidate();
   try{
    if(config.value.length>50000||values.value.length>30000)throw Error("Input limit");
    const parsed=JSON.parse(config.value),bindings=JSON.parse(values.value);
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)||Object.hasOwn(parsed,"dialect")&&parsed.dialect!==dialect.value)throw Error("Invalid or conflicting structured definition");
    const r=S.simulate({...parsed,dialect:dialect.value},fixture.value,bindings,fixture.value==="generated"?getGenerator():undefined);
    report=JSON.stringify(r,null,2);if(report.length>350000)throw Error("Report size limit");
    output.value=report;resultArea.hidden=reportView.hidden=false;
    warn(reportView);make(reportView,"h3","Simulated results — "+r.rows.length+" rows");
    table(reportView,r.columns,r.rows.slice(0,100));
    if(r.rows.length>100)make(reportView,"p","First 100 simulated rows displayed; complete bounded results in the simulation report.");
    make(reportView,"h3","Logical query walkthrough — not an execution plan");
    table(reportView,["Logical stage","Simulated row count"],r.stages.map(s=>[s.stage,s.rows]));
    make(reportView,"h3","Illustrative generated SQL — not executed or validated");
    make(reportView,"p",S.warning);const pre=make(reportView,"pre","-- SIMULATION ONLY: review-only SQL template; not executed or database validated.\n"+r.sql);pre.style.whiteSpace="pre-wrap";pre.style.overflowWrap="anywhere";
    make(reportView,"p","Parameter values are listed in the full simulation report, not interpolated into SQL.");
    status.textContent="Simulation completed — synthetic results only, not database validation.";
   }catch{invalidate();status.textContent="Simulation refused. Check supported structured fields, names, binding types, operations and limits. No SQL is executed."}
  });
  button(actions,"Copy simulation report",async()=>{
   if(!report){status.textContent="Simulate a supported query first.";return}
   const run=revision;try{await navigator.clipboard.writeText(report);if(alive&&run===revision)status.textContent="Simulation report copied with warnings."}
   catch{if(alive&&run===revision){output.focus();output.select();status.textContent="Copy the selected simulation report manually; warnings are included."}}
  });
  button(actions,"Export simulation report",()=>{
   if(!report){status.textContent="Simulate a supported query first.";return}
   const url=URL.createObjectURL(new Blob([report],{type:"application/json;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="synthetic-query-simulation-report.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  });
  button(actions,"Reset",()=>{fixture.selectedIndex=0;dialect.selectedIndex=0;generatorInput.value=JSON.stringify({count:10,seed:42,columns:[{name:"id",kind:"sequence"},{name:"status",kind:"status"}]},null,2);loadExample()});
  if(options.generator){fixture.value="generated";loadExample()}
  else if(options.query){loadExample();dialect.value=options.query.dialect??"sqlserver";config.value=JSON.stringify(options.query,null,2);values.value="[]";status.textContent="Structured query received. Select the matching fictional dataset and enter bindings; simulate manually."}
  else loadExample();
  return Object.freeze({readOutput:()=>alive?report:"",acceptInput(){throw Error("Only explicit structured simulation input is supported; no SQL transfers")},destroy(){if(!alive)return;alive=false;invalidate();config.value=values.value="";host.replaceChildren()}});
 }
 root.toolboxSQLSimulatorUI=Object.freeze({mount});
})(window);
