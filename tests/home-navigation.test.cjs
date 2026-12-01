const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=p=>fs.readFileSync(p,"utf8");
function setup(){
 const html=read("index.html"),nodes=new Map(),storage=new Map(),mounts=[],destroyed=[];
 let focused=null;
 class El{
  constructor(tag="div"){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.events={};this.value="";this.hidden=false;this._text="";this.id=""}
  set textContent(v){this._text=String(v);this.children=[]}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join("")}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=children;this._text=""}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){return this.attrs[k]??null}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
  fire(k,e={}){for(const fn of this.events[k]||[])fn(e)}
  focus(){focused=this}
  showModal(){this.open=true}
  close(){this.open=false}
  querySelectorAll(q){const result=[];for(const c of this.children){if(q==="button"&&c.tagName==="button"||q==='button[aria-pressed="true"]'&&c.tagName==="button"&&c.attrs["aria-pressed"]==="true")result.push(c);result.push(...c.querySelectorAll(q))}return result}
  querySelector(q){return this.querySelectorAll(q)[0]||null}
 }
 for(const m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const e=new El(m[1]);e.id=m[3];e.hidden=/\bhidden\b/.test(m[2]);nodes.set(e.id,e)}
 const find=(e,id)=>e.id===id?e:e.children.map(x=>find(x,id)).find(Boolean);
 const doc={getElementById(id){return nodes.get(id)||[...nodes.values()].map(x=>find(x,id)).find(Boolean)||null},querySelector(q){return this.getElementById(q.slice(1))},createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),documentElement:new El("html"),events:{},addEventListener(k,f){this.events[k]=f}};
 const context={document:doc,window:{},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}};
 vm.createContext(context);for(const p of ["tools","preferences","security-advisories","connected"])vm.runInContext(read("assets/js/"+p+".js"),context);
 context.window.toolboxSQL={specs:Object.fromEntries(context.window.toolboxRegistry.filter(t=>t.category==="Database & SQL").map(t=>[t.id,[null,"SQL instructions"]]))};
 for(const name of ["SQLUI","DataUI","NetworkUI","ServiceUI","DeveloperUI","CalculatorsUI","SecurityUI","Workbench"])context.window["toolbox"+name]={mount(root,id){mounts.push({name,id});return {destroy(){destroyed.push(name);root.replaceChildren()}}}};
 vm.runInContext(read("assets/js/app.js"),context);
 const el=id=>doc.getElementById(id),nav=name=>el("categories").querySelectorAll("button").find(x=>x.dataset.category===name);
 return {el,nav,mounts,destroyed,storage,doc,focused:()=>focused,registry:context.window.toolboxRegistry,click:id=>el(id).fire("click"),select:name=>nav(name).fire("click"),query:q=>{el("search").value=q;el("search").fire("input")}};
}
test("Home is default, no tool tiles, dynamic counts and twelve navigation controls",()=>{const s=setup();assert.equal(s.el("home-intro").hidden,false);assert.equal(s.el("home-details").hidden,false);assert.equal(s.el("tools").hidden,true);assert.equal(s.el("tools").children.length,0);assert.equal(s.el("home-tool-count").textContent,"63");assert.equal(s.el("home-category-count").textContent,"8");assert.equal(s.nav("Home").getAttribute("aria-pressed"),"true");assert.equal(s.el("categories").querySelectorAll("button").length,12)});
test("Home searches globally; clearing restores introduction",()=>{const s=setup();s.query("timestamp converter");assert.equal(s.el("tools").children.length,1);assert.equal(s.el("directory-title").textContent,"Search results");assert.equal(s.el("home-intro").hidden,true);assert.equal(s.el("count").textContent,"1 utility");s.click("clear");assert.equal(s.el("home-intro").hidden,false);assert.equal(s.el("tools").children.length,0);assert.equal(s.focused(),s.el("search"))});
test("All tools and each of eight categories render correct registered tiles",()=>{const s=setup();s.select("All tools");assert.equal(s.el("tools").children.length,63);for(const c of new Set(s.registry.map(x=>x.category))){s.select(c);assert.equal(s.el("tools").children.length,s.registry.filter(t=>t.category===c).length);assert.equal(s.el("directory-title").textContent,c);assert.equal(s.nav(c).getAttribute("aria-pressed"),"true")}s.select("Home");assert.equal(s.el("tools").children.length,0)});
test("Category searches scoped; changing category clears search",()=>{const s=setup();s.select("Calculators");s.query("password generator");assert.equal(s.el("tools").children.length,0);assert.match(s.el("tools").textContent,/No matching/);s.select("Security & Privacy");assert.equal(s.el("search").value,"");assert.equal(s.el("tools").children.length,10)});
test("Favourites and recent tools remain available from Home",()=>{const s=setup();s.query("timestamp converter");s.click("fav-timestamp-converter");s.select("Favourites");assert.equal(s.el("tools").children.length,1);s.click("open-timestamp-converter");s.select("Recent tools");assert.equal(s.el("tools").children.length,1);assert.equal(s.el("open-timestamp-converter").tagName,"button");assert.equal(s.destroyed.at(-1),"CalculatorsUI")});
test("Opening advisory tool hides directory and returning restores focus",()=>{const s=setup();s.select("Security & Privacy");s.click("open-data-redaction-tool");assert.equal(s.el("preview").hidden,false);assert.equal(s.el("tools").hidden,true);assert.equal(s.el("count").hidden,true);assert.equal(s.el("security-advisory").hidden,false);assert.match(s.el("security-advisory-text").textContent,/independent security testing/);assert.equal(s.mounts.at(-1).name,"SecurityUI");s.click("back");assert.equal(s.el("security-advisory").hidden,true);assert.equal(s.el("security-advisory-text").textContent,"");assert.equal(s.focused(),s.el("open-data-redaction-tool"));assert.equal(s.destroyed.at(-1),"SecurityUI")});
test("All controller families reachable; Home destroys active controller",()=>{const s=setup();for(const [id,name] of [["sql-formatter","SQLUI"],["json-formatter-and-validator","DataUI"],["ip-address-and-subnet-calculator","NetworkUI"],["log-analyser","NetworkUI"],["bug-report-builder","ServiceUI"],["text-comparison","DeveloperUI"],["timestamp-converter","CalculatorsUI"],["password-generator","SecurityUI"]]){s.select("Home");s.query(s.registry.find(t=>t.id===id).name);s.click("open-"+id);assert.equal(s.mounts.at(-1).name,name);s.select("Home");assert.equal(s.destroyed.at(-1),name);assert.equal(s.el("preview").hidden,true)}});
test("Settings demo remains accessible and keyboard search focus works",()=>{const s=setup();s.click("settings");assert.equal(s.el("settings-dialog").open,true);s.click("demo");assert.equal(s.el("settings-dialog").open,false);assert.equal(s.el("demo-panel").hidden,false);assert.equal(s.el("home-intro").hidden,true);s.click("demo-back");assert.equal(s.el("demo-panel").hidden,true);assert.equal(s.el("home-intro").hidden,false);assert.equal(s.destroyed.at(-1),"Workbench");let prevented=false;s.doc.events.keydown({ctrlKey:true,key:"k",preventDefault(){prevented=true}});assert.equal(prevented,true);assert.equal(s.focused(),s.el("search"))});
test("Theme preference and reset still work",()=>{const s=setup();s.click("theme");assert.equal(s.doc.documentElement.dataset.theme,"light");assert.equal(s.storage.get("toolbox-theme"),"light");s.select("All tools");s.click("fav-timestamp-converter");s.click("settings");s.click("reset-prefs");s.select("Favourites");assert.equal(s.el("tools").children.length,0)});
test("Homepage source preserves logo, pre-input disclosures and hidden initial directory",()=>{const h=read("index.html");assert.ok(h.includes('src="assets/images/branding/logo.webp"'));assert.match(h,/<div id="tools" class="grid" hidden>/);assert.ok(h.indexOf('id="security-preview-notice"')<h.indexOf('id="tools"'));assert.ok(h.indexOf('id="security-advisory"')<h.indexOf('id="sql-root"'));assert.match(h,/Connected Workbench v0\.9\.3/)});
