const test=require("node:test"),assert=require("node:assert/strict"),s=require("../assets/js/sql-scripts.js");
const col=(name,type="integer")=>({name,type});
test("multirow INSERT placeholder numbering and type metadata",()=>{
 const r=s.insert({table:"dbo.t",columns:[col("id"),col("name","text")],rows:2});
 assert.equal(r.sql,"INSERT INTO [dbo].[t] ([id], [name])\nVALUES (@p1, @p2),\n       (@p3, @p4);");
 assert.deepEqual(r.parameters.map(x=>x.type),["integer","text","integer","text"]);
});
test("secondary INSERT dialect parameter conventions",()=>{
 for(const [d,placeholder] of [["mysql","?"],["postgres","$1"],["sqlite","?1"]])assert.equal(s.insert({table:"t",columns:[col("id")]},d).parameters[0].placeholder,placeholder);
});
test("UPDATE requires conditions and separates preview bindings",()=>{
 const r=s.update({table:"dbo.t",assignments:[col("status","text")],conditions:[col("id"),col("tenant")]});
 assert.equal(r.sql,"UPDATE [dbo].[t]\nSET [status] = @p1\nWHERE [id] = @p2 AND [tenant] = @p3;");
 assert.equal(r.preview,"SELECT *\nFROM [dbo].[t]\nWHERE [id] = @p1 AND [tenant] = @p2;");
 assert.deepEqual(r.previewParameters.map(x=>x.ordinal),[1,2]);
 assert.deepEqual(r.previewParameters.map(x=>x.originalOrdinal),[2,3]);
 assert.throws(()=>s.update({table:"t",assignments:[col("id")],conditions:[]}));
});
test("IN generator bounds count and rejects operator injection",()=>{
 assert.equal(s.inList({column:"id",count:3,type:"integer",operator:"NOT IN"},"postgres").sql,'"id" NOT IN ($1, $2, $3)');
 for(const c of [{count:0,type:"text"},{count:201,type:"text"},{count:1,type:"text",operator:"IN; DROP"}])assert.throws(()=>s.inList(c));
});
test("generation rejects injected identifiers, duplicate columns and excess parameters",()=>{
 for(const c of [{table:"t;DROP",columns:[col("id")]},{table:"t",columns:[col("a"),col("A")]},{table:"t",columns:[col("a","raw")]},{table:"t",columns:[col("a"),col("b"),col("c")],rows:100}])assert.throws(()=>s.insert(c));
});
test("table definition uses controlled types and primary keys",()=>{
 const r=s.tableDefinition({table:"dbo.t",columns:[{name:"id",type:"integer",nullable:false},{name:"name",type:"varchar",length:100,nullable:true}],primaryKey:["id"]});
 assert.equal(r.sql,"CREATE TABLE [dbo].[t] (\n    [id] INT NOT NULL,\n    [name] NVARCHAR(100) NULL,\n    PRIMARY KEY ([id])\n);");
 assert.equal(s.sqlType({type:"decimal",precision:10,scale:2},"postgres"),"DECIMAL(10, 2)");
 assert.equal(s.sqlType({type:"varchar",length:100},"sqlite"),"TEXT");
});
test("DDL rejects nullable key, unknown key, raw type and invalid scale",()=>{
 for(const c of [{columns:[{name:"id",type:"integer",nullable:true}],primaryKey:["id"]},{columns:[{name:"id",type:"integer",nullable:false}],primaryKey:["x"]},{columns:[{name:"id",type:"INT); DROP",nullable:false}]},{columns:[{name:"id",type:"decimal",precision:3,scale:4,nullable:false}]}])assert.throws(()=>s.tableDefinition({table:"t",...c}));
});
test("index keys and includes use dialect restrictions",()=>{
 const c={table:"dbo.t",name:"ix_t",keys:[{column:"id",direction:"DESC"}],include:["status"],unique:true};
 assert.equal(s.indexScript(c).sql,"CREATE UNIQUE INDEX [ix_t] ON [dbo].[t] ([id] DESC) INCLUDE ([status]);");
 assert.throws(()=>s.indexScript(c,"mysql"));
 assert.throws(()=>s.indexScript({...c,include:["ID"]}));
 assert.throws(()=>s.indexScript({...c,keys:[{column:"id",direction:"DESC; DROP"}]}));
});
test("transaction defaults to rollback, dialect and error handling explicit",()=>{
 assert.match(s.transaction({}).sql,/ROLLBACK;$/);
 assert.match(s.transaction({kind:"commit"},"mysql").sql,/^START TRANSACTION;[\s\S]*COMMIT;$/);
 assert.match(s.transaction({errorHandling:true}).sql,/IF XACT_STATE\(\) <> 0 ROLLBACK;/);
 assert.throws(()=>s.transaction({errorHandling:true},"sqlite"));
 assert.throws(()=>s.transaction({kind:"COMMIT; DROP"}));
});
test("procedure is a bounded SQL Server template with no interpolated body",()=>{
 const r=s.procedure({name:"dbo.p",parameters:[{name:"id",type:"integer"}],body:"DROP TABLE t"});
 assert.match(r.sql,/CREATE PROCEDURE \[dbo\]\.\[p\]\n    @id INT/);
 assert.doesNotMatch(r.sql,/DROP TABLE/);
 assert.throws(()=>s.procedure({name:"p"},"postgres"));
 assert.throws(()=>s.procedure({name:"p",parameters:[{name:"x; DROP",type:"integer"}]}));
});

test("independent preview numbering for all parameter styles",()=>{
 const c={table:"t",assignments:[col("a"),col("b")],conditions:[col("id"),col("tenant")]};
 for(const [d,first,original] of [["sqlserver","@p1","@p3"],["mysql","?","?"],["postgres","$1","$3"],["sqlite","?1","?3"]]){
  const r=s.update(c,d);assert.equal(r.previewParameters[0].placeholder,first);
  assert.equal(r.previewParameters[0].originalPlaceholder,original);
  assert.deepEqual(r.previewParameters.map(x=>x.originalOrdinal),[3,4]);
  assert.ok(r.preview.includes(first));
 }
});

test("SQLite index template refuses qualified table target instead of emitting invalid syntax",()=>{const s=require("../assets/js/sql-scripts.js");assert.throws(()=>s.indexScript({name:"ix",table:"main.t",keys:[{column:"id",direction:"ASC"}]},"sqlite"),/qualified index/)});
