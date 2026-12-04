const test=require("node:test"),assert=require("node:assert/strict"),{select,where}=require("../assets/js/sql-builder.js");
const q=(name="t")=>({from:{name},columns:["id"]});
const p=(column="id")=>({kind:"predicate",column,operator:"=",type:"integer"});
test("CTE parameters precede main and UNION parameters",()=>{
 const r=select({...q("recent"),dialect:"postgres",ctes:[{name:"recent",query:{...q(),where:p()}}],where:p(),union:[{operator:"UNION ALL",query:{...q("archive"),where:p()}}]});
 assert.equal(r.sql,'WITH "recent" AS (\nSELECT "id"\nFROM "t"\nWHERE "id" = $1\n)\nSELECT "id"\nFROM "recent"\nWHERE "id" = $2\nUNION ALL\nSELECT "id"\nFROM "archive"\nWHERE "id" = $3;');
 assert.deepEqual(r.parameters.map(x=>x.ordinal),[1,2,3]);
});
test("EXISTS with correlated column comparison and IN subquery",()=>{
 const r=select({...q("a"),where:{kind:"group",operator:"AND",items:[{kind:"exists",operator:"EXISTS",query:{...q("b"),where:{kind:"column-comparison",left:"a.id",operator:"=",right:"b.id"}}},{kind:"in-query",column:"a.id",operator:"IN",query:{...q("c"),where:p("c.id")}}]}});
 assert.match(r.sql,/EXISTS \(SELECT \[id\]\nFROM \[b\]\nWHERE \[a\]\.\[id\] = \[b\]\.\[id\]\)/);
 assert.match(r.sql,/\[a\]\.\[id\] IN \(SELECT \[id\]\nFROM \[c\]\nWHERE \[c\]\.\[id\] = @p1\)/);
});
test("standalone WHERE uses shared context for subqueries",()=>{
 assert.match(where({kind:"exists",operator:"NOT EXISTS",query:{...q(),where:p()}},"mysql").sql,/NOT EXISTS \(SELECT .+\nFROM .+\nWHERE .+ = \?\)/);
});
test("compound unsupported constructs rejected",()=>{
 for(const c of [
 {...q(),ctes:[{name:"x",query:q()},{name:"X",query:q()}]},
 {...q(),ctes:[{name:"x; DROP",query:q()}]},
 {...q(),union:[{operator:"UNION; DROP",query:q()}]},
 {...q(),union:[{operator:"UNION",query:{...q(),columns:["a","b"]}}]},
 {...q(),union:[{operator:"UNION",query:{...q(),columns:["*"]}}]},
 {...q(),limit:1,union:[{operator:"UNION",query:q()}]},
 {...q(),ctes:[{name:"x",query:{...q(),dialect:"mysql"}}]},
 {...q(),where:{kind:"in-query",column:"id",operator:"IN",query:{...q(),columns:["*"]}}},
 {...q(),where:{kind:"exists",operator:"EXISTS",query:{...q(),limit:1}}}
 ])assert.throws(()=>select(c));
});
test("recursive input and query count bounded",()=>{
 const x=q();x.where={kind:"exists",operator:"EXISTS",query:x};
 assert.throws(()=>select(x),/nesting/);
 const children=Array.from({length:20},()=>({kind:"exists",operator:"EXISTS",query:q()}));
 assert.throws(()=>select({...q(),where:{kind:"group",operator:"AND",items:[{kind:"group",operator:"AND",items:children},{kind:"group",operator:"AND",items:children}]}}),/count limit/);
});
