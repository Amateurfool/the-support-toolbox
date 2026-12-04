const test=require("node:test"),assert=require("node:assert/strict"),r=require("../assets/js/sql-reference.js");
test("data type reference shows bounded mappings and caveats",()=>{
 const x=r.dataTypes("decimal").find(x=>x.name==="decimal");
 assert.equal(x.sqlserver,"DECIMAL(18, 2)");assert.equal(x.sqlite,"NUMERIC");assert.match(x.note,/does not enforce/);
 assert.equal(r.dataTypes("no-such-type-xyz").length,0);
});
test("dialect-filtered references are independent copies",()=>{
 assert.ok(r.reference("metadata","sqlserver").some(x=>x.name.includes("column")));
 assert.equal(r.reference("metadata","sqlite").length,0);
 const a=r.reference("duplicates");a[0].sql="changed";assert.notEqual(r.reference("duplicates")[0].sql,"changed");
 assert.throws(()=>r.reference("","oracle"));
});
test("structured conversion preserves separate bindings and native syntax",()=>{
 const c={from:{name:"t"},columns:["id"],where:{kind:"predicate",column:"id",operator:"=",type:"integer"},limit:10};
 const x=r.convertStructured(c,"sqlserver","postgres");
 assert.match(x.source,/TOP \(10\)/);assert.match(x.target,/LIMIT 10/);
 assert.equal(x.sourceParameters[0].placeholder,"@p1");assert.equal(x.targetParameters[0].placeholder,"$1");
});
test("unsupported target join and mixed dialect are refused",()=>{
 const c={from:{name:"t"},columns:["t.id"],joins:[{type:"FULL",table:{name:"u"},on:[{left:"t.id",right:"u.id"}]}]};
 assert.throws(()=>r.convertStructured(c,"sqlserver","mysql"));
 assert.throws(()=>r.convertStructured({...c,dialect:"postgres"},"sqlserver","postgres"));
});
test("isolated timestamp correspondence only",()=>{
 assert.equal(r.convertTimestamp("GETDATE()","sqlserver","sqlite").sql,"CURRENT_TIMESTAMP");
 assert.equal(r.convertTimestamp("NOW ()","postgres","mysql").sql,"CURRENT_TIMESTAMP");
 for(const s of ["SELECT GETDATE()","'GETDATE()'","GETDATE(); DROP TABLE t","GETDATE() -- comment","GETDATE(1)"])assert.throws(()=>r.convertTimestamp(s,"sqlserver","sqlite"));
 assert.throws(()=>r.convertTimestamp("GETDATE()","mysql","sqlite"));
});
