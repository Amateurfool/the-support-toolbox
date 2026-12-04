const test=require("node:test"),assert=require("node:assert/strict"),E=require("../assets/js/sql-evidence.js");
const snapshot=objects=>JSON.stringify({version:1,objects});
const row=(name,definition,kind="column")=>({schema:"dbo",table:"Bookings",kind,name,definition});
test("schema comparison identifies adds, removes, changed and unchanged",()=>{
 const r=E.compareSchemas(snapshot([row("id","INT"),row("status","TEXT"),row("old","INT"),row("same","DATE")]),snapshot([row("id","BIGINT"),row("status","TEXT"),row("new","INT"),row("same","DATE")]));
 assert.deepEqual(r.counts,{added:1,removed:1,changed:1,unchanged:2});assert.equal(r.changed[0].before.definition,"INT");
});
test("schema keys are case sensitive and structured",()=>{
 const r=E.compareSchemas(snapshot([row("id","INT")]),snapshot([row("ID","INT")]));
 assert.deepEqual(r.counts,{added:1,removed:1,changed:0,unchanged:0});
});
test("schema import rejects duplicates, unsupported kinds, unexpected fields, wrong version and limits",()=>{
 const x=row("id","INT");for(const v of [snapshot([x,x]),snapshot([{...x,kind:"bad"}]),snapshot([{...x,extra:1}]),'{"version":2,"objects":[]}',snapshot([{...x,definition:"x".repeat(2001)}]),"x".repeat(500001)])assert.throws(()=>E.compareSchemas(v,snapshot([])));
});
test("schema report truncates details without hiding counts",()=>{
 const r=E.compareSchemas(snapshot([]),snapshot(Array.from({length:201},(_,i)=>row("c"+i,"INT"))));
 assert.equal(r.counts.added,201);assert.equal(r.added.length,200);assert.equal(r.truncated,true);
});
test("unsafe XML is rejected before parser invocation",()=>{
 let called=0;class Parser{constructor(){called++}}
 for(const s of ['<!DOCTYPE x [<!ENTITY y SYSTEM "https://example.invalid/x">]><x/>','<?xml-stylesheet href="x"?><x/>','<x><?test a?></x>','x'.repeat(E.MAX_XML+1)])assert.throws(()=>E.plan(s,Parser));
 assert.equal(called,0);
});
