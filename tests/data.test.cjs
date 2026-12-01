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
