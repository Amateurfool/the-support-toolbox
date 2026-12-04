"use strict";
const {test}=require("node:test"), assert=require("node:assert/strict");
const {analyseHar,MAX_CHARS,MAX_ENTRIES}=require("../assets/js/network-evidence.js");
const entry=(status=200,extra={})=>({request:{url:"https://private.example/secret?token=abc",headers:[{name:"Authorization",value:"SECRET"}]},response:{status,content:{text:"PRIVATE BODY"}},time:40,timings:{dns:0,connect:-1,wait:30},...extra});
const har=entries=>JSON.stringify({log:{entries}});
test("aggregate classifies status, cache, service worker and explicit timeout",()=>{
 const r=analyseHar(har([entry(),entry(504,{_fetchedViaServiceWorker:true}),entry(0,{_error:"net::ERR_CONNECTION_TIMED_OUT"}),entry(302,{_fromDiskCache:true})]));
 assert.deepEqual(r.counts,{total:4,invalid:0,success:1,httpError:1,noStatus:1,otherStatus:1,timeouts:1,cacheMarked:1,serviceWorkerMarked:1});
});
test("excludes missing negative and nonnumeric timing, retains zero",()=>{
 const r=analyseHar(har([entry(),entry(200,{time:60,timings:{dns:"12",wait:10}})]));
 assert.deepEqual(r.timings.dns,{samples:1,medianMs:0,maxMs:0});
 assert.deepEqual(r.timings.connect,{samples:0,medianMs:null,maxMs:null});
 assert.deepEqual(r.timings.duration,{samples:2,medianMs:50,maxMs:60});
});
test("aggregate omits sensitive fields and arbitrary strings",()=>{
 const s=JSON.stringify(analyseHar(har([entry(0,{_error:"SECRET arbitrary",_connectionId:"private-id"})])));
 for(const secret of ["private.example","secret?","token=abc","SECRET","PRIVATE BODY","private-id"])assert.ok(!s.includes(secret));
});
test("counts invalid rows and handles empty captures",()=>{
 assert.equal(analyseHar(har([null,{},entry(200,{request:{url:"javascript:alert(1)"}})])).counts.invalid,3);
 assert.equal(analyseHar(har([])).timings.wait.samples,0);
});
test("rejects malformed JSON and bounded inputs",()=>{
 assert.throws(()=>analyseHar("{"),/Invalid HAR/);
 assert.throws(()=>analyseHar("{}"),/entries missing/);
 assert.throws(()=>analyseHar(" ".repeat(MAX_CHARS+1)),/size/);
 assert.throws(()=>analyseHar(har(Array(MAX_ENTRIES+1).fill(null))),/limit/);
});
test("strict markers and invalid status do not imply success",()=>{
 const r=analyseHar(har([entry("200",{_fromCache:"false",_fetchedViaServiceWorker:"true"}),entry(700)]));
 assert.equal(r.counts.noStatus,2);assert.equal(r.counts.success,0);assert.equal(r.counts.cacheMarked,0);assert.equal(r.counts.serviceWorkerMarked,0);
});

test("comparison preserves missing values, valid-entry denominators and explicit comparable gate",()=>{const {comparison}=require("../assets/js/network-evidence.js");const a=analyseHar(har([entry(0,{_error:"net::ERR_CONNECTION_TIMED_OUT",time:100}),null,entry(200,{time:300})])),b=analyseHar(har([entry(200,{time:50})]));const roles=[{observedSeconds:12,har:a},{observedSeconds:2,har:b},{observedSeconds:null,har:null}];const pending=comparison(roles,false);assert.equal(pending.deltas,null);assert.equal(pending.values[0].explicitTimeoutPercent,50);assert.equal(pending.values[2].explicitTimeoutPercent,null);const done=comparison(roles,true);assert.equal(done.deltas[0].affectedMinusOtherSeconds,10);assert.equal(done.deltas[0].affectedMinusOtherMedianMs.duration,150);assert.equal(done.deltas[1].affectedMinusOtherMedianMs.duration,null);assert.equal(done.deltas[0].affectedMinusOtherMedianMs.connect,null)});

test("HAR status outside HTTP range remains unknown and array response rejected",()=>{const r=analyseHar(har([entry(99),entry(200,{response:[]})]));assert.equal(r.counts.noStatus,1);assert.equal(r.counts.invalid,1);assert.equal(r.counts.otherStatus,0)});

test("selected Windows connection flags stay independent and omit host metadata",()=>{const {windowsConnection}=require("../assets/js/network-evidence.js");const r=windowsConnection("ComputerName : SECRET\nRemoteAddress : 192.0.2.1\nRemotePort : 443\nTcpTestSucceeded : True\nPingSucceeded : False\nPingReplyDetails (RTT) : 10 ms");assert.deepEqual(r,{remotePort:443,tcpTestSucceeded:true,pingSucceeded:false,pingReplyRttMs:null});assert.ok(!JSON.stringify(r).includes("SECRET"));assert.equal(windowsConnection("PingSucceeded : True\nPingReplyDetails (RTT) : 10 ms").pingReplyRttMs,10);assert.equal(windowsConnection(""),null);assert.throws(()=>windowsConnection("TcpTestSucceeded : True\nTcpTestSucceeded : False"),/Duplicate/);assert.throws(()=>windowsConnection("x".repeat(20001)),/limit/)});
