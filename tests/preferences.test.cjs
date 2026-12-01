const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
function setup(initial,blocked=false){
 const data=new Map(initial?[["toolbox-workbench-v1",initial]]:[]);
 const context={window:{},localStorage:{getItem:k=>{if(blocked)throw Error();return data.get(k)||null},setItem:(k,v)=>{if(blocked)throw Error();data.set(k,v)},removeItem:k=>{if(blocked)throw Error();data.delete(k)}}};
 vm.createContext(context);
 for(const name of ["tools","preferences"])vm.runInContext(fs.readFileSync("assets/js/"+name+".js","utf8"),context);
 return {prefs:context.window.toolboxPreferences,ids:context.window.toolboxRegistry.map(t=>t.id),data};
}
test("registry has 16 unique IDs",()=>{const {ids}=setup();assert.equal(ids.length,16);assert.equal(new Set(ids).size,16)});
test("favourites toggle and persist",()=>{const {prefs,ids,data}=setup();assert.equal(prefs.toggle(ids[0]),true);assert.equal(JSON.parse(data.get("toolbox-workbench-v1")).favourites[0],ids[0]);prefs.toggle(ids[0]);assert.equal(prefs.get().favourites.length,0)});
test("recent history deduplicates and caps at ten",()=>{const {prefs,ids}=setup();ids.forEach(id=>prefs.visit(id));prefs.visit(ids[3]);assert.equal(prefs.get().recent.length,10);assert.equal(prefs.get().recent[0],ids[3]);assert.equal(new Set(prefs.get().recent).size,10)});
test("invalid IDs rejected",()=>{const {prefs}=setup();assert.equal(prefs.toggle("invalid"),false);assert.equal(prefs.visit("invalid"),false)});
test("corrupt storage falls back",()=>{assert.equal(setup("{").prefs.get().recent.length,0)});
test("blocked storage preserves session",()=>{const {prefs,ids}=setup(null,true);assert.equal(prefs.toggle(ids[0]),false);assert.equal(prefs.get().favourites[0],ids[0])});
test("reset clears saved state",()=>{const {prefs,ids,data}=setup();prefs.visit(ids[0]);prefs.reset();assert.equal(prefs.get().recent.length,0);assert.equal(data.size,0)});
test("stored unknown and duplicate IDs removed",()=>{const {ids}=setup();const {prefs}=setup(JSON.stringify({favourites:[ids[0],ids[0],"invalid"],recent:[ids[1]]}));assert.equal(prefs.get().favourites.length,1);assert.equal(prefs.get().recent[0],ids[1])});
