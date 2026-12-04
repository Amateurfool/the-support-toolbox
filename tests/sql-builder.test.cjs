const test=require("node:test"),assert=require("node:assert/strict");
const {select}=require("../assets/js/sql-builder.js");
const base=()=>({from:{name:"dbo.Bookings",alias:"b"},columns:["b.ID"],limit:10});
const predicate=(column,operator,type="text")=>({kind:"predicate",column,operator,type});
test("T-SQL SELECT quotes identifiers and uses TOP",()=>{
 assert.equal(select(base()).sql,"SELECT TOP (10) [b].[ID]\nFROM [dbo].[Bookings] AS [b];");
});
test("secondary dialect profiles use native quoting, limits and placeholders",()=>{
 for(const [dialect,quote,marker] of [["mysql","\x60","?"],["postgres",'"',"$1"],["sqlite",'"',"?1"]]){
   const result=select({...base(),dialect,where:predicate("b.Status","=")});
   assert.match(result.sql,/LIMIT 10;$/);
   assert.ok(result.sql.includes(quote+"b"+quote+"."+quote+"ID"+quote));
   assert.equal(result.parameters[0].placeholder,marker);
 }
});
test("structured joins, groups, conditions, aggregates and ordering",()=>{
 const q=select({...base(),columns:["b.ID",{aggregate:"COUNT",column:"*",alias:"Total"}],
 joins:[{type:"LEFT",table:{name:"Customers",alias:"c"},on:[{left:"b.CustomerID",right:"c.ID"}]}],
 where:{kind:"group",operator:"AND",items:[predicate("b.Status","="),{...predicate("b.ID","IN","integer"),count:2},predicate("c.ID","IS NOT NULL")]},
 groupBy:["b.ID"],orderBy:[{column:"Total",direction:"DESC"}]});
 assert.match(q.sql,/LEFT JOIN \[Customers\] AS \[c\] ON \[b\]\.\[CustomerID\] = \[c\]\.\[ID\]/);
 assert.match(q.sql,/WHERE \(\[b\]\.\[Status\] = @p1 AND \[b\]\.\[ID\] IN \(@p2, @p3\) AND \[c\]\.\[ID\] IS NOT NULL\)/);
 assert.match(q.sql,/GROUP BY \[b\]\.\[ID\]\nORDER BY \[Total\] DESC/);
 assert.deepEqual(q.parameters.map(p=>p.type),["text","integer","integer"]);
});
test("BETWEEN and NULL allocate correct parameters",()=>{
 const q=select({...base(),where:{kind:"group",operator:"OR",items:[predicate("b.ID","BETWEEN","integer"),predicate("b.ID","IS NULL")]}});
 assert.equal(q.parameters.length,2);
 assert.match(q.sql,/BETWEEN @p1 AND @p2 OR \[b\]\.\[ID\] IS NULL/);
});
test("parameter values are not interpolated",()=>{
 const q=select({...base(),where:{...predicate("b.Status","="),value:"x'; DROP TABLE t;--"}});
 assert.ok(!q.sql.includes("DROP"));assert.deepEqual(q.parameters,[{ordinal:1,placeholder:"@p1",type:"text"}]);
});
test("unsupported identifiers, operators and dialects fail",()=>{
 for(const config of [{...base(),from:{name:"t;DROP TABLE t"}},{...base(),columns:["x --"]},{...base(),dialect:"oracle"},{...base(),where:predicate("id","= 1 OR 1=1")},{...base(),limit:"1; DROP"}])assert.throws(()=>select(config));
});
test("join capabilities and explicit relationships enforced",()=>{
 for(const dialect of ["mysql","sqlite"])assert.throws(()=>select({...base(),dialect,joins:[{type:"FULL",table:{name:"t"},on:[{left:"b.id",right:"t.id"}]}]}));
 assert.throws(()=>select({...base(),joins:[{type:"INNER",table:{name:"t"}}]}));
 assert.throws(()=>select({...base(),joins:[{type:"CROSS",table:{name:"t"},on:[]}]}));
});
test("condition depth, count and parameter limits enforced",()=>{
 let c=predicate("x","=");for(let i=0;i<10;i++)c={kind:"group",operator:"AND",items:[c]};
 assert.throws(()=>select({...base(),where:c}),/Condition limit/);
 assert.throws(()=>select({...base(),where:{kind:"group",operator:"AND",items:Array.from({length:3},()=>({...predicate("x","IN"),count:50}))}}),/Parameter limit/);
});
test("aggregate wildcard restrictions and empty columns",()=>{
 assert.throws(()=>select({...base(),columns:[{aggregate:"SUM",column:"*"}]}));
 assert.throws(()=>select({...base(),columns:[]}));
});
