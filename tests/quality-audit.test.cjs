const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=p=>fs.readFileSync(p,"utf8");
function harness(navigator={}){
 class El{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parent=null;this.attrs={};this.events={};this.dataset={};this.style={};this.value="";this.type="";this.files=[];this.hidden=false;this.checked=false;this._text=""}
  set textContent(v){this._text=String(v);this.replaceChildren()}
  get textContent(){return this._text+this.children.map(e=>e.textContent).join("")}
  append(...nodes){for(const e of nodes){e.parent=this;this.children.push(e);if(this.tagName==="SELECT"&&this.children.length===1)this.value=e.value}}
  replaceChildren(...nodes){for(const e of this.children)e.parent=null;this.children=[];this.append(...nodes)}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(e=>e!==this);this.parent=null}}
  setAttribute(k,v){this.attrs[k]=String(v)}
  addEventListener(k,f){(this.events[k]??=[]).push(f)}
  async fire(type){for(const f of this.events[type]||[])await f({type,target:this})}
  dispatchEvent(e){for(const f of this.events[e.type]||[])f(e);return true}
  focus(){this.focused=true}
  select(){this.selected=true}
  matches(q){if(q==='input[type="file"]')return this.tagName==="INPUT"&&this.type==="file";return this.tagName===q.toUpperCase()}
  closest(q){return this.matches(q)?this:this.parent?.closest(q)||null}
  querySelectorAll(q){const selectors=q.split(",");return this.children.flatMap(e=>[...(selectors.some(t=>e.matches(t.trim()))?[e]:[]),...e.querySelectorAll(q)])}
  querySelector(q){return this.querySelectorAll(q)[0]||null}
 }
 const window={},ctx={window,document:{createElement:t=>new El(t)},navigator,Event:class{constructor(type){this.type=type}},TextEncoder,TextDecoder,URL,Blob,crypto:globalThis.crypto,btoa,atob,setTimeout,clearTimeout,Intl};
 vm.createContext(ctx);
 // Browser global and window are separate in this harness; expose the local evidence engine after loading.
 for(const p of ["tools","connected","workbench","sql","sql-ui","data","data-ui","network","network-evidence","connectivity-ui","network-ui","service","service-ui","developer","developer-ui","calculators","calculators-ui","security","security-ui"])vm.runInContext(read("assets/js/"+p+".js"),ctx);
 window.toolboxNetworkEvidence=ctx.toolboxNetworkEvidence;
 const family={"Database & SQL":"SQL","Data & File Tools":"Data","Networking":"Network","Diagnostics":"Network","Service Desk":"Service","Developer Tools":"Developer","Calculators":"Calculators","Security & Privacy":"Security"};
 function mount(t){const root=new El("div"),name=family[t.category];const ctrl=window["toolbox"+name+"UI"].mount(root,t.id,window.toolboxSQL.specs[t.id]);return {root,ctrl,button:label=>root.querySelectorAll("button").find(b=>b.textContent===label)}}
 return {registry:window.toolboxRegistry,mount};
}
test("all 64 actual utility controllers mount, reset and destroy in DOM harness",async()=>{const h=harness();assert.equal(h.registry.length,64);for(const t of h.registry){const {root,ctrl,button}=h.mount(t);assert.ok(root.children.length,t.id);assert.ok(button("Reset"),t.id);assert.ok(button("Copy output"),t.id);await button("Reset").fire("click");ctrl.destroy();assert.equal(root.children.length,0,t.id)}});
test("file inspector declines empty copy and suppresses stale clipboard focus on reset",async()=>{let reject,copies=0;const h=harness({clipboard:{writeText(){copies++;return new Promise((_,r)=>reject=r)}}}),t=h.registry.find(t=>t.id==="file-inspector"),{root,button,ctrl}=h.mount(t);await button("Copy output").fire("click");assert.equal(copies,0);const output=root.querySelector("textarea");output.value="synthetic result";const pending=button("Copy output").fire("click");assert.equal(copies,1);await button("Reset").fire("click");reject(Error("clipboard unavailable"));await pending;assert.equal(output.value,"");assert.equal(output.focused,undefined);ctrl.destroy()});
test("service and calculator clipboard completions cannot restore stale status after reset",async()=>{for(const id of ["bug-report-builder","timestamp-converter"]){let complete;const h=harness({clipboard:{writeText:()=>new Promise(r=>complete=r)}}),{root,ctrl,button}=h.mount(h.registry.find(t=>t.id===id));await button(id==="bug-report-builder"?"Load synthetic example":"Load example").fire("click");await button(id==="bug-report-builder"?"Generate":"Calculate").fire("click");const outputs=root.querySelectorAll("textarea");assert.ok(outputs.at(-1).value,id);const pending=button("Copy output").fire("click");await button("Reset").fire("click");complete();await pending;assert.ok(!root.textContent.includes("Output copied."),id);ctrl.destroy()}});
test("new control border colours exceed 3:1 against both theme backgrounds and surfaces",()=>{const css=read("assets/css/main.css"),hex=x=>x.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),lum=x=>{const [r,g,b]=hex(x);return .2126*r+.7152*g+.0722*b},ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);const dark=css.match(/:root\{--control-border:#([0-9a-f]{6})\}/)[1],light=css.match(/html\[data-theme=light\]\{--control-border:#([0-9a-f]{6})\}/)[1];for(const [border,bg] of [[dark,"101827"],[dark,"1e293b"],[light,"f1f5f9"],[light,"ffffff"]])assert.ok(ratio(border,bg)>=3)});
test("application still uses relative local assets and no third-party runtime script dependencies",()=>{const html=read("index.html");for(const [,path] of html.matchAll(/<script[^>]+src="([^"]+)"/g)){assert.ok(path.startsWith("assets/js/"));assert.ok(fs.existsSync(path))}assert.match(html,/<html lang="en">/);assert.match(html,/href="#directory"/);assert.match(html,/id="search"[^>]*aria-describedby="search-hint"/);assert.match(read(".github/workflows/tests.yml"),/for file in sw\.js assets\/js\/\*\.js/)});

test("connectivity workflow imports local evidence, excludes secrets and clears stale imports on reset",async()=>{const h=harness(),{root,ctrl,button}=h.mount(h.registry.find(t=>t.id==="website-connectivity-workbench"));const files=root.querySelectorAll('input[type="file"]'),selects=root.querySelectorAll("select"),times=root.querySelectorAll("input").filter(x=>x.type==="number");selects[0].value="Loads slowly";await selects[0].fire("change");times[0].value="12.5";await times[0].fire("input");const raw=JSON.stringify({log:{entries:[{request:{url:"https://secret.example/private?token=123"},response:{status:0},_error:"net::ERR_CONNECTION_TIMED_OUT",time:120}]}});files[0].files=[{size:raw.length,text:async()=>raw}];await files[0].fire("change");let result=JSON.parse(ctrl.readOutput());assert.equal(result.roles[0].observedSeconds,12.5);assert.equal(result.roles[0].har.counts.timeouts,1);assert.equal(result.roles[1].har,null);assert.ok(!ctrl.readOutput().includes("secret.example"));let resolve;files[1].files=[{size:raw.length,text:()=>new Promise(r=>resolve=r)}];const pending=files[1].fire("change");await button("Reset").fire("click");resolve(raw);await pending;result=JSON.parse(ctrl.readOutput());assert.ok(result.roles.every(r=>r.har===null&&r.observedSeconds===null&&r.outcome==="Not checked"));ctrl.destroy();assert.equal(ctrl.readOutput(),"");});
