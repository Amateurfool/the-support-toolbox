"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),originPath="/tests/fixtures/sql-preview.html";
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css"};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);
 if(!file.startsWith(root+path.sep)||!mime[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
 res.writeHead(200,{"Content-Type":mime[path.extname(file)],"Cache-Control":"no-store"});fs.createReadStream(file).pipe(res);
});
let passed=0,failed=0;
async function check(name,fn){try{await fn();passed++;console.log("PASS "+name)}catch(e){failed++;console.error("FAIL "+name+": "+e.stack)}}
async function main(){
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:"block"}),page=await context.newPage(),errors=[],external=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(!r.url().startsWith(origin+"/"))external.push(r.url())});
 await page.goto(origin+originPath);page.setDefaultTimeout(5000);const mode=id=>page.locator("#mode").selectOption(id),f=(label)=>page.getByLabel(label,{exact:true}),click=name=>page.getByRole("button",{name,exact:true}).click(),output=()=>f("Output").inputValue();
 await check("visual SELECT fields, parameter separation and stale output invalidation",async()=>{
  await f("Table or schema.table").fill("dbo.Bookings");await f("Alias (optional)").fill("b");await f("Columns (comma separated)").fill("b.ID,b.Status");
  await page.getByRole("button",{name:"Add condition",exact:true}).first().click();await f("Column").fill("b.ID");await f("Parameter type").selectOption("integer");
  await f("Row limit (optional)").fill("10");await click("Process");
  assert.equal(await output(),"SELECT TOP (10) [b].[ID], [b].[Status]\nFROM [dbo].[Bookings] AS [b]\nWHERE [b].[ID] = @p1;");
  assert.match(await f("Parameter definitions (bind separately)").inputValue(),/@p1/);
  await f("Row limit (optional)").fill("20");assert.equal(await output(),"");assert.equal(await f("Parameter definitions (bind separately)").isVisible(),false);
  await click("Reset");assert.equal(await f("Columns (comma separated)").inputValue(),"*");assert.equal(await f("Column").count(),0);
 });
 await check("structured CTE query mode",async()=>{
  await f("Construction mode").selectOption("structured");
  await f("Structured query JSON").fill(JSON.stringify({from:{name:"recent"},columns:["id"],ctes:[{name:"recent",query:{from:{name:"t"},columns:["id"]}}]}));await click("Process");
  assert.match(await output(),/^WITH \[recent\] AS/);
 });
 await check("JOIN visual controls",async()=>{
  await mode("join");await f("Table or schema.table").fill("dbo.t");await f("Alias (optional)").fill("a");
  await click("Add join");await f("Join type").selectOption("LEFT");await f("Joined table").fill("dbo.u");await f("Joined alias (optional)").fill("b");await f("Left column").fill("a.id");await f("Right column").fill("b.id");await click("Process");
  assert.match(await output(),/LEFT JOIN \[dbo\]\.\[u\] AS \[b\] ON \[a\]\.\[id\] = \[b\]\.\[id\]/);
  await click("Remove join");assert.equal(await output(),"");
 });
 await check("WHERE visual rows and PostgreSQL placeholders",async()=>{
  await mode("where");await f("Database dialect").selectOption("postgres");await click("Add condition");await f("Column").fill("id");await f("Operator").selectOption("IN");await f("IN parameter count (if applicable)").fill("2");await click("Process");assert.equal(await output(),'WHERE "id" IN ($1, $2)');
 });
 await check("date mode, reset and invalid input",async()=>{
  await mode("date");await f("Database dialect").selectOption("sqlite");await click("Process");assert.equal(await output(),"datetime(CURRENT_TIMESTAMP, '-7 day')");
  await f("Signed amount").fill("1.2");await click("Process");assert.equal(await output(),"");await click("Reset");assert.equal(await f("Signed amount").inputValue(),"-7");
 });
 await check("formatter, explain and safety modes",async()=>{
  await mode("format");await f("SQL input").fill("select id from t where id=1");await click("Process");assert.equal(await output(),"select id\nfrom t\nwhere id=1");
  await mode("explain");assert.equal(await f("SQL input").inputValue(),"");await f("SQL input").fill("SELECT id FROM t");await click("Process");assert.match(await output(),/retrieval/);
  await mode("safety");await f("SQL input").fill("DELETE FROM t");await click("Process");assert.match(await output(),/unrestricted/);
 });
 await check("comparison and restricted preview",async()=>{
  await mode("compare");await f("SQL input").fill("SELECT  1");await f("Second SQL input").fill("SELECT 1");await f("Comparison mode").selectOption("horizontal-space");await click("Process");assert.equal(JSON.parse(await output()).identical,true);
  await mode("preview");assert.equal(await f("Database dialect").isDisabled(),true);await f("SQL input").fill("UPDATE t SET status=@s WHERE id=@id");await click("Process");assert.equal(await output(),"SELECT *\nFROM [t]\nWHERE [id] = @id;");
 });
 await check("hostile configuration not executed, malformed input clears output",async()=>{
  await mode("query");await f("Construction mode").selectOption("structured");await f("Structured query JSON").fill('{"from":{"name":"<img src=x onerror=alert(1)>"},"columns":["id"]}');await click("Process");assert.equal(await output(),"");assert.equal(await page.locator("#fixture img").count(),0);
 });
 await check("session-only controller lifecycle and local processing",async()=>{
  await mode("safety");await f("SQL input").fill("SELECT 'private-test-marker'");await click("Process");await mode("format");assert.equal(await f("SQL input").inputValue(),"");assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 });
 await check("INSERT visual template and metadata",async()=>{
  await mode("insert");await f("Table or schema.table").fill("dbo.Bookings");await click("Add column");await f("Column name").fill("ID");await f("Column type").selectOption("integer");await f("Number of rows").fill("2");await click("Process");assert.equal(await output(),"INSERT INTO [dbo].[Bookings] ([ID])\nVALUES (@p1),\n       (@p2);");assert.equal(JSON.parse(await f("Parameter definitions (bind separately)").inputValue()).length,2);
 });
 await check("UPDATE requires filter and separate preview mapping",async()=>{
  await mode("update");await f("Table or schema.table").fill("t");await click("Add assignment");await f("Assignment name").fill("status");await click("Process");assert.equal(await output(),"");await click("Add condition");await f("Condition name").fill("id");await f("Condition type").selectOption("integer");await click("Process");assert.match(await output(),/WHERE \[id\] = @p2/);assert.match(await f("Review-only SELECT preview").inputValue(),/WHERE \[id\] = @p1/);assert.equal(JSON.parse(await f("Preview parameter mapping").inputValue())[0].originalOrdinal,2);await f("Condition name").fill("tenant");assert.equal(await f("Review-only SELECT preview").isVisible(),false);
 });
 await check("IN list, table and index builders",async()=>{
  await mode("in-list");await f("Database dialect").selectOption("postgres");await f("Column (optional)").fill("id");await click("Process");assert.equal(await output(),'"id" IN ($1, $2, $3)');
  await mode("table");await f("Table or schema.table").fill("t");await click("Add column");await f("Column name").fill("id");await f("Primary key columns (comma separated)").fill("id");await click("Process");assert.match(await output(),/PRIMARY KEY \(\[id\]\)/);
  await mode("index");await f("Table or schema.table").fill("t");await f("Index name").fill("ix_t");await f("Ascending keys (comma separated)").fill("id");await click("Process");assert.match(await output(),/CREATE INDEX \[ix_t\] ON \[t\] \(\[id\] ASC\)/);
 });
 await check("procedure and rollback defaults",async()=>{
  await mode("procedure");await f("Procedure name").fill("dbo.p");await click("Add parameter");await f("Parameter name").fill("id");await click("Process");assert.match(await output(),/@id INT/);assert.equal(await f("Database dialect").isDisabled(),true);
  await mode("transaction");await click("Process");assert.match(await output(),/ROLLBACK;$/);await f("Transaction ending").selectOption("commit");await click("Process");assert.match(await output(),/COMMIT;$/);
 });
 await check("type, reference and conversion modes",async()=>{
  await mode("types");await f("Search reference").fill("decimal");await click("Process");assert.ok(JSON.parse(await output()).some(x=>x.name==="decimal"));
  await mode("reference");await f("Search reference").fill("duplicates");await click("Process");assert.ok(JSON.parse(await output()).some(x=>x.name==="Find duplicates"));
  await mode("convert");await f("Conversion mode").selectOption("timestamp");await f("Conversion input").fill("GETDATE()");await click("Process");assert.equal(await output(),"CURRENT_TIMESTAMP");await f("Conversion input").fill("SELECT GETDATE()");await click("Process");assert.equal(await output(),"");
 });
 await check("script mode local processing and lifecycle",async()=>{
  await mode("format");assert.equal(await f("SQL input").inputValue(),"");assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 });
 await check("Showplan native XML parsing and operator hierarchy",async()=>{
  await mode("plan");
  const xml='<?xml version="1.0"?><ShowPlanXML xmlns="http://schemas.microsoft.com/sqlserver/2004/07/showplan"><BatchSequence><Batch><Statements><StmtSimple StatementType="SELECT" StatementText="private-marker" StatementSubTreeCost="0.7"><QueryPlan><RelOp NodeId="0" PhysicalOp="Nested Loops" EstimateRows="10"><NestedLoops><RelOp NodeId="1" PhysicalOp="Index Seek" EstimateRows="1"><RunTimeInformation><RunTimeCountersPerThread ActualRows="4" ActualExecutions="2"/><RunTimeCountersPerThread ActualRows="6" ActualExecutions="3"/></RunTimeInformation><IndexScan><Object Table="[Bookings]"/></IndexScan></RelOp></NestedLoops></RelOp><MissingIndexes><MissingIndex Table="[Bookings]"/></MissingIndexes></QueryPlan></StmtSimple></Statements></Batch></BatchSequence></ShowPlanXML>';
  await f("Showplan XML").fill(xml);await click("Process");const p=JSON.parse(await output());assert.equal(p.operators.length,2);assert.equal(p.operators[1].parentOperator,1);assert.equal(p.operators[1].actualRows,10);assert.equal(p.operators[1].actualExecutions,5);assert.equal(p.missingIndexes.length,1);assert.ok(!(await output()).includes("private-marker"));assert.ok(await page.getByRole("heading",{name:"Relational operators"}).isVisible());assert.ok(await page.getByRole("heading",{name:"Saved operator hierarchy"}).isVisible());assert.equal(await page.locator('#fixture [data-operator="1"] [data-operator="2"]').count(),1);
  await f("Import .sqlplan or XML").setInputFiles({name:"sample.sqlplan",mimeType:"application/xml",buffer:Buffer.from(xml)});await page.waitForFunction(()=>document.querySelector('#fixture [role="status"]').textContent==="File imported locally.");await click("Process");assert.equal(JSON.parse(await output()).operators.length,2);
 });
 await check("Showplan local import supports UTF-16 BOM",async()=>{
  await mode("plan");const xml='<?xml version="1.0" encoding="utf-16"?><ShowPlanXML xmlns="http://schemas.microsoft.com/sqlserver/2004/07/showplan"><RelOp NodeId="0" PhysicalOp="Index Seek" EstimateRows="1"/></ShowPlanXML>';
  await f("Import .sqlplan or XML").setInputFiles({name:"utf16.sqlplan",mimeType:"application/xml",buffer:Buffer.concat([Buffer.from([255,254]),Buffer.from(xml,"utf16le")])});await page.waitForFunction(()=>document.querySelector('#fixture [role="status"]').textContent==="File imported locally.");await click("Process");assert.equal(JSON.parse(await output()).operators.length,1);
 });
 await check("Showplan rejects malformed, foreign and unsafe XML",async()=>{
  for(const xml of ['<ShowPlanXML/>','<broken','<!DOCTYPE x [<!ENTITY y SYSTEM "https://example.invalid/x">]><x/>','<?xml-stylesheet href="https://example.invalid/x"?><x/>']){await f("Showplan XML").fill(xml);await click("Process");assert.equal(await output(),"");assert.equal(await page.getByRole("heading",{name:"Relational operators"}).count(),0);}
  assert.deepEqual(external,[]);
 });
 await check("schema comparison visual summary, local import and text-only evidence",async()=>{
  await mode("schema");
  const snapshot=definition=>JSON.stringify({version:1,objects:[{schema:"dbo",table:"t",kind:"column",name:"id",definition}]});
  await f("First schema snapshot JSON").fill(snapshot("INT"));await f("Import second snapshot").setInputFiles({name:"second.json",mimeType:"application/json",buffer:Buffer.from(snapshot('<img src=x onerror=alert(1)>'))});await page.waitForFunction(()=>document.querySelector('#fixture [role="status"]').textContent==="File imported locally.");await click("Process");
  assert.equal(JSON.parse(await output()).counts.changed,1);assert.ok(await page.getByRole("heading",{name:"Changed",exact:true}).isVisible());assert.equal(await page.locator("#fixture img").count(),0);await click("Reset");assert.equal(await output(),"");assert.equal(await page.getByRole("heading",{name:"Changed",exact:true}).count(),0);
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 });
 await check("typed schema example and catalog capture guidance",async()=>{
  await mode("schema");await click("Load synthetic schema example");await click("Process");const report=JSON.parse(await output());assert.equal(report.format,"structured-metadata-v2");assert.equal(report.counts.changed,1);assert.deepEqual(report.changed[0].changedFields,["dataType"]);assert.ok(await page.getByRole("heading",{name:"Migration review — not migration SQL"}).isVisible());await page.locator("#fixture details summary").click();assert.ok(await page.locator("#fixture details pre").isVisible());assert.match(await page.locator("#fixture details pre").innerText(),/FOR JSON PATH, INCLUDE_NULL_VALUES/);
 });
 await check("parameterised review bundle preserves preview and binding metadata",async()=>{
  await mode("update");await f("Table or schema.table").fill("t");await click("Add assignment");await f("Assignment name").fill("status");await click("Add condition");await f("Condition name").fill("id");await click("Process");
  const d=page.waitForEvent("download");await click("Export review bundle");const file=await d;const bundle=JSON.parse(fs.readFileSync(await file.path(),"utf8"));assert.equal(bundle.kind,"review-only-sql-template");assert.equal(bundle.parameters.length,2);assert.equal(bundle.previewParameters[0].originalOrdinal,2);assert.match(bundle.notice,/No execution/);
  await f("Condition name").fill("tenant");assert.equal(await page.getByRole("button",{name:"Export review bundle",exact:true}).isVisible(),false);
 });
 await check("seeded data interface and parameterised export",async()=>{
  await mode("test-data");await f("Row count").fill("3");await click("Process");const a=await output();assert.equal(JSON.parse(a).length,3);await click("Process");assert.equal(await output(),a);await f("Export format").selectOption("sql");await click("Process");assert.match(await output(),/INSERT INTO \[test_data\]/);assert.equal(JSON.parse(await f("Parameter definitions (bind separately)").inputValue())[0].bindings.length,6);
 });
 await check("scratchpad tabs, local import and no persistence",async()=>{
  await mode("scratchpad");await f("Scratchpad SQL").fill("SELECT 1");await f("Scratchpad notes").fill("synthetic");await click("Add tab");await f("Scratchpad SQL").fill("SELECT 2");await click("Query");assert.equal(await f("Scratchpad SQL").inputValue(),"SELECT 1");assert.equal(await f("Scratchpad notes").inputValue(),"synthetic");
  page.once("dialog",d=>d.accept());await f("Import workspace").setInputFiles({name:"workspace.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,tabs:[{title:"Imported",dialect:"postgres",sql:"SELECT 3",notes:"test"}],activeIndex:0}))});
  await page.waitForFunction(()=>document.querySelector('#fixture [role="status"]').textContent==="Workspace imported locally.");assert.equal(await f("Scratchpad SQL").inputValue(),"SELECT 3");await mode("format");await mode("scratchpad");assert.equal(await f("Scratchpad SQL").inputValue(),"");assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 });
 await check("simulator sample and persistent warning on report and results",async()=>{
  await mode("simulate");assert.ok(await page.getByRole("region",{name:"Simulation limitations"}).first().isVisible());await click("Simulate query");
  const report=JSON.parse(await f("Simulation report (includes warnings)").inputValue());assert.equal(report.synthetic,true);assert.match(report.warning,/No SQL is executed/);assert.deepEqual(report.rows,[[4,"Synthetic Delta",null]]);assert.ok(await page.getByRole("heading",{name:"Logical query walkthrough — not an execution plan"}).isVisible());assert.match(await page.locator('#fixture pre').innerText(),/SIMULATION ONLY/);
  const download=page.waitForEvent("download");await click("Export simulation report");const file=await download;const exported=JSON.parse(fs.readFileSync(await file.path(),"utf8"));assert.equal(exported.warning,report.warning);assert.equal(exported.model,report.model);
 });
 await check("simulator refuses raw SQL and clears stale results",async()=>{
  await f("Structured query JSON").fill("SELECT * FROM Customers");assert.equal(await f("Simulation report (includes warnings)").isVisible(),false);await click("Simulate query");assert.match(await page.locator('#fixture [role="status"]').innerText(),/refused/);assert.ok(await page.getByRole("region",{name:"Simulation limitations"}).first().isVisible());
  await f("Synthetic dataset").selectOption("service");await click("Load dataset example");await click("Simulate query");const report=JSON.parse(await f("Simulation report (includes warnings)").inputValue());assert.equal(report.fixture,"service");assert.equal(report.rows.length,3);
  await mode("format");await mode("simulate");assert.equal(await f("Simulation report (includes warnings)").isVisible(),false);assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 });
 await check("visual query transfer requires confirmation and never auto-simulates",async()=>{
  await mode("query");await f("Table or schema.table").fill("Customers");await f("Columns (comma separated)").fill("ID,Name");
  page.once("dialog",d=>d.dismiss());await click("Send structured query to simulator");assert.equal(await page.locator("#mode").inputValue(),"query");assert.equal(await f("Table or schema.table").inputValue(),"Customers");
  page.once("dialog",d=>d.accept());await click("Send structured query to simulator");assert.equal(await page.locator("#mode").inputValue(),"simulate");assert.equal(await f("Simulation report (includes warnings)").isVisible(),false);assert.equal(JSON.parse(await f("Structured query JSON").inputValue()).from.name,"Customers");await click("Simulate query");assert.equal(JSON.parse(await f("Simulation report (includes warnings)").inputValue()).rows.length,4);
 });
 await check("generated fixture transfer keeps seed, rows and caveats",async()=>{
  await mode("test-data");await f("Row count").fill("4");await f("Seed").fill("123");
  page.once("dialog",d=>d.accept());await click("Send synthetic dataset to simulator");
  assert.equal(await f("Synthetic dataset").inputValue(),"generated");assert.equal(await f("Simulation report (includes warnings)").isVisible(),false);assert.equal(JSON.parse(await f("Synthetic generator definition JSON").inputValue()).seed,123);
  await click("Simulate query");const report=JSON.parse(await f("Simulation report (includes warnings)").inputValue());assert.equal(report.rows.length,4);assert.equal(report.generator.seed,123);assert.match(report.bindingsNotice,/not independently verified/);
  await context.grantPermissions(["clipboard-read","clipboard-write"]);await click("Copy simulation report");assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/SIMULATION ONLY/);
  await f("Synthetic generator definition JSON").fill('{"count":3,"columns":[{"name":"id","kind":"sequence"}],"rows":[[999]]}');assert.equal(await f("Simulation report (includes warnings)").isVisible(),false);await click("Simulate query");assert.match(await page.locator('#fixture [role="status"]').innerText(),/refused/);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 });
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});await mode("query");await click("Add join");await page.getByRole("button",{name:"Add condition",exact:true}).first().click();
  for(const theme of ["dark","light"]){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   await check(width+" "+theme+" layout containment",async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)));
  }
 }
 for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});await mode("simulate");await click("Simulate query");for(const theme of ["dark","light"]){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);await check("simulator "+width+" "+theme+" warning and layout",async()=>{assert.ok(await page.getByRole("region",{name:"Simulation limitations"}).first().isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))})}}
 await context.close();
 }finally{await browser.close();server.close()}
 console.log("SQL interface checks: "+passed+" passed, "+failed+" failed");if(failed)process.exitCode=1;
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1});
