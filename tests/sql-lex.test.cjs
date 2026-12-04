const test=require("node:test"),assert=require("node:assert/strict");
const {tokenize,MAX_INPUT,MAX_DEPTH}=require("../assets/js/sql-lex.js");
const significant=s=>tokenize(s).filter(t=>!["space","comment"].includes(t.type));
test("lexer preserves source and offsets",()=>{
 const s="SELECT N'O''Brien', [a]]b], \"x\" FROM dbo.t -- DROP\nWHERE id=@id;";
 const t=tokenize(s);assert.equal(t.map(x=>x.text).join(""),s);
 for(const x of t)assert.equal(s.slice(x.start,x.end),x.text);
 assert.equal(t.find(x=>x.type==="string").text,"N'O''Brien'");
 assert.equal(t.find(x=>x.type==="identifier").text,"[a]]b]");
 assert.equal(t.find(x=>x.type==="variable").text,"@id");
 assert.ok(!significant(s).some(x=>x.text==="DROP"));
});
test("nested T-SQL comments do not leak keywords",()=>{
 const t=significant("SELECT /* outer /* DROP */ DELETE */ 1");
 assert.deepEqual(t.map(x=>x.text),["SELECT","1"]);
});
test("quoted semicolons and parentheses are opaque",()=>{
 assert.deepEqual(significant("SELECT ');(' , [x;y]").map(x=>x.depth),[0,0,0,0]);
});
test("tracks nested query depth",()=>{
 const t=significant("SELECT (SELECT 1) FROM t");
 assert.deepEqual(t.filter(x=>x.text==="SELECT").map(x=>x.depth),[0,1]);
});
test("rejects malformed quoting, comments and balance",()=>{
 for(const s of ["'abc","[abc","\"abc","/*x","SELECT (1","SELECT )","SELECT \0"])assert.throws(()=>tokenize(s));
});
test("limits input, token count and nesting",()=>{
 assert.throws(()=>tokenize("x".repeat(MAX_INPUT+1)),/input limit/);
 assert.throws(()=>tokenize(";".repeat(100001)),/token limit/);
 assert.throws(()=>tokenize("(".repeat(MAX_DEPTH+1)),/nesting limit/);
 assert.throws(()=>tokenize("/*".repeat(MAX_DEPTH+1)),/nesting limit/);
});
test("secondary dialects fail explicitly until supported",()=>{
 for(const d of ["mysql","postgres","sqlite"])assert.throws(()=>tokenize("SELECT 1",d),/Dialect/);
});
test("unknown syntax is preserved, not certified",()=>{
 assert.equal(significant("SELECT \`x\`").filter(x=>x.type==="unknown").length,2);
});
