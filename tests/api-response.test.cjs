"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),r=require("../assets/js/api-response.js");
const base={status:200,headers:[["Content-Type","application/json"],["Set-Cookie","secret-example"],["Link","<https://example.test/private>; rel=next"]],bodyKind:"json",bodyText:'{"id":9007199254740993,"name":null}',origin:"synthetic"};
test("response summary minimises evidence and distinguishes reported data",()=>{
 const s=r.summary(base);assert.equal(s.status,200);assert.equal(s.sensitiveHeaderCount,1);assert.equal(s.headerPresence.link,1);assert.equal(s.jsonRoot,"object");
 assert.ok(!JSON.stringify(s).includes("secret-example"));assert.ok(!JSON.stringify(s).includes("private"));assert.ok(!JSON.stringify(s).includes("9007199254740993"));
 assert.throws(()=>r.summary({...base,status:600}));assert.throws(()=>r.summary({...base,headers:[["Accept","a\r\nb"]]}));
});
test("response comparison distinguishes exact number, missing, null and header change",()=>{
 const b={...base,status:201,bodyText:'{"id":9007199254740992,"extra":null}',headers:[["Content-Type","text/plain"]]};
 const x=r.compare(base,b);assert.equal(x.status.changed,true);assert.deepEqual(x.selectedHeaderChanges,["content-type"]);
 assert.deepEqual(x.differences,[{path:["id"],kind:"value-changed"},{path:["name"],kind:"removed"},{path:["extra"],kind:"added"}]);
 assert.equal(r.compare({...base,bodyText:"1.00"},{...base,bodyText:"1"}).differences.length,0);
 assert.equal(r.compare({...base,bodyText:"[1,2]"},{...base,bodyText:"[2,1]"}).differences.length,2);
 const x2=r.compare({...base,bodyText:'{"access_token":"x"}'},{...base,bodyText:'{"access_token":"y"}'});
 assert.deepEqual(x2.differences,[{path:["[sensitive-field]"],kind:"value-changed"}]);
});
test("problem details inspector reports mismatch without exposing detail",()=>{
 const x=r.errorInspector({...base,status:400,bodyText:'{"status":404,"title":"not found","detail":"private-marker","correlationId":"123"}'});
 assert.equal(x.statusMismatch,true);assert.equal(x.reportedBodyStatus,404);assert.equal(x.selectedFieldTypes.correlationId,"string");assert.ok(!JSON.stringify(x).includes("private-marker"));
});
test("pagination reports relation metadata but never a cursor or link target",()=>{
 const x=r.pagination({page:"2",offset:"10",limit:"10",total:null,cursor:"opaque-marker",link:'<https://example.test/secret>; rel="next prev", <https://example.test/first>; rel=first'});
 assert.deepEqual(x.relations,["next","prev","first"]);assert.equal(x.cursorPresent,true);assert.ok(!JSON.stringify(x).includes("opaque-marker"));assert.ok(!JSON.stringify(x).includes("https://"));
 assert.throws(()=>r.pagination({page:"-1"}));assert.throws(()=>r.pagination({link:"<a>; rel=next,"}));
});
test("Retry-After interpretation requires explicit dates and never schedules work",()=>{
 assert.equal(r.retry({status:429,retryAfter:"120"}).interpretation.seconds,120);
 const x=r.retry({status:503,retryAfter:"Sat, 05 Dec 2026 08:05:00 GMT",referenceUtc:"2026-12-05T08:00:00Z"});
 assert.equal(x.interpretation.secondsFromReference,300);assert.equal(x.interpretation.elapsed,false);
 assert.throws(()=>r.retry({status:429,retryAfter:"Sat, 05 Dec 2026 08:05:00 GMT",referenceUtc:"2026-12-05T08:00:00"}));
 assert.throws(()=>r.retry({status:429,retryAfter:"Fri, 05 Dec 2026 08:05:00 GMT",referenceUtc:"2026-12-05T08:00:00Z"}));
 assert.throws(()=>r.retry({status:429,retryAfter:0}));
});
test("content type inspector distinguishes declared and selected syntax",()=>{
 const x=r.contentType({value:"application/problem+json; charset=utf-8",bodyKind:"json",bodyText:"{}"});assert.equal(x.consistent,true);assert.equal(x.syntax,"supported-json-syntax");
 assert.equal(r.contentType({value:"text/plain",bodyKind:"json",bodyText:"{}"}).consistent,false);
 assert.throws(()=>r.contentType({value:"application/json; charset=utf-8; Charset=utf-8",bodyKind:"json",bodyText:"{}"}));
 assert.throws(()=>r.contentType({value:"application/json\r\n; charset=utf-8",bodyKind:"json",bodyText:"{}"}));
});
