const test=require("node:test"),assert=require("node:assert/strict"),S=require("../assets/js/sql-simulator.js");
const q={from:{name:"Customers",alias:"c"},columns:["c.ID","c.Name"],joins:[{type:"LEFT",table:{name:"Bookings",alias:"b"},on:[{left:"c.ID",right:"b.CustomerID"}]}]};
const pred=(column,operator,type="integer",extra={})=>({kind:"predicate",column,operator,type,...extra});
test("LEFT join preserves unmatched and duplicate rows with explicit caveats",()=>{const r=S.simulate({...q,columns:["c.ID","b.ID"]},"rental");assert.deepEqual(r.rows,[[1,101],[1,102],[2,103],[3,104],[4,null]]);assert.match(r.warning,/No SQL is executed/);assert.equal(r.synthetic,true);assert.equal(r.stages[1].rows,5)});
test("INNER join excludes missing relationships",()=>assert.equal(S.simulate({...q,joins:[{...q.joins[0],type:"INNER"}]},"rental").rows.length,4));
test("NULL unknown in equality and NOT IN; IS NULL explicitly matches",()=>{
 assert.deepEqual(S.simulate({...q,where:pred("b.ID","IS NULL")},"rental").rows,[[4,"Synthetic Delta"]]);
 assert.equal(S.simulate({...q,where:pred("b.ID","=", "integer")},"rental",[null]).rows.length,0);
 assert.equal(S.simulate({...q,where:pred("b.ID","NOT IN","integer",{count:2})},"rental",[101,null]).rows.length,0);
});
test("three-valued OR and AND with typed binding ordering",()=>{
 const p={kind:"group",operator:"OR",items:[pred("b.ID","="),pred("b.ID","IS NULL")]};
 assert.deepEqual(S.simulate({...q,where:p},"rental",[101]).rows,[[1,"Synthetic Amber"],[4,"Synthetic Delta"]]);
 const a={...p,operator:"AND"};assert.equal(S.simulate({...q,where:a},"rental",[101]).rows.length,0);
});
test("grouping, count nullable, sum, HAVING and order",()=>{
 const r=S.simulate({...q,columns:["c.ID",{column:"b.ID",aggregate:"COUNT",alias:"total"},{column:"b.Amount",aggregate:"SUM",alias:"amount"}],groupBy:["c.ID"],having:pred("b.ID",">=","integer",{aggregate:"COUNT"}),orderBy:[{column:"total",direction:"DESC"}]},"rental",[1]);
 assert.deepEqual(r.rows,[[1,2,205],[2,1,210],[3,1,null]]);
});
test("empty global aggregates use COUNT zero and SUM NULL",()=>{
 const r=S.simulate({from:{name:"Bookings"},columns:[{column:"*",aggregate:"COUNT",alias:"n"},{column:"Amount",aggregate:"SUM",alias:"s"}],where:pred("ID","=")},"rental",[999]);assert.deepEqual(r.rows,[[0,null]]);
});
test("DISTINCT and pagination respect explicit projected sort labels",()=>{
 const r=S.simulate({...q,distinct:true,orderBy:[{column:"c.ID",direction:"DESC"}],limit:2,offset:1},"rental");assert.deepEqual(r.rows,[[3,"Synthetic Cedar"],[2,"Synthetic Birch"]]);
});
test("unsupported clauses, LIKE without binding, ambiguous identifiers, mixed bindings and unknown fields refused",()=>{
 for(const c of [{...q,union:[]},{...q,columns:["ID"]},{...q,where:pred("c.Name","LIKE","text")},{...q,from:{name:"Customers",extra:1}},{...q,columns:["c.ID"],groupBy:["c.Name"]},{...q,joins:[{...q.joins[0],type:"FULL"}]}])assert.throws(()=>S.simulate(c,"rental"));
 assert.throws(()=>S.simulate({...q,where:pred("c.ID","=","text")},"rental",["1"]));
 assert.throws(()=>S.simulate({...q,where:pred("c.ID","=")},"rental",[]));
});
test("fixture snapshots are copies and input is not mutated",()=>{const a=S.dataset("rental");a.Customers.rows[0][1]="changed";const before=JSON.stringify(q);assert.equal(S.simulate(q,"rental").rows[0][1],"Synthetic Amber");assert.equal(JSON.stringify(q),before);assert.throws(()=>S.dataset("constructor"));});

test("reject unsupported aggregate and mismatched bindings even when filters yield no rows",()=>{
 const base={from:{name:"Bookings"},columns:["ID"],where:{kind:"group",operator:"AND",items:[pred("ID","="),pred("Status","=","integer")]}};
 assert.throws(()=>S.simulate(base,"rental",[999,1]),/Mixed comparison types/);
 assert.throws(()=>S.simulate({from:{name:"Bookings"},columns:[{column:"Status",aggregate:"SUM",alias:"n"}],where:pred("ID","=")},"rental",[999]),/Numeric aggregate/);
 assert.throws(()=>S.simulate({...q,joins:[{...q.joins[0],on:[{left:"c.Name",right:"b.CustomerID"}]}]},"rental"),/Mixed comparison types/);
});
test("ordering explicitly models NULL placement without pretending target dialect behaviour",()=>{
 const r=S.simulate({from:{name:"Bookings"},columns:["ID","Amount"],orderBy:[{column:"Amount",direction:"ASC"}]},"rental");
 assert.deepEqual(r.rows,[[104,null],[102,80],[101,125],[103,210]]);
 assert.match(r.model,/NULL sorts first/);
});

test("generated synthetic fixtures support all-null typed columns and repeatable snapshots",()=>{
 const g={count:3,seed:42,columns:[{name:"id",kind:"sequence"},{name:"amount",kind:"integer",nullPercent:100}]};
 const q={from:{name:"test_data"},columns:["id","amount"],where:pred("amount","IS NULL")};
 const r=S.simulate(q,"generated",[],g);assert.deepEqual(r.rows,[[1,null],[2,null],[3,null]]);assert.equal(r.generator.seed,42);assert.equal(r.synthetic,true);
 assert.throws(()=>S.dataset("generated",{count:3,columns:[{name:"id",kind:"null"}]}));
 assert.throws(()=>S.dataset("generated",{...g,rows:[[1]]}));
});

test("generator schema rejects irrelevant fields and hidden nonnumeric values",()=>{const s=require("../assets/js/sql-simulator.js");for(const column of [{name:"id",kind:"status",min:{rows:[1]}},{name:"id",kind:"sequence",start:null},{name:"id",kind:"decimal",min:"1"}])assert.throws(()=>s.dataset("generated",{count:2,columns:[column]}));});

test("bounded LIKE and NOT LIKE implement simple case-sensitive wildcards and reject unsupported patterns",()=>{
 const c={from:{name:"Customers",alias:"c"},columns:["c.ID"],where:pred("c.Name","LIKE","text")};
 assert.deepEqual(S.simulate(c,"rental",["Synthetic A%"]).rows,[[1]]);
 assert.deepEqual(S.simulate(c,"rental",["Synthetic _elta"]).rows,[[4]]);
 assert.deepEqual(S.simulate(c,"rental",["synthetic%"]).rows,[]);
 assert.deepEqual(S.simulate(c,"rental",[null]).rows,[]);
 assert.deepEqual(S.simulate({...c,where:pred("c.Name","NOT LIKE","text")},"rental",["Synthetic A%"]).rows,[[2],[3],[4]]);
 for(const pattern of ["[A]%","a\\%","%".repeat(129)])assert.throws(()=>S.simulate(c,"rental",[pattern]));
});
