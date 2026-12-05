"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),{spawnSync}=require("node:child_process");
const c=require("../assets/js/api-commands.js");
const base={method:"POST",url:"https://api.example.test/v1/resource",queryPairs:[["q","a b"]],headerPairs:[["Content-Type","text/plain"]],bodyKind:"text",bodyText:"@example",authPlaceholder:"none"};
test("POSIX curl literals preserve exact argv against hostile synthetic inputs",{skip:process.platform==="win32"},()=>{
 const body="a' \" ; $(printf INJECTION) "+String.fromCharCode(96)+"printf TEST"+String.fromCharCode(96)+"\n@fixture";
 const o=c.command({...base,bodyText:body},"posix-curl");
 const executed=spawnSync("/bin/sh",["-c","curl() { printf '%s\\000' \"$@\"; }\n"+o.text],{encoding:"buffer",timeout:2000});
 assert.equal(executed.status,0);
 assert.deepEqual(executed.stdout.toString("utf8").split("\0").slice(0,-1),o.argv);
 assert.equal(o.argv[0],"--disable");
 assert.equal(o.argv[o.argv.indexOf("--data-raw")+1],body);
 assert.ok(o.argv.includes("--globoff"));assert.ok(!o.argv.includes("--insecure"));assert.ok(!o.argv.includes("--location"));
});
test("command profiles block credential, ambiguous header and unsupported flags",()=>{
 assert.throws(()=>c.command({...base,authPlaceholder:"basic-placeholder"},"posix-curl"));
 assert.throws(()=>c.command({...base,headerPairs:[["X-Custom","value"]]},"posix-curl"));
 assert.throws(()=>c.command({...base,headerPairs:[["Accept",""]]},"posix-curl"));
 assert.throws(()=>c.command({...base,headerPairs:[["Accept","a"],["accept","b"]]},"posix-curl"));
 assert.throws(()=>c.command(base,"cmd"));
 assert.throws(()=>c.command({...base,bodyText:"x".repeat(20000)},"posix-curl"));
 const o=c.command({...base,method:"HEAD",bodyKind:"none",bodyText:""},"posix-curl");
 assert.ok(o.argv.includes("--head"));assert.ok(!o.argv.includes("--data-raw"));
});
test("unverified Windows profiles output fictional fixed templates",()=>{
 for(const profile of ["powershell-curl-template","powershell-5.1-template","powershell-7-template"]){
  const o=c.command({...base,url:"https://other.example.test/",bodyText:"private-example-marker"},profile);
  assert.equal(o.illustrative,true);assert.equal(o.argv,null);
  assert.ok(!o.text.includes("other.example.test"));assert.ok(!o.text.includes("private-example-marker"));
  assert.match(o.warnings.join(" "),/unverified/);
 }
});
test("SOAP versions, XML escaping, and unsupported names",()=>{
 const input={version:"1.1",namespace:"urn:example:service",action:"urn:example:find",operation:"Find",fields:[["name","A & < B \" '"]]};
 const a=c.soap(input);assert.match(a.text,/schemas\.xmlsoap\.org\/soap\/envelope/);assert.match(a.text,/A &amp; &lt; B &quot; &apos;/);assert.equal(a.headers[1][0],"SOAPAction");
 const b=c.soap({...input,version:"1.2"});assert.match(b.text,/www\.w3\.org\/2003\/05\/soap-envelope/);assert.match(b.headers[0][1],/application\/soap\+xml/);
 for(const x of [{operation:"a:b"},{fields:[["token","example"]]},{fields:[["name","\0"]]},{namespace:'urn:x"bad'},{fields:[["name","a"],["name","b"]]}])assert.throws(()=>c.soap({...input,...x}));
});
