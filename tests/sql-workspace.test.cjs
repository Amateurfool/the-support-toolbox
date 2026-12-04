const test=require("node:test"),assert=require("node:assert/strict"),W=require("../assets/js/sql-workspace.js");
const c={count:5,seed:42,columns:[{name:"id",kind:"sequence"},{name:"guid",kind:"guid"},{name:"status",kind:"status"},{name:"amount",kind:"decimal",min:1,max:10},{name:"optional",kind:"integer",nullPercent:100}]};
test("seeded synthetic fixtures are repeatable and bounded",()=>{
 const a=W.generate(c);assert.deepEqual(a,W.generate(c));assert.notDeepEqual(a.rows,W.generate({...c,seed:43}).rows);assert.deepEqual(a.rows.map(r=>r[0]),[1,2,3,4,5]);assert.ok(a.rows.every(r=>r[4]===null&&r[3]>=1&&r[3]<=10&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(r[1])));
});
test("generator rejects invalid count, duplicate names and types",()=>{
 for(const x of [{...c,count:1001},{...c,columns:[{name:"x",kind:"raw"}]},{...c,columns:[{name:"x",kind:"integer"},{name:"X",kind:"integer"}]},{...c,columns:[{name:"x",kind:"decimal",min:3,max:2}]}])assert.throws(()=>W.generate(x));
});
test("JSON and CSV/TSV exports preserve synthetic records",()=>{
 const a=W.generate(c);assert.equal(JSON.parse(W.exportData(a).text).length,5);assert.match(W.exportData(a,"csv").text,/^"id","guid"/);assert.match(W.exportData(a,"tsv").text,/^"id"\t"guid"/);
 const hostile={columns:[{name:"name",kind:"name"}],rows:[["=1+1"],["a,b"],["x\"y"]]};
 assert.match(W.exportData(hostile,"csv").text,/"'=1\+1"/);assert.match(W.exportData(hostile,"csv").text,/"x""y"/);
});
test("SQL export uses bounded statements and separate binding sets",()=>{
 const a=W.generate({...c,count:100});const r=W.exportData(a,"sql","postgres","fixtures");
 assert.equal(r.parameters.length,3);assert.equal(r.parameters[0].bindings.length,200);assert.equal(r.parameters[1].bindings[0].placeholder,"$1");assert.equal(r.parameters[0].bindings[0].value,1);assert.doesNotMatch(r.text,new RegExp(a.rows[0][1]));assert.throws(()=>W.exportData(a,"sql","sqlserver","t;DROP"));
});
test("scratchpad tabs, explicit import/export and destruction",()=>{
 const s=W.scratchpad(),id=s.get().active;s.update(id,{title:"First",sql:"SELECT 1",notes:"synthetic"});
 const second=s.add({title:"Second",dialect:"postgres",sql:"SELECT 2",notes:""});s.select(id);assert.equal(s.get().active,id);
 const text=s.serialize();const t=W.scratchpad();t.restore(text);assert.equal(t.get().tabs.length,2);assert.equal(t.get().tabs[0].sql,"SELECT 1");assert.equal(t.get().active,t.get().tabs[0].id);
 s.remove(second);assert.equal(s.get().tabs.length,1);s.destroy();assert.throws(()=>s.get());
});
test("scratchpad invalid import is atomic; snapshots are copies",()=>{
 const s=W.scratchpad(),id=s.get().active;s.update(id,{sql:"SELECT 1"});const before=s.serialize();assert.throws(()=>s.restore('{"version":1,"tabs":[{"title":"x"}],"activeIndex":0}'));assert.equal(s.serialize(),before);const a=s.get();a.tabs[0].sql="changed";assert.equal(s.get().tabs[0].sql,"SELECT 1");for(let i=0;i<9;i++)s.add();assert.throws(()=>s.add());
});
