"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),r=require("../assets/js/api-reference.js"),s=require("../assets/js/api-simulation.js"),i=require("../assets/js/api-investigation.js");
test("curated status and authentication references distinguish limitations",()=>{
 assert.equal(r.httpStatus(429).label,"Too Many Requests");assert.match(r.httpStatus(429).limitation,/retry safety/);
 assert.equal(r.httpStatus(499).known,false);assert.throws(()=>r.httpStatus(600));
 assert.match(r.authenticationReference("bearer").checks.join(" "),/does not establish/);
 assert.throws(()=>r.authenticationReference("live"));
 const d=r.toolsDirectory();assert.equal(d.entries.length,4);assert.ok(d.entries.every(x=>x.url.startsWith("https://")&&x.sensitivity&&x.effects&&x.evidence&&x.access&&x.platform));
});
test("fictional webhook payload construction and mock responses",()=>{
 const w=s.webhook({eventType:"order.created",id:"example-1",timestamp:"2026-12-05T08:00:00Z",payload:'{"id":9007199254740993}'});
 assert.equal(w.origin,"synthetic");assert.match(w.output,/9007199254740993/);
 assert.throws(()=>s.webhook({eventType:"order.created",id:"example-1",timestamp:"2026-12-05T08:00:00Z",payload:'{"token":"example"}'}));
 const a=s.mock({status:200,seed:42,count:3});assert.deepEqual(a,s.mock({status:200,seed:42,count:3}));assert.equal(JSON.parse(a.bodyText).items.length,3);
 assert.equal(s.mock({status:204,seed:0,count:0}).bodyKind,"none");
 assert.deepEqual(s.mock({status:429,seed:0,count:0}).headers,[["Content-Type","application/problem+json"],["Retry-After","60"]]);
});
test("webhook simulation reports declared outcomes, duplicates and order",()=>{
 const a={id:"example-1",eventType:"order.created",timestamp:"2026-12-05T08:00:01Z",outcome:"success"};
 const x=s.simulate({events:[a,{...a,timestamp:"2026-12-05T08:00:00Z",outcome:"failure"}]});
 assert.deepEqual(x.summary,{events:2,repeatedIds:1,outOfOrder:1,declaredFailures:1});
 assert.throws(()=>s.simulate({events:[{...a,outcome:"deliver"}]}));
});
test("all thirteen guided scenarios retain observations and hypotheses separately",()=>{
 const list=i.scenarioList();assert.equal(list.length,13);
 for(const x of list){const w=i.workflow(x.id);assert.ok(w.observations&&w.possibleExplanations&&w.suggestedChecks);}
 assert.throws(()=>i.workflow("unknown"));
});
const source={id:"api-1",kind:"json",profile:"json-lexical-v1",origin:"synthetic",bytes:2};
test("investigation snapshot excludes private and unselected notes and raw evidence",()=>{
 const mgr=i.manager();mgr.add({kind:"observation",text:"Fictional status supplied",references:["api-1"],private:false},[source]);
 mgr.add({kind:"hypothesis",text:"private-marker",references:[],private:true},[source]);
 assert.ok(!mgr.prepare([source]).json.includes("Fictional status"));
 assert.throws(()=>mgr.prepare([source],["note-2"]));
 const report=mgr.prepare([source],["note-1"]);assert.ok(report.json.includes("Fictional status"));assert.ok(!report.json.includes("private-marker"));
 const fresh=i.manager();const restored=fresh.restore(report.json,[]);assert.equal(restored.notes[0].references[0].resolved,false);
 assert.equal(fresh.restoredMax(),1);assert.equal(fresh.restoredCount(),1);
 assert.match(fresh.prepare([],["note-1"]).text,/unresolved/);
 assert.throws(()=>fresh.restore(report.json,[source]));
 assert.throws(()=>fresh.restore(report.json.replace('"version": 1','"version": 2'),[]));
 assert.throws(()=>mgr.add({kind:"observation",text:"x",references:["api-99"],private:false},[source]));
});

test("restored orphan references cannot be rebound to subsequently imported evidence",async()=>{
 const mgr=i.manager(),src={...source,id:"api-9"};mgr.add({kind:"observation",text:"Removed fictional source",references:["api-9"],private:false},[src]);
 const snapshot=mgr.prepare([],["note-1"]).json;
 const {makeSession}=require("../assets/js/api-worker.js"),w=makeSession();let seq=0,rev=0;
 const send=async(op,args={})=>{const r=await w.dispatch({v:1,generation:1,requestId:++seq,expectedRevision:rev,op,args});rev=r.revision;assert.equal(r.type,"result");return r.payload};
 await send("init");await send("restore",{text:snapshot});const result=await send("import",{kind:"json",origin:"synthetic",text:"{}"});assert.equal(result.sources[0].id,"api-10");
 const notes=await send("notes");assert.deepEqual(notes[0].references,[{id:"api-9",resolved:false}]);
});
test("snapshot rejects numerically rounded version and source byte metadata",()=>{
 const mgr=i.manager();const snapshot=mgr.prepare([source]).json;
 assert.throws(()=>i.manager().restore(snapshot.replace('"version": 1','"version": 1.00000000000000001'),[]));
 assert.throws(()=>i.manager().restore(snapshot.replace('"bytes": 2','"bytes": 2.00000000000000001'),[]));
});
