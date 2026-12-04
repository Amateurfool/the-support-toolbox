const test=require("node:test"),assert=require("node:assert/strict"),{analyze}=require("../assets/js/sql-analysis.js");
test("segments ignore literal, quoted and commented command words",()=>{
 const a=analyze("SELECT 'DELETE; DROP', [UPDATE] -- TRUNCATE\nFROM t; SELECT @id;");
 assert.equal(a.segments.length,2);
 assert.deepEqual(a.segments[0].commandKeywords,["SELECT"]);
 assert.deepEqual(a.segments[1].parameters,["@id"]);
});
test("standalone SQL Server GO with repeats, CRLF and comments",()=>{
 const a=analyze("SELECT 1\r\nGO 3 -- repeat\r\nSELECT 2\n go\nSELECT 3");
 assert.deepEqual(a.segments.map(s=>s.batch),[1,2,3]);
 assert.deepEqual(a.batches.map(b=>b.repeat),["3","1"]);
 assert.match(a.warnings.join(" "),/repeat/);
});
test("GO inside quoted/commented text or other dialect does not split",()=>{
 const a=analyze("SELECT 'a\nGO\nb'; /*\nGO\n*/ SELECT 2; SELECT GO FROM t");
 assert.equal(a.batches.length,0);
 assert.equal(analyze("SELECT 1\nGO\nSELECT 2","postgres").batches.length,0);
});
test("nested WHERE does not count as outer WHERE",()=>{
 const a=analyze("UPDATE t SET x=(SELECT x FROM u WHERE id=1); DELETE FROM t WHERE id=@id");
 assert.match(a.segments[0].findings.join(" "),/without a top-level WHERE/);
 assert.match(a.segments[1].findings.join(" "),/does not establish/);
});
test("compound and undelimited commands remain explicitly ambiguous",()=>{
 const a=analyze("WITH c AS (SELECT id FROM t) DELETE FROM u WHERE id IN (SELECT id FROM c); SELECT 1 DROP TABLE t");
 assert.match(a.segments[0].findings.join(" "),/Compound/);
 assert.match(a.segments[1].findings.join(" "),/High-impact/);
 assert.match(a.segments[1].findings.join(" "),/Multiple command/);
});
test("MySQL executable comment not silently dismissed",()=>{
 const a=analyze("/*! DELETE FROM t */","mysql");
 assert.match(a.segments[0].findings.join(" "),/executable directive/);
});
test("Postgres dollar quoted procedure bodies do not create fake segments",()=>{
 const a=analyze("CREATE FUNCTION f() RETURNS void AS $$ BEGIN DELETE FROM t; END $$ LANGUAGE plpgsql; SELECT 1","postgres");
 assert.equal(a.segments.length,2);
 assert.match(a.segments[0].findings.join(" "),/Compound/);
});
test("bounds segment count and rejects malformed input",()=>{
 assert.throws(()=>analyze("SELECT 1;".repeat(2001)),/segment limit/);
 assert.throws(()=>analyze("SELECT 'x"),/Unclosed/);
});
