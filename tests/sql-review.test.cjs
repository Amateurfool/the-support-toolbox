const test=require("node:test"),assert=require("node:assert/strict"),r=require("../assets/js/sql-review.js");
test("formatter keeps spelling and literals while breaking clauses",()=>{
 const s="select Name, 'FROM' from dbo.t where ID = @id order by Name";
 assert.equal(r.format(s).sql,"select Name, 'FROM'\nfrom dbo.t\nwhere ID = @id\norder by Name");
});
test("formatter preserves comments, physical lines and join modifiers",()=>{
 const s="SELECT x -- keep\nFROM t LEFT OUTER JOIN u ON t.id=u.id\nGO\nSELECT 1";
 const q=r.format(s).sql;
 assert.match(q,/-- keep\nFROM/);
 assert.match(q,/LEFT OUTER JOIN/);
 assert.match(q,/\nGO\n/);
});
test("formatter refuses executable comment and unknown tokens",()=>{
 assert.throws(()=>r.format("/*! DELETE FROM t */","mysql"),/Unsupported/);
 assert.throws(()=>r.format("SELECT \x60x\x60"),/Unsupported/);
});
test("explanation does not infer safety from SELECT or WHERE",()=>{
 const a=r.explain("SELECT * INTO t FROM u; DELETE FROM t WHERE id=@id;");
 assert.match(a.segments[0].description,/writing may/);
 assert.match(a.segments[1].findings.join(" "),/does not establish/);
 assert.match(a.notice,/no guarantee/);
});
test("comparison preserves literals and comments",()=>{
 assert.equal(r.compare("SELECT   1","SELECT 1","sqlserver","horizontal-space").identical,true);
 assert.equal(r.compare("SELECT 'a  b'","SELECT 'a b'","sqlserver","horizontal-space").identical,false);
 assert.equal(r.compare("SELECT 1 -- a","SELECT 1 -- b").identical,false);
 assert.equal(r.compare("SELECT\n1","SELECT 1","sqlserver","horizontal-space").identical,false);
});
test("comparison reports capped positional differences",()=>{
 const a=r.compare("a ".repeat(110),"b ".repeat(110));
 assert.equal(a.differenceCount,110);
 assert.equal(a.differences.length,100);
 assert.equal(a.truncated,true);
});
test("restricted DELETE preview preserves values and parameters",()=>{
 const a=r.preview("DELETE FROM dbo.Bookings WHERE BookingID=@id AND Status=N'O''Brien';");
 assert.equal(a.sql,"SELECT *\nFROM [dbo].[Bookings]\nWHERE [BookingID] = @id AND [Status] = N'O''Brien';");
 assert.match(a.notice,/does not establish/);
});
test("preview rejects unsafe or ambiguous shapes",()=>{
 for(const s of [
 "DELETE FROM t","DELETE FROM t WHERE 1=1","DELETE FROM t WHERE id=1 OR id=2",
 "DELETE FROM t WHERE id=1 AND","DELETE FROM t WHERE id=1; DROP TABLE t",
 "DELETE FROM t WHERE id=(SELECT id FROM u)","DELETE TOP (1) FROM t WHERE id=1",
 "DELETE FROM t WHERE id=1 -- comment","UPDATE t SET a=2 WHERE id=1",
 "DELETE t FROM t JOIN u ON t.id=u.id WHERE t.id=1","DELETE FROM t WHERE id=@@SPID",
 "DELETE FROM t WHERE id=1\nGO","DELETE FROM t WHERE id=1+2"
 ])assert.throws(()=>r.preview(s),undefined,s);
 assert.throws(()=>r.preview("DELETE FROM t WHERE id=1","postgres"));
});
