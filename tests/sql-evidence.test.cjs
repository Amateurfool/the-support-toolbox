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

test("structured metadata comparison identifies selected fields and preserves exact definitions",()=>{
 const E=require("../assets/js/sql-evidence.js"),wrap=m=>JSON.stringify({version:2,dialect:"sqlserver",objects:[{schema:"dbo",table:"t",kind:"column",name:"ID",metadata:m}]});
 const before={typeSchema:"sys",dataType:"int",nullable:false,precision:10,defaultDefinition:null};
 const after={nullable:true,dataType:"bigint",typeSchema:"sys",precision:19,defaultDefinition:null};
 const r=E.compareSchemas(wrap(before),wrap(after));assert.deepEqual(r.changed[0].changedFields,["dataType","nullable","precision"]);assert.equal(r.format,"structured-metadata-v2");assert.match(r.migrationReview[0],/data preservation/);assert.equal(E.compareSchemas(wrap(before),wrap({...before})).counts.unchanged,1);
 assert.throws(()=>E.compareSchemas(wrap(before),wrap({...after,rawSQL:"DROP TABLE t"})));
});
test("structured key/index/constraint metadata is validated and compared",()=>{
 const E=require("../assets/js/sql-evidence.js"),obj=(kind,name,metadata)=>({schema:"dbo",table:"t",kind,name,metadata});
 const a=[obj("table","",{}),obj("primaryKey","pk",{columns:["ID"]}),obj("foreignKey","fk",{columns:["ParentID"],referencedSchema:"dbo",referencedTable:"parent",referencedColumns:["ID"],onDelete:"NO ACTION"}),obj("index","ix",{keys:[{column:"ID",direction:"ASC"}],unique:false,include:["Name"]}),obj("constraint","check",{type:"check",definition:"([ID]>0)"})];
 const wrap=objects=>JSON.stringify({version:2,dialect:"sqlserver",objects});
 assert.equal(E.compareSchemas(wrap(a),wrap(a)).counts.unchanged,5);
 const b=JSON.parse(JSON.stringify(a));b[3].metadata.keys[0].direction="DESC";assert.deepEqual(E.compareSchemas(wrap(a),wrap(b)).changed[0].changedFields,["keys"]);
 b[3].metadata.include=["ID"];assert.throws(()=>E.compareSchemas(wrap(a),wrap(b)));
});
test("SQL Server column catalog import groups tables, retains metadata and refuses mixed formats",()=>{
 const E=require("../assets/js/sql-evidence.js");
 const row={schema:"dbo",table:"t",name:"ID",typeSchema:"sys",dataType:"int",ordinal:1,maxLengthBytes:4,precision:10,scale:0,nullable:false,identity:true,computed:false,collation:null,defaultDefinition:null,computedDefinition:null};
 const r=E.compareSchemas(JSON.stringify([row]),JSON.stringify([{...row,dataType:"bigint",maxLengthBytes:8,precision:19}]));
 assert.equal(r.format,"sqlserver-column-catalog-v1");assert.equal(r.counts.unchanged,1);assert.equal(r.counts.changed,1);assert.deepEqual(r.changed[0].changedFields,["dataType","maxLengthBytes","precision"]);
 assert.throws(()=>E.compareSchemas(JSON.stringify([row]),'{"version":1,"objects":[]}'));assert.throws(()=>E.compareSchemas(JSON.stringify([row,row]),JSON.stringify([row])));
 assert.match(E.catalogQuery,/FOR JSON PATH, INCLUDE_NULL_VALUES/);
});
