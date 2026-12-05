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
