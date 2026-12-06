const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=p=>fs.readFileSync(p,"utf8");
const legal=read("legal/index.html"),privacy=read("PRIVACY.md");
test("AF-048 both notices facilitate direct complaint submission and optional accessible prompts",()=>{
 assert.match(legal,/<h3>Data protection complaints<\/h3>/);
 assert.match(legal,/<h4>Optional complaint prompts<\/h4>/);
 assert.match(legal,/href="mailto:the-support-toolbox@amateur-fools.co.uk"/);
 assert.match(legal,/A form is not required/);
 assert.match(privacy,/No mandatory form/);
 for(const s of [legal,privacy]){assert.match(s,/accessible format/);assert.match(s,/safe contact arrangement/);assert.match(s,/other channels/)}
});
test("AF-048 statutory acknowledgement, investigation, progress and outcome wording preserved",()=>{
 for(const s of [legal,privacy]){assert.match(s,/acknowledge complaints within 30 days/);assert.match(s,/investigate without undue delay, keep you informed and explain the outcome without undue delay/);assert.match(s,/https:\/\/ico\.org\.uk\/make-a-complaint\//);assert.match(s,/at any point without exhausting an internal review|at any point, without completing an internal review/)}
});
test("AF-048 privacy notice and legal page disclose necessary statutory processing and retention",()=>{
 for(const s of [legal,privacy]){assert.match(s,/privacy requests, data protection complaints and legal correspondence/);assert.match(s,/164A/);assert.match(s,/Article 6\(1\)\(c\)/);assert.match(s,/review continuing retention at least every 90 days|review continued retention of complaint records at least every 90 days/)}
});
test("AF-048 no complaint submission backend or third-party runtime resources",()=>{
 assert.doesNotMatch(legal,/<(?:form|iframe|input|textarea)\b/i);
 assert.doesNotMatch(legal,/<script(?! src="\.\.\/assets\/js\/theme\.js")/i);
 assert.match(legal,/form-action 'none'/);
 assert.match(legal,/connect-src 'none'/);
 assert.doesNotMatch(legal,/@gmail\.com/);
});
test("AF-048 adopted framework, private blank templates and pending autoresponse",()=>{
 assert.match(read("docs/af-048-complaints-policy-v1.0.md"),/Adopted by owner under OT11/);
 assert.match(read("docs/af-048-complaints-operations.md"),/Owner adopted under OT11/);
 assert.match(read("docs/af-048-complaints-operations.md"),/Blank private register template/);
 assert.match(read("docs/af-048-mailbox-autoresponse-v1.0.md"),/Activation pending/);
});

test("OT11a legal and privacy cache counts match the fixed worker allowlist",()=>{
 const assets=read("sw.js").match(/const ASSETS=Object.freeze\(\[([\s\S]*?)\]\);/)[1].match(/"[^"]+"/g);
 assert.equal(assets.length,113);
 assert.equal(new Set(assets).size,113);
 assert.match(legal,/cache contains 113 fixed application assets/);
 assert.match(privacy,/Fixed 113 application assets/);
 assert.doesNotMatch(legal,/cache contains 105 fixed application assets/);
});
test("OT11a site-data clearing warnings distinguish encrypted records from cache removal",()=>{
 for(const s of [legal,privacy]){
  assert.match(s,/Clearing browser site data may remove [^.]*encrypted Support Case Workbench records, subject to browser behaviour/);
  assert.match(s,/Saved cases may be lost/);
  assert.match(s,/Removing only the Toolbox offline cache does not remove saved cases/);
  assert.match(s,/do not guarantee secure erasure|cannot guarantee secure erasure/);
 }
 const guide=read("docs/offline-guide.md");
 assert.match(guide,/Clearing all site data may also remove workspace preferences and encrypted Support Case Workbench records/);
 assert.match(guide,/Do not clear all browser site data unless necessary, as this may remove workspace preferences and encrypted Support Case Workbench records/);
 assert.match(guide,/Removing the cache retains preferences and case DB/);
});
