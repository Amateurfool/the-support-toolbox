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
test("unsupported dialects fail explicitly",()=>assert.throws(()=>tokenize("SELECT 1","oracle"),/dialect/));
test("unknown syntax is preserved, not certified",()=>{
 assert.equal(significant("SELECT \`x\`").filter(x=>x.type==="unknown").length,2);
});

test("MySQL quoting, hash comments and executable directives",()=>{
 const t=tokenize("SELECT \x60a\x60, 'x''y' # DROP\n/*! DELETE FROM t */","mysql");
 assert.equal(t.find(x=>x.type==="identifier").text,"\x60a\x60");
 assert.equal(t.find(x=>x.type==="directive").text,"/*! DELETE FROM t */");
 assert.equal(tokenize("SELECT 1--2","mysql").filter(x=>x.type==="comment").length,0);
 assert.throws(()=>tokenize("SELECT 'a\\b'","mysql"),/Ambiguous/);
});
test("PostgreSQL dollar quotes, explicit escapes, parameters and nesting",()=>{
 const s="SELECT $tag$DELETE; ( $tag$, E'a\\'b', $1 /* a /* b */ c */";
 const t=tokenize(s,"postgres");
 assert.equal(t.map(x=>x.text).join(""),s);
 assert.equal(t.filter(x=>x.type==="string").length,2);
 assert.equal(t.find(x=>x.type==="variable").text,"$1");
 assert.throws(()=>tokenize("SELECT $$abc","postgres"),/Unclosed/);
 assert.throws(()=>tokenize("SELECT 'a\\b'","postgres"),/Ambiguous/);
});
test("SQLite identifiers and parameter forms",()=>{
 const t=tokenize("SELECT [a], \x60b\x60, ?1, :name, @value, $x","sqlite");
 assert.deepEqual(t.filter(x=>x.type==="variable").map(x=>x.text),["?1",":name","@value","$x"]);
 assert.equal(t.filter(x=>x.type==="identifier").length,2);
});
