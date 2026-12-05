"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),c=require("../assets/js/api-contract.js");
const spec={openapi:"3.1.0",paths:{"/items":{parameters:[{name:"page",in:"query"}],get:{parameters:[{name:"page",in:"query",required:true},{name:"X-Api-Key",in:"header"},{$ref:"https://example.test/ref"}],responses:{"200":{description:"ok"},"404":{$ref:"#/components/responses/NotFound"}}}}},components:{securitySchemes:{Bearer:{type:"http",scheme:"bearer"}}}};
test("OpenAPI catalogue selects metadata and does not resolve references",()=>{
 const v=c.catalogue({text:JSON.stringify(spec),offset:0,pageSize:20});
 assert.equal(v.total,1);assert.equal(v.version,"3.1.0");assert.equal(v.endpoints[0].method,"GET");
 assert.deepEqual(v.endpoints[0].parameters,[{name:"page",location:"query",required:true},{name:"[sensitive-field]",location:"header",required:false}]);
 assert.equal(v.unresolvedSelectedRefs,2);assert.deepEqual(v.securitySchemeNames,["Bearer"]);
 assert.ok(!JSON.stringify(v).includes("https://example.test/ref"));
 assert.throws(()=>c.catalogue({text:'{"openapi":"2.0","paths":{}}'}));
 assert.throws(()=>c.catalogue({text:"openapi: 3.1.0"}));
 assert.throws(()=>c.catalogue({text:JSON.stringify(spec),offset:2}));
});
test("OpenAPI comparison reports selected changes and unresolved evidence, not compatibility",()=>{
 const b=structuredClone(spec);b.openapi="3.0.3";b.paths["/items"].get.parameters[0].required=false;
 b.paths["/items"].get.responses["201"]={description:"created"};delete b.paths["/items"].get.responses["404"];
 b.paths["/other"]={post:{responses:{"200":{description:"ok"}}}};
 const x=c.compare({a:JSON.stringify(spec),b:JSON.stringify(b)});
 assert.deepEqual(x.endpointCounts,[1,2]);assert.ok(x.changes.some(d=>d.kind==="parameter-required-changed"));
 assert.ok(x.changes.some(d=>d.kind==="response-key-added"));assert.ok(x.changes.some(d=>d.kind==="response-key-removed"));
 assert.ok(x.changes.some(d=>d.kind==="endpoint-added"));assert.ok(x.changes.some(d=>d.kind==="unresolved-selected-reference"));
 assert.match(x.limitations[0],/not a breaking-change/);
});
test("literal mapping preserves exact numbers, null, missing and array order",()=>{
 const x=c.mapping({source:'{"a":{"id":9007199254740993},"b":null,"c":["x","y"]}',mappings:[{from:["a","id"],to:["customer","id"]},{from:["b"],to:["nullable"]},{from:["c",0],to:["items",0]},{from:["c",1],to:["items",1]},{from:["missing"],to:["absent"]}]});
 assert.equal(x.output,'{"customer":{"id":9007199254740993},"nullable":null,"items":["x","y"]}');
 assert.deepEqual(x.issues,[{mapping:4,state:"missing"}]);
 for(const mappings of [[{from:["a"],to:["__proto__"]}],[{from:["a"],to:["x"]},{from:["b"],to:["x"]}],[{from:["a"],to:["x",1]}],[{from:["a"],to:["x"]},{from:["b"],to:["x","more"]}]])assert.throws(()=>c.mapping({source:'{"a":1,"b":2}',mappings}));
 assert.throws(()=>c.mapping({source:'{"a":{"accessToken":"example"}}',mappings:[{from:["a"],to:["x"]}]}));
});
