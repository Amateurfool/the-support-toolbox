const test=require("node:test"),assert=require("node:assert/strict"),{select,where,joins,dateExpression}=require("../assets/js/sql-builder.js");
const q=()=>({from:{name:"dbo.Bookings",alias:"b"},columns:["b.ID"],limit:10});
const pred=(column,operator,type="integer")=>({kind:"predicate",column,operator,type});
test("WHERE component uses independent parameters",()=>{
 const r=where({kind:"group",operator:"OR",items:[pred("id","="),pred("id","IS NULL")]},"postgres");
 assert.equal(r.sql,'WHERE ("id" = $1 OR "id" IS NULL)');
 assert.equal(r.parameters.length,1);
});
test("JOIN component generates FROM and validated relationships",()=>{
 const r=joins({from:{name:"dbo.t",alias:"a"},joins:[{type:"LEFT",table:{name:"dbo.u",alias:"b"},on:[{left:"a.id",right:"b.id"}]}]});
 assert.equal(r.sql,"FROM [dbo].[t] AS [a]\nLEFT JOIN [dbo].[u] AS [b] ON [a].[id] = [b].[id]");
 assert.throws(()=>joins({from:{name:"t"},joins:[]}));
});
test("HAVING supports aggregates with continued parameter numbering",()=>{
 const r=select({...q(),columns:["b.ID",{aggregate:"COUNT",column:"*",alias:"Total"}],where:pred("b.ID",">"),groupBy:["b.ID"],having:{...pred("*",">"),aggregate:"COUNT"}});
 assert.match(r.sql,/WHERE \[b\]\.\[ID\] > @p1\nGROUP BY \[b\]\.\[ID\]\nHAVING COUNT\(\*\) > @p2/);
 assert.equal(r.parameters.length,2);
});
test("aggregate predicates restricted to HAVING, grouping required",()=>{
 assert.throws(()=>where({...pred("*",">"),aggregate:"COUNT"}));
 assert.throws(()=>select({...q(),having:{...pred("*",">"),aggregate:"COUNT"}}));
});
test("T-SQL pagination uses OFFSET FETCH without TOP",()=>{
 const r=select({...q(),offset:20,orderBy:[{column:"b.ID",direction:"ASC"}]});
 assert.match(r.sql,/OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY;$/);
 assert.doesNotMatch(r.sql,/TOP/);
});
test("secondary pagination and missing ordering rejection",()=>{
 for(const dialect of ["mysql","postgres","sqlite"])assert.match(select({...q(),dialect,offset:0,orderBy:[{column:"b.ID",direction:"ASC"}]}).sql,/LIMIT 10 OFFSET 0;$/);
 assert.throws(()=>select({...q(),offset:1}),/ordering/);
 assert.throws(()=>select({...q(),limit:undefined,offset:1}),/offset/);
 assert.throws(()=>select({...q(),offset:-1}));
});
test("date expressions per dialect",()=>{
 assert.equal(dateExpression({amount:-7,unit:"day",column:"b.Created"}).sql,"DATEADD(day, -7, [b].[Created])");
 assert.equal(dateExpression({amount:1,unit:"month"},"mysql").sql,"DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 MONTH)");
 assert.equal(dateExpression({amount:-2,unit:"hour"},"postgres").sql,"(CURRENT_TIMESTAMP + INTERVAL '-2 hour')");
 assert.equal(dateExpression({amount:3,unit:"minute"},"sqlite").sql,"datetime(CURRENT_TIMESTAMP, '+3 minute')");
});
test("date expressions reject unsupported and injected inputs",()=>{
 for(const c of [{amount:"1);DROP",unit:"day"},{amount:1,unit:"day);DROP"},{amount:1.5,unit:"day"},{amount:10001,unit:"year"},{amount:1,unit:"day",column:"x;drop"}])assert.throws(()=>dateExpression(c));
});
