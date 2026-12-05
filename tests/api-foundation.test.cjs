"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const m=require("../assets/js/api-model.js"),r=require("../assets/js/api-request.js");
const p=m.parseJSON;
test("API JSON exact decimal identity and structural comparison",()=>{
 assert.equal(m.compareNumber("9007199254740993","9007199254740992"),1);
 assert.equal(m.compareNumber("1.00e2","100"),0);
 assert.equal(m.compareNumber("-0","0"),0);
 assert.equal(m.compareNumber("-1.2","-1.19"),-1);
 assert.equal(m.equal(p('{"a":[1,null],"b":true}'),p('{"b":true,"a":[1.0,null]}')),true);
 assert.equal(m.equal(p('[1,2]'),p('[2,1]')),false);
 assert.equal(m.equal(p('{"a":null}'),p('{}')),false);
 assert.equal(m.stringify(p('{"id":9007199254740993}')),'{"id":9007199254740993}');
});
test("API JSON rejects invalid or ambiguous evidence",()=>{
 for(const v of ['{"a":1,"a":2}','{"a":1,"\\u0061":2}','{"__proto__":{}}','{"constructor":1}','[1,]','{"a":1,}','01','1e999','1.','true false','"\\ud800"','"\u0001"','[',''])assert.throws(()=>p(v),v);
 assert.throws(()=>p("[".repeat(33)+"0"+"]".repeat(33)));
 assert.throws(()=>p("[1,2]",{maxNodes:2}));
 assert.throws(()=>p('"abcd"',{maxBytes:5}));
 assert.throws(()=>m.decode(Uint8Array.from([0xc0,0x80])));
 assert.equal(m.decode(Uint8Array.from([239,187,191,123,125])),"{}");
 assert.equal(m.bytes("😀",4),4);
 assert.throws(()=>m.bytes("😀",3));
});
test("API query preserves duplicates and explicitly encodes form spaces",()=>{
 const pairs=[["q","a b+c&d"],["q",""],["name","café"]];
 assert.equal(r.query(pairs).text,"q=a%20b%2Bc%26d&q=&name=caf%C3%A9");
 assert.equal(r.query(pairs,"form").text,"q=a+b%2Bc%26d&q=&name=caf%C3%A9");
 assert.throws(()=>r.query([["access_token","synthetic"]]));
 assert.throws(()=>r.query([["apiKey","synthetic"]]));
 assert.throws(()=>r.query([["a","\r\n"]]));
 assert.throws(()=>r.query(Array.from({length:201},()=>["a","b"])));
});
test("API headers retain case-insensitive duplicates, reject secrets and injection",()=>{
 assert.deepEqual(r.headers([["Accept","application/json"],["accept","text/plain"]]).duplicates,["accept"]);
 for(const name of ["Authorization","Cookie","X-Api-Key","Host","Content-Length","Transfer-Encoding","X-HTTP-Method-Override","bad name","x\r\nnew"])assert.throws(()=>r.headers([[name,"test"]]),name);
 assert.throws(()=>r.headers([["Accept","a\r\nSet-Cookie: x"]]));
 assert.throws(()=>r.headers([["Accept","é"]]));
 assert.throws(()=>r.headers(Array.from({length:201},()=>["Accept","x"])));
});
test("API endpoints require explicit canonical HTTP(S), no credentials or fragments",()=>{
 assert.equal(r.endpoint("https://api.example.test/v1/customers"),"https://api.example.test/v1/customers");
 for(const u of ["file:///tmp/test","https://u:p@example.test/","https://example.test/a#b","https://example.test/a?q=b","https://example.test/a/../b","https://EXAMPLE.test/","https://example.test","https://example.test/%0d","https://example.test/%ZZ","https://example.test\\@evil.test/"])assert.throws(()=>r.endpoint(u),u);
});
const base={method:"GET",url:"https://api.example.test/v1/customers",queryPairs:[["page","1"]],headerPairs:[["Accept","application/json"]],bodyKind:"none",bodyText:"",authPlaceholder:"none"};
test("API request preview never accepts live auth or GET body",()=>{
 const out=r.request(base);
 assert.equal(out.url,"https://api.example.test/v1/customers?page=1");
 assert.equal(out.auth.credentialAccepted,false);
 assert.match(out.warnings[0],/no request sent/i);
 assert.throws(()=>r.request({...base,bodyKind:"text",bodyText:"example"}));
 assert.throws(()=>r.request({...base,authPlaceholder:"real-token"}));
 assert.throws(()=>r.request({...base,token:"fake"}));
 assert.throws(()=>r.request({...base,method:"TRACE"}));
 const post=r.request({...base,method:"POST",bodyKind:"json",bodyText:'{"id":9007199254740993}',authPlaceholder:"bearer-placeholder"});
 assert.equal(post.bodyText,'{"id":9007199254740993}');
 assert.equal(post.headers.length,1);
 assert.equal(post.auth.credentialAccepted,false);
 assert.throws(()=>r.request({...base,method:"POST",bodyKind:"json",bodyText:'{"accessToken":"fictional"}'}));
 assert.throws(()=>r.request({...base,method:"POST",bodyKind:"json",bodyText:'{"x":1,"x":2}'}));
});

test("API canonical form body and malformed form rejection",()=>{
 const f={...base,method:"POST",bodyKind:"form",bodyText:"q=a+b&q="};
 assert.equal(r.request(f).bodyText,"q=a+b&q=");
 for(const bodyText of ["q=a%20b","q","=x","q=%ZZ","token=fake"])assert.throws(()=>r.request({...f,bodyText}));
});
test("API worker validates revisions and transactional evidence import",async()=>{
 const {makeSession}=require("../assets/js/api-worker.js");
 const s=makeSession();let id=0;
 const send=(op,args={},expectedRevision=0,generation=1)=>s.dispatch({v:1,generation,requestId:++id,expectedRevision,op,args});
 assert.equal((await send("status")).payload.code,"INIT_REQUIRED");
 assert.equal((await send("init")).type,"result");
 assert.equal((await send("request",base)).payload.method,"GET");
 const bad=await send("import",{kind:"json",origin:"manual",text:'{"x":1,"x":2}'});
 assert.equal(bad.type,"error");assert.equal(bad.revision,0);
 const good=await send("import",{kind:"json",origin:"synthetic",text:'{"x":9007199254740993}'});
 assert.equal(good.revision,1);assert.equal(good.payload.sources.length,1);
 assert.deepEqual(Object.keys(good.payload.sources[0]).sort(),["bytes","id","kind","origin","profile"]);
 assert.equal((await send("status")).payload.code,"STALE_OR_DUPLICATE_REQUEST");
 assert.equal((await send("status",{},1,2)).payload.code,"STALE_OR_DUPLICATE_REQUEST");
 assert.equal((await send("status",{},1)).payload.sources[0].id,"api-1");
 const removed=await send("remove",{id:"api-1"},1);
 assert.equal(removed.revision,2);assert.equal(removed.payload.totalBytes,0);
 const blob=await send("import",{kind:"json",origin:"imported",blob:new Blob(["{}"])},2);
 assert.equal(blob.revision,3);assert.equal(blob.payload.sources[0].id,"api-2");
 const reset=await send("reset",{},3);assert.equal(reset.revision,4);assert.equal(reset.payload.sources.length,0);
 assert.equal((await send("fetch",{},4)).payload.code,"UNSUPPORTED_OPERATION");
});

test("API worker initial source envelope and one-over rejection preserve evidence",async()=>{
 const {makeSession}=require("../assets/js/api-worker.js"),s=makeSession();let seq=0,rev=0;
 const send=async(op,args={})=>{const r=await s.dispatch({v:1,generation:1,requestId:++seq,expectedRevision:rev,op,args});rev=r.revision;return r};
 await send("init");const text="x".repeat(2097152);
 for(let n=1;n<=4;n++){const r=await send("import",{kind:"manual",origin:"synthetic",text});assert.equal(r.type,"result");assert.equal(r.payload.totalBytes,n*2097152)}
 const excess=await send("import",{kind:"manual",origin:"synthetic",text:"x"});assert.equal(excess.payload.code,"TOTAL_LIMIT");assert.equal(excess.revision,4);
 assert.equal((await send("status")).payload.totalBytes,8388608);
 await send("reset");assert.equal((await send("import",{kind:"manual",origin:"synthetic",blob:new Blob([text+"x"])})).payload.code,"BLOB_LIMIT");
 for(let n=0;n<8;n++)assert.equal((await send("import",{kind:"json",origin:"synthetic",text:"{}"})).type,"result");
 assert.equal((await send("import",{kind:"json",origin:"synthetic",text:"{}"})).payload.code,"UNSUPPORTED_OR_SOURCE_LIMIT");assert.equal((await send("status")).payload.sources.length,8);
});
