const test=require("node:test"),assert=require("node:assert/strict"),d=require("../assets/js/data.js");
test("JSON format and invalid input",()=>{assert.equal(d.json('{"a":1}',true),'{"a":1}');assert.throws(()=>d.json("{"))});
test("CSV quoted multiline and escaped quote",()=>assert.deepEqual(d.csv('a,b\r\n"x,y","z\n""q"""'),[["a","b"],["x,y",'z\n"q"']]));
test("CSV malformed quotes rejected",()=>assert.throws(()=>d.csv('a,"b')));
test("CSV duplicate headers rejected",()=>assert.throws(()=>d.records("a,a\n1,2")));
test("CSV keyed comparison",()=>assert.equal(d.compare("id,v\n1,a","id,v\n1,b","id").changed.length,1));
test("CSV duplicate keys rejected",()=>assert.throws(()=>d.compare("id\n1\n1","id\n1","id")));
test("clean list",()=>assert.equal(d.clean(" a\na\n\nb"),"a\nb"));
test("UTF8 encoding roundtrip",()=>{for(const m of ["hex","base64","url"])assert.equal(d.encode(d.encode("£ café",m),"un"+m),"£ café")});

test("CSV to JSON preserves text values",()=>assert.deepEqual(JSON.parse(d.convert("id,name\n001,A","csv","json")),[{id:"001",name:"A"}]));
test("JSON to TSV quotes delimiters",()=>assert.equal(d.convert('[{"a":"x\\ty"}]',"json","tsv"),'"a"\r\n"x\ty"'));
test("spreadsheet formula mitigation",()=>assert.equal(d.convert('[{"a":"=1+1"}]',"json","csv"),'"a"\r\n"\'=1+1"'));
test("nested JSON conversion rejected",()=>assert.throws(()=>d.convert('[{"a":{}}]',"json","csv")));
test("file inspection SHA256",async()=>{const f=new File(["abc"],"test.txt",{type:"text/plain"});const result=JSON.parse(await d.inspect(f));assert.equal(result.sha256,"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");assert.equal(result.size,3)});
test("XML DTD rejected before browser parsing",()=>assert.throws(()=>d.xml("<!DOCTYPE x><x/>"),/DTD/));

test("JSON formatter preserves exact number and duplicate key lexemes",()=>assert.equal(d.json(' { "id":9007199254740993, "id":1e400 } ',true),'{"id":9007199254740993,"id":1e400}'));
test("JSON indentation handles escaped quotes and arrays",()=>assert.equal(d.json(JSON.stringify({a:['x"y',2]})),JSON.stringify({a:['x"y',2]},null,2)));
test("unsafe conversion number rejected",()=>assert.throws(()=>d.convert('[{"id":9007199254740993}]',"json","csv"),/Unsafe/));
test("header-only missing key rejected",()=>assert.throws(()=>d.compare("name","id","id"),/Key column/));
test("CSV column limit enforced",()=>assert.throws(()=>d.csv(Array(1001).fill("a").join(",")),/Column limit/));
test("comparison identifies added removed and changed records",()=>{const r=d.compare("id,v\n1,a\n2,b","id,v\n2,c\n3,d","id");assert.deepEqual([r.added.length,r.removed.length,r.changed.length],[1,1,1])});
test("invalid UTF8 and hex rejected",()=>{assert.throws(()=>d.encode("ff","unhex"));assert.throws(()=>d.encode("f","unhex"))});

test("CSV repeated-header expansion is bounded before oversized JSON construction",()=>{const csv="h".repeat(20000)+"\n"+"x\n".repeat(500);assert.throws(()=>d.records(csv),/CSV record expansion limit/);assert.throws(()=>d.convert(csv,"csv","json"),/CSV record expansion limit/);assert.throws(()=>d.compare("id,"+"h".repeat(20000)+"\n"+Array.from({length:500},(_,i)=>i+",x").join("\n"),"id\nx","id"),/CSV record expansion limit/);assert.deepEqual(d.records("id,name\n1,Sample"),[{id:"1",name:"Sample"}])});
test("JSON nesting limit applies even to empty innermost containers",()=>{const nested=n=>"[".repeat(n)+"]".repeat(n);assert.equal(d.json(nested(100),true),nested(100));assert.throws(()=>d.json(nested(101),true),/nesting limit/)});
test("UTF-8 encoding preserves leading BOM and rejects unpaired surrogates",()=>{for(const mode of ["base64","hex"]){const value="\uFEFFExample \u{1F680}";assert.equal(d.encode(d.encode(value,mode),"un"+mode),value);assert.throws(()=>d.encode("\uD800",mode),/Invalid Unicode/)}});
