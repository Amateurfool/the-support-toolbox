"use strict";
const candidateHeaders=require("./quality-hardening-headers.cjs"),{chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const base=path.resolve(__dirname,".."),mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{let p=new URL(req.url,"http://localhost").pathname;if(p.startsWith("/the-support-toolbox/"))p=p.slice("/the-support-toolbox".length);if(p.endsWith("/"))p+="index.html";const f=path.resolve(base,"."+p);if(!f.startsWith(base+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.writeHead(200,{...candidateHeaders(req.url),"Content-Type":mime[path.extname(f)],"Cache-Control":"no-store"});fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port,browser=await chromium.launch({channel:"chrome",headless:true});let n=0;const rvUIObservations=[];try{
for(const scope of ["/","/the-support-toolbox/"]){const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage(),errors=[],requests=[];let accept=true;page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>accept?d.accept():d.dismiss());page.on("request",r=>requests.push(r.url()));const check=async(name,fn)=>{await fn();console.log("PASS",++n,scope,name)};const button=(name)=>page.locator("#sql-root").getByRole("button",{name,exact:true});const label=(name)=>page.locator("#sql-root").getByLabel(name,{exact:true});const open=async()=>{await page.locator('#categories button[data-category="Service Desk"]').click();await page.locator("#open-support-case-workbench").click();await page.locator(".case-workbench").waitFor()};const view=async name=>{await button(name).click();await page.locator("#sql-root section h3").getByText(name,{exact:true}).waitFor()};
try{await page.goto(origin+scope);await check("registered case utility and prior inventory",async()=>{assert.equal(await page.locator("#home-tool-count").textContent(),"201");await open();assert.equal(await page.locator(".case-nav button").count(),12);assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith("support-toolbox-cases")).length),0)});
await check("temporary case intake and manual triage",async()=>{await label("New case title").fill("Fictional support case");await button("Create case").click();await label("Reported symptoms").fill("Synthetic report symptom");await button("Apply case changes").click();await view("Triage");await label("Impact").selectOption("1");await label("Urgency").selectOption("2");await label("Agreed priority").selectOption("2");await button("Apply triage").click();await page.getByText("Suggested priority: P2",{exact:false}).waitFor()});
await check("all twelve pathways and explicit append",async()=>{await view("Troubleshooting pathways");assert.equal(await label("Scenario").locator("option").count(),12);await label("Scenario").selectOption("SC03");await button("Append these checks to planner").click();await view("Investigation planner");await page.getByText("Identify authorised target and affected network paths.",{exact:true}).waitFor();await label("Private temporary notes (never saved or exported)").fill("synthetic private marker")});
await check("evidence summary, timeline and action",async()=>{await view("Evidence register");await label("Summary / step").fill("Synthetic evidence observation");await label("Classification").selectOption("Synthetic");await button("Add item").click();await view("Timeline");await label("Summary / step").fill("Fictional event");await label("Event time (ISO with explicit offset, optional)").fill("2026-12-05T10:00Z");await button("Add item").click();await view("Actions & follow-up");await label("Summary / step").fill("Fictional next action");await button("Add item").click()});
await check("communication draft and exact review",async()=>{await view("Communication drafts");await button("Generate draft").click();await button("Prepare exact draft for review").click();assert.equal(await button("Copy reviewed output").isDisabled(),true);await button("I have reviewed this exact output").click();assert.equal(await button("Copy reviewed output").isEnabled(),true);await label("Editable temporary draft").fill("Edited draft");assert.equal(await button("Copy reviewed output").isDisabled(),true)});
let pkg;await check("all remaining views and reviewed package excludes private buffer",async()=>{await view("Escalation & handover");await view("Resolution & verification");await view("Closure & knowledge capture");await view("Review & case package");await label("Reported symptoms").check();await label("evidence").check();await button("Prepare JSON case package").click();pkg=await label("Output").inputValue();assert.ok(pkg.includes("Synthetic report symptom"));assert.ok(pkg.includes("Synthetic evidence observation"));assert.ok(!pkg.includes("synthetic private marker"));await button("I have reviewed this exact output").click();assert.equal(await button("Download reviewed output").isEnabled(),true)});
await check("cancel mandatory navigation with generic protection off",async()=>{accept=false;await page.locator("#back").click();assert.equal(await page.locator(".case-workbench").isVisible(),true);accept=true});
await check("temporary mode no case DB or payload in preferences",async()=>{assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith("support-toolbox-cases")).length),0);assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes("Fictional support case")),false)});
await check("enable encrypted workspace without silently saving active case",async()=>{await view("Overview & My Cases");await label("I choose optional encrypted case storage on this authorised device").check();await label("Create a unique workspace passphrase (16–256 characters)").fill("fictional browser passphrase only");await label("Confirm workspace passphrase").fill("fictional browser passphrase only");await button("Enable encrypted workspace").click();await page.getByText("0 / 50 saved cases",{exact:false}).waitFor();await button("Save current case to encrypted workspace").click();await page.getByText("1 / 50 saved cases",{exact:false}).waitFor()});
await check("lock and reopen after utility navigation",async()=>{await page.locator("#back").click();await page.locator("#open-support-case-workbench").click();await button("Unlock saved cases").waitFor();assert.equal(await page.getByText("Fictional support case",{exact:true}).count(),0);await label("Workspace passphrase").fill("fictional browser passphrase only");await button("Unlock saved cases").click();await page.getByText("Fictional support case",{exact:true}).waitFor();await button("Open case").click();assert.equal(await label("Reported symptoms").inputValue(),"Synthetic report symptom");await view("Investigation planner");assert.equal(await label("Private temporary notes (never saved or exported)").inputValue(),"")});
await check("committed changes autosave then reopen",async()=>{await view("Overview & My Cases");await label("Reported symptoms").fill("Synthetic revised symptom");await button("Apply case changes").click();await page.locator(".case-workbench").getByText("Encrypted local workspace — unlocked · saved",{exact:true}).waitFor();await button("Lock workspace").click();await label("Workspace passphrase").fill("fictional browser passphrase only");await button("Unlock saved cases").click();await button("Open case").click();assert.equal(await label("Reported symptoms").inputValue(),"Synthetic revised symptom")});
await check("validate package and create separate temporary case",async()=>{await view("Review & case package");await label("Paste case package JSON").fill(pkg);await button("Validate and preview import").click();await page.getByText("Valid case package:",{exact:false}).waitFor();await button("Import as new temporary case").click();assert.equal(await label("Reported symptoms").inputValue(),"Synthetic report symptom");await page.getByText("1 / 50 saved cases",{exact:false}).waitFor()});
await check("reviewed case report transfers only after confirmation",async()=>{await view("Review & case package");await label("Reported symptoms").check();await button("Prepare report").click();await button("I have reviewed this exact output").click();await page.locator("#connected-panel select").selectOption("incident-report-builder");accept=false;await page.locator("#connected-panel").getByRole("button",{name:"Send output to…"}).click();assert.equal(await page.locator(".case-workbench").isVisible(),true);accept=true;await page.locator("#connected-panel").getByRole("button",{name:"Send output to…"}).click();assert.equal(await page.locator("#preview-title").textContent(),"Incident Report Builder");assert.ok((await page.locator("#sql-root").getByLabel("Investigation",{exact:true}).inputValue()).includes("Synthetic report symptom"))});
await check("withdrawal deletes encrypted case store",async()=>{await open();await button("Disable and remove saved workspace").click();await page.getByText("Workspace database removal confirmed; temporary mode.",{exact:true}).waitFor();assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith("support-toolbox-cases")).length),0)});
await check("fresh case package import without placeholder",async()=>{await label("Paste case package JSON").fill(pkg);await button("Validate and preview import").click();await button("Import as new temporary case").click();assert.equal(await label("Reported symptoms").inputValue(),"Synthetic report symptom");await view("Review & case package");assert.equal(await button("Copy reviewed output").isDisabled(),true);assert.equal(await button("Download reviewed output").isDisabled(),true)});
await check("keyboard navigation, forced colours and reduced motion",async()=>{await page.emulateMedia({forcedColors:"active",reducedMotion:"reduce"});await button("Triage").focus();await page.keyboard.press("Enter");await page.locator("#sql-root section h3").getByText("Triage",{exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Triage");await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),"Impact");assert.ok(await page.evaluate(()=>matchMedia("(forced-colors: active)").matches&&matchMedia("(prefers-reduced-motion: reduce)").matches));await page.setViewportSize({width:640,height:800});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await page.emulateMedia({forcedColors:"none",reducedMotion:"no-preference"})});
await check("malformed import leaves active case unchanged",async()=>{await view("Review & case package");await label("Paste case package JSON").fill('{"schema":"toolbox-case-package","version":1,"version":2}');await button("Validate and preview import").click();assert.equal(await label("Validated import projection").inputValue(),"");await button("Import as new temporary case").click();await view("Overview & My Cases");assert.equal(await label("Reported symptoms").inputValue(),"Synthetic report symptom")});

const key=async name=>{await button(name).focus();await page.keyboard.press("Enter")};
const heading=async name=>{await page.waitForFunction(name=>document.activeElement?.tagName==="H3"&&document.activeElement.textContent===name,name,{timeout:10000})};
await check("OT28 keyboard apply and cancelled unrelated action preserve data and focus",async()=>{
 await label("Reported symptoms").fill("OT28 unapplied synthetic symptom");accept=false;
 await key("Archive case");assert.equal(await label("Reported symptoms").inputValue(),"OT28 unapplied synthetic symptom");
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Archive case");
 await key("Apply case changes");await heading("Overview & My Cases");
 assert.equal(await label("Reported symptoms").inputValue(),"OT28 unapplied synthetic symptom");accept=true;
});
await check("OT28 simultaneous planner edits require confirmation and keyboard focus is restored",async()=>{
 await key("Investigation planner");await heading("Investigation planner");
 const fields=page.locator('#sql-root fieldset:has(> legend:text-is("Add item"))');assert.equal(await fields.count(),2);
 const a=fields.nth(0),b=fields.nth(1);
 const field=x=>x.getByLabel("Summary / step",{exact:true});const add=a.getByRole("button",{name:"Add item",exact:true});
 await field(a).fill("OT28 synthetic planner step");await field(b).fill("OT28 unapplied synthetic note");
 accept=false;await add.focus();await page.keyboard.press("Enter");
 assert.equal(await field(a).inputValue(),"OT28 synthetic planner step");assert.equal(await field(b).inputValue(),"OT28 unapplied synthetic note");
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Add item");
 accept=true;await add.focus();await page.keyboard.press("Enter");await heading("Investigation planner");
 await page.getByText("OT28 synthetic planner step",{exact:true}).waitFor();
 assert.equal(await field(b).inputValue(),"");
});
await check("OT28 generating a draft does not discard another unapplied field",async()=>{
 await key("Escalation & handover");await heading("Escalation & handover");
 await page.locator("#sql-root").getByRole("textbox",{name:"Receiving team / role",exact:true}).fill("OT28 fictional receiving role");
 accept=false;await key("Generate draft");
 assert.equal(await page.locator("#sql-root").getByRole("textbox",{name:"Receiving team / role",exact:true}).inputValue(),"OT28 fictional receiving role");
 await key("Overview & My Cases");assert.equal(await page.locator("#sql-root").getByRole("textbox",{name:"Receiving team / role",exact:true}).inputValue(),"OT28 fictional receiving role");
 await key("Apply case changes");await heading("Escalation & handover");accept=true;
});
await check("OT28 fixed metadata explanation and reviewed-output keyboard gate",async()=>{
 await key("Review & case package");await heading("Review & case package");
 assert.equal(await page.getByText("The case title is always included.",{exact:false}).count(),1);
 await key("Prepare report");assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Prepare report");
 assert.ok((await label("Output").inputValue()).includes("Fictional support case"));
 assert.equal(await button("Copy reviewed output").isDisabled(),true);
 await key("I have reviewed this exact output");assert.equal(await button("Copy reviewed output").isEnabled(),true);
});
// Preserve the failed integrated assertion while collecting both layouts and
// testing explicit re-entry as a recovery path. No application changes.
async function inspectRestoredControls(marker,stage){
 try{await button("Unlock saved cases").waitFor({timeout:3000});return}
 catch(e){
  const state=await page.evaluate(k=>({marker:localStorage.getItem(k),status:[...document.querySelectorAll("#sql-root [role=status]")].map(n=>n.textContent),heading:document.querySelector("#sql-root h3")?.textContent,buttons:[...document.querySelectorAll("#sql-root button")].filter(b=>/workspace|saved cases/i.test(b.textContent)).map(b=>({text:b.textContent,disabled:b.disabled})),active:document.activeElement?.id||document.activeElement?.textContent}),marker);
  console.log("OT28_UI_RESTORATION_DIAGNOSTIC "+JSON.stringify({scope,stage,...state}));
  assert.equal(state.marker,"active");assert.equal(state.heading,"Overview & My Cases");
  assert.equal(await button("Lock workspace").count(),0);
  assert.equal(await button("Investigation planner").isDisabled(),true);
  assert.equal(await label("Reported symptoms").count(),0);
  rvUIObservations.push({scope,stage,reason:"Unlock control not refreshed after marker restoration"});
  await page.reload({waitUntil:"load"});
  await page.locator("#search").fill("Support Case Workbench");await page.locator("#open-support-case-workbench").click();
  await button("Unlock saved cases").waitFor({timeout:10000});
  console.log("OT28_UI_REENTRY_RECOVERY "+JSON.stringify({scope,stage,locked:true}));
 }
}
await check("OT28 real cross-tab marker invalidation clears temporary UI and restores heading without deleting saved record",async()=>{
 await key("Overview & My Cases");await heading("Overview & My Cases");
 const pass="OT28 fictional integrated passphrase";
 await label("I choose optional encrypted case storage on this authorised device").check();
 await label("Create a unique workspace passphrase (16–256 characters)").fill(pass);await label("Confirm workspace passphrase").fill(pass);
 await key("Enable encrypted workspace");await heading("Overview & My Cases");
 await page.getByText("0 / 50 saved cases",{exact:false}).waitFor();await key("Save current case to encrypted workspace");
 await page.getByText("1 / 50 saved cases",{exact:false}).waitFor();
 const other=await context.newPage();try{
  await other.goto(origin+scope);
  const marker=await other.evaluate(()=>Object.keys(localStorage).find(x=>x.startsWith("support-toolbox-cases-v1:")&&x.endsWith(":choice")));
  assert.ok(marker);
  await key("Investigation planner");await heading("Investigation planner");
  const privateField=label("Private temporary notes (never saved or exported)");await privateField.fill("OT28 private temporary synthetic text");await privateField.focus();
  await other.evaluate(k=>{localStorage.removeItem(k);localStorage.setItem(k,"active")},marker);
  await heading("Overview & My Cases");await inspectRestoredControls(marker,"internal focus / immediate restoration");
  assert.equal(await privateField.count(),0);assert.equal(await button("Investigation planner").isDisabled(),true);
  await label("Workspace passphrase").fill(pass);await key("Unlock saved cases");
  await page.getByText("Fictional support case",{exact:true}).waitFor();await key("Open case");
  await heading("Overview & My Cases");assert.equal(await label("Reported symptoms").inputValue(),"OT28 unapplied synthetic symptom");
  await page.locator("#back").focus();await other.evaluate(k=>localStorage.removeItem(k),marker);
  await button("Lock workspace").waitFor({state:"detached"});assert.equal(await page.evaluate(()=>document.activeElement.id),"back");
  await other.evaluate(k=>localStorage.setItem(k,"active"),marker);
  await inspectRestoredControls(marker,"external focus / separate restoration");
  await label("Workspace passphrase").fill(pass);await key("Unlock saved cases");await page.getByText("1 / 50 saved cases",{exact:false}).waitFor();
  await key("Disable and remove saved workspace");await page.getByText("Workspace database removal confirmed; temporary mode.",{exact:true}).waitFor();
 }finally{await other.close()}
});
await check("OT29 idle choice refresh preserves temporary work and unrelated unapplied edits",async()=>{
 const marker="support-toolbox-cases-v1:"+scope+":choice";
 await label("New case title").fill("OT29 synthetic temporary case");await key("Create case");await heading("Overview & My Cases");
 const symptom=label("Reported symptoms");await symptom.fill("OT29 unapplied temporary symptom");await symptom.focus();
 const other=await context.newPage();try{
  await other.goto(origin+scope);
  await other.evaluate(k=>localStorage.setItem(k,"active"),marker);
  await button("Unlock saved cases").waitFor({timeout:10000});
  assert.equal(await symptom.inputValue(),"OT29 unapplied temporary symptom");assert.equal(await symptom.evaluate(e=>e===document.activeElement),true);
  assert.equal(await button("Enable encrypted workspace").count(),0);
  await label("Workspace passphrase").focus();await other.evaluate(k=>localStorage.removeItem(k),marker);
  await button("Enable encrypted workspace").waitFor({timeout:10000});await heading("Overview & My Cases");
  assert.equal(await symptom.inputValue(),"OT29 unapplied temporary symptom");
  assert.equal(await label("I choose optional encrypted case storage on this authorised device").isChecked(),false);
  await page.locator("#back").focus();await other.evaluate(k=>localStorage.setItem(k,"active"),marker);
  await button("Unlock saved cases").waitFor({timeout:10000});assert.equal(await page.evaluate(()=>document.activeElement.id),"back");
  await other.evaluate(k=>localStorage.removeItem(k),marker);await button("Enable encrypted workspace").waitFor({timeout:10000});
  await key("Apply case changes");await heading("Overview & My Cases");await key("Investigation planner");await heading("Investigation planner");
  const privateNote=label("Private temporary notes (never saved or exported)"),step=page.locator('#sql-root fieldset:has(> legend:text-is("Add item"))').first().getByLabel("Summary / step",{exact:true});
  await privateNote.fill("OT29 synthetic private buffer");await step.fill("OT29 unapplied planner step");await step.focus();
  await other.evaluate(k=>localStorage.setItem(k,"active"),marker);
  await page.locator("#sql-root [role=status]").filter({hasText:/^Encrypted local workspace — locked · /}).waitFor({timeout:10000});
  assert.equal(await privateNote.inputValue(),"OT29 synthetic private buffer");assert.equal(await step.inputValue(),"OT29 unapplied planner step");assert.equal(await step.evaluate(e=>e===document.activeElement),true);
  await other.evaluate(k=>localStorage.removeItem(k),marker);
  await page.locator("#sql-root [role=status]").filter({hasText:/^Temporary mode · /}).waitFor({timeout:10000});
  assert.equal(await privateNote.inputValue(),"OT29 synthetic private buffer");assert.equal(await step.inputValue(),"OT29 unapplied planner step");
  assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith("support-toolbox-cases")).length),0);
 }finally{await other.evaluate(k=>localStorage.removeItem(k),marker);await other.close()}
});
await check("mobile reflow and no case network transmission or page errors",async()=>{await page.setViewportSize({width:360,height:800});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);assert.ok(requests.every(u=>u.startsWith(origin+"/")));assert.equal(requests.some(u=>/Fictional|synthetic|passphrase/i.test(u)),false);assert.deepEqual(errors,[])});
}finally{await context.close()}
const offline=await browser.newContext({viewport:{width:1200,height:900}}),op=await offline.newPage();op.on("dialog",d=>d.accept());try{await check("opted-in offline workbench and independent encrypted case persistence",async()=>{await op.goto(origin+scope);await op.locator("#settings").click();await op.locator("#offline-enable").click();await op.keyboard.press("Escape");await op.evaluate(()=>navigator.serviceWorker.ready);await op.reload({waitUntil:"load"});await op.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:25000});assert.match(await op.locator("#offline-status").textContent(),/113\/113/);await offline.setOffline(true);await op.reload({waitUntil:"load"});await op.locator("#search").fill("Support Case Workbench");await op.locator("#open-support-case-workbench").click();const p=op.locator("#sql-root"),b=n=>p.getByRole("button",{name:n,exact:true}),l=n=>p.getByLabel(n,{exact:true});assert.equal(await op.evaluate(async()=> (await indexedDB.databases()).filter(x=>x.name.startsWith("support-toolbox-cases")).length),0);await l("New case title").fill("Offline fictional case");await b("Create case").click();await l("I choose optional encrypted case storage on this authorised device").check();await l("Create a unique workspace passphrase (16–256 characters)").fill("offline fictional passphrase");await l("Confirm workspace passphrase").fill("offline fictional passphrase");await b("Enable encrypted workspace").click();await b("Save current case to encrypted workspace").click();await p.getByText("1 / 50 saved cases",{exact:false}).waitFor();await b("Lock workspace").click();await l("Workspace passphrase").fill("offline fictional passphrase");await b("Unlock saved cases").click();await p.getByText("Offline fictional case",{exact:true}).waitFor();await b("Open case").click();assert.equal(await l("Case title").inputValue(),"Offline fictional case");await b("Disable and remove saved workspace").click();await p.getByText("Workspace database removal confirmed; temporary mode.",{exact:true}).waitFor();assert.equal(await op.evaluate(async()=> (await indexedDB.databases()).filter(x=>x.name.startsWith("support-toolbox-cases")).length),0);assert.ok(await op.evaluate(async()=> (await caches.keys()).some(x=>x.includes("1.9.9-rc.1"))))})}finally{await offline.close()}}
assert.equal(n,50);console.log("OT28_UI_RESTORATION_SUMMARY "+JSON.stringify(rvUIObservations));assert.deepEqual(rvUIObservations,[],"Unresolved restored-choice UI state: re-entry recovery is not a passing substitute for live refresh");console.log(n+" integrated support case browser checks passed");
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
