const test=require("node:test"),assert=require("node:assert/strict"),d=require("../assets/js/data.js");
test("JSON format and invalid input",()=>{assert.equal(d.json('{"a":1}',true),'{"a":1}');assert.throws(()=>d.json("{"))});
test("CSV quoted multiline and escaped quote",()=>assert.deepEqual(d.csv('a,b\r\n"x,y","z\n""q"""'),[["a","b"],["x,y",'z\n"q"']]));
test("CSV malformed quotes rejected",()=>assert.throws(()=>d.csv('a,"b')));
test("CSV duplicate headers rejected",()=>assert.throws(()=>d.records("a,a\n1,2")));
test("CSV keyed comparison",()=>assert.equal(d.compare("id,v\n1,a","id,v\n1,b","id").changed.length,1));
test("CSV duplicate keys rejected",()=>assert.throws(()=>d.compare("id\n1\n1","id\n1","id")));
test("clean list",()=>assert.equal(d.clean(" a\na\n\nb"),"a\nb"));
test("UTF8 encoding roundtrip",()=>{for(const m of ["hex","base64","url"])assert.equal(d.encode(d.encode("£ café",m),"un"+m),"£ café")});
