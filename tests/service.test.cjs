const test=require("node:test"),assert=require("node:assert/strict"),s=require("../assets/js/service.js");
test("bug report keeps steps and identifies missing fields",()=>{const r=s.report("bug-report-builder",{title:"Example",steps:"1. Start\n2. Retry"});assert.match(r,/Steps to reproduce\n1\. Start\n2\. Retry/);assert.match(r,/Expected behaviour\n\[Not provided\]/)});
test("all four structured report definitions",()=>{for(const [id,d] of Object.entries(s.definitions)){assert.ok(s.report(id,d.example,"markdown").startsWith("# "+d.title));assert.throws(()=>s.report(id,{}))}});
test("unknown report and format rejected",()=>{assert.throws(()=>s.report("constructor",{}));assert.throws(()=>s.report("bug-report-builder",{title:"x"},"html"))});
test("response replaces known placeholders once and retains literal content",()=>assert.equal(s.response("{{issue}}: {{next}} — {{sender}}",{issue:"{{next}}",next:"Check",sender:"Support"}),"{{next}}: Check — Support"));
test("response missing placeholders identified",()=>assert.equal(s.response("{{issue}} {{unknown}}",{}),"[Not provided] {{unknown}}"));
test("checklist completion and observations",()=>{const r=s.checklist([{step:"Check log",done:true,notes:"No error"},{step:"Retry",done:false}]);assert.match(r,/1\/2 completed/);assert.match(r,/\[x\] Check log/);assert.match(r,/Outstanding actions\n- Retry/)});
test("empty checklist rejected",()=>assert.throws(()=>s.checklist([])));
test("timeline sorts by absolute instant with stable equal-time order",()=>{const r=s.timeline([{time:"2026-01-01T11:00+01:00",event:"First"},{time:"2026-01-01T09:00Z",event:"Earlier"},{time:"2026-01-01T10:00Z",event:"Equal"}]);assert.ok(r.indexOf("Earlier")<r.indexOf("First"));assert.ok(r.indexOf("First")<r.indexOf("Equal"))});
test("timeline rejects ambiguous and invalid dates",()=>{for(const v of ["2026-01-01T10:00","2026-02-30T10:00Z","2026-01-01T24:00Z","2026-01-01T10:00+24:00"])assert.throws(()=>s.parseTimestamp(v))});
test("timeline offset and leap day",()=>assert.equal(new Date(s.parseTimestamp("2024-02-29T00:30+01:00")).toISOString(),"2024-02-28T23:30:00.000Z"));
test("default matrix all combinations",()=>{for(let i=1;i<=3;i++)for(let j=1;j<=3;j++)assert.equal(s.priority(i,j).priority,i+j-1)});
test("custom matrix and invalid choices",()=>{assert.equal(s.priority(1,1,[[2,2,3],[2,3,4],[3,4,5]]).priority,2);assert.throws(()=>s.priority(0,1));assert.throws(()=>s.priority(1,1,[[0]]))});
test("input limits",()=>{assert.throws(()=>s.response("x".repeat(50001),{}));assert.throws(()=>s.checklist(Array(101).fill({step:"x"})));assert.throws(()=>s.timeline(Array(101).fill({})))});

test("response template expansion is bounded without recursive replacement",()=>{assert.throws(()=>s.response("{{issue}}".repeat(200),{issue:"x".repeat(50000)}),/Response expansion limit/);assert.equal(s.response("{{issue}} {{issue}}",{issue:"{{next}}"}),"{{next}} {{next}}")});
