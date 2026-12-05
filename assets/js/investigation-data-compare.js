"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const e=node?require("./investigation-data-explore.js"):root.toolboxInvestigationDataExplore;
const {fail,fields}=m;
function indexes(t,ids){if(!Array.isArray(ids)||!ids.length||ids.length>t.columnCount||new Set(ids).size!==ids.length)fail("INVALID_KEYS");return ids.map(id=>e.column(t,id))}
function normal(c,mode){return c.kind==="text"&&mode!=="exact"?{kind:"text",value:mode==="trim"?c.value.trim():mode==="lower"?c.value.toLowerCase():c.value.trim().toLowerCase()}:c}
function group(t,ids,{allowEmpty=false,normalisation="exact",full=false}={}){
 if(typeof allowEmpty!=="boolean"||!["exact","trim","lower","trim-lower"].includes(normalisation))fail("INVALID_KEY_POLICY");
 const ix=indexes(t,ids),map=new Map(),invalid=[];let collisions=0;
 for(const r of t.rows){const cs=ix.map(i=>r.cells[i]);if(cs.some(c=>c.kind==="nested"))fail("NESTED_KEY_UNSUPPORTED");
 const original=full?JSON.stringify(cs):m.tupleKey(cs,{allowEmpty}),key=full?original:m.tupleKey(cs.map(c=>normal(c,normalisation)),{allowEmpty});
 if(key===null){invalid.push(r);continue}
 let g=map.get(key);if(!g){g={rows:[],originals:new Set()};map.set(key,g)}
 if(!g.originals.has(original)&&g.originals.size>0)collisions++;g.originals.add(original);g.rows.push(r)
 }
 return {map,invalid,collisions}
}
function boundedPush(details,z,state){const n=new TextEncoder().encode(JSON.stringify(z)).length+1;if(details.length<2000&&state.bytes+n<=200000){details.push(z);state.bytes+=n}else state.truncated=true}
function refs(rows){return rows.slice(0,20).map(r=>r.ordinal)}
function duplicate(t,a){
 fields(a,["columns","full","allowEmpty","normalisation"]);const full=a.full===true,ids=full?t.columns.map(c=>c.id):a.columns;const g=group(t,ids,{...a,full});
 let groups=0,records=0;const details=[],bound={bytes:0,truncated:false};
 for(const x of g.map.values()){if(x.rows.length<2)continue;groups++;records+=x.rows.length;boundedPush(details,{count:x.rows.length,ordinals:refs(x.rows)},bound)}
 return {groups,records,invalidKeys:g.invalid.length,normalisationCollisions:g.collisions,details,detailTruncated:bound.truncated||groups>details.length||details.some(d=>d.count>d.ordinals.length),completeCount:true};
}
function mapping(a,b,pairs){
 if(!Array.isArray(pairs)||pairs.length>100)fail("INVALID_MAPPING");const left=new Set(),right=new Set();
 return pairs.map(p=>{fields(p,["left","right"]);if(left.has(p.left)||right.has(p.right))fail("DUPLICATE_MAPPING");left.add(p.left);right.add(p.right);return {left:p.left,right:p.right,li:e.column(a,p.left),ri:e.column(b,p.right)}})
}
function same(a,b){if(a.kind==="nested"||b.kind==="nested")fail("NESTED_COMPARISON_UNSUPPORTED");if(a.kind!==b.kind)return false;return a.kind==="number"?m.compareNumber(a.value,b.value)===0:a.value===b.value}
function compare(a,b,opts){
 fields(opts,["leftKeys","rightKeys","fields","allowEmpty","normalisation","view"]);
 if(!Array.isArray(opts.leftKeys)||!Array.isArray(opts.rightKeys)||opts.leftKeys.length!==opts.rightKeys.length)fail("KEY_ARITY_MISMATCH");
 const view=opts.view??"all";if(!["all","missing","ambiguous","changed","invalid"].includes(view))fail("INVALID_COMPARISON_VIEW");
 const policy={allowEmpty:opts.allowEmpty??false,normalisation:opts.normalisation??"exact"},x=group(a,opts.leftKeys,policy),y=group(b,opts.rightKeys,policy);
 const pairs=mapping(a,b,opts.fields??a.columns.filter(c=>b.columns.some(d=>d.label===c.label)).map(c=>({left:c.id,right:b.columns.find(d=>d.label===c.label).id})));
 if(!pairs.length)fail("NO_COMPARABLE_FIELDS");
 for(const [t,side] of [[a,"li"],[b,"ri"]])for(const r of t.rows)for(const p of pairs)if(r.cells[p[side]].kind==="nested")fail("NESTED_COMPARISON_UNSUPPORTED");
 const counts={left:{equal:0,changed:0,unmatched:0,ambiguous:0,invalidKey:x.invalid.length},right:{equal:0,changed:0,unmatched:0,ambiguous:0,invalidKey:y.invalid.length}};
 let differences=0,representationDifferences=0,detailCount=0;const details=[],bound={bytes:0,truncated:false};
 function add(z){if(view!=="all"&&!(view==="missing"&&z.kind==="unmatched")&&!(view==="ambiguous"&&z.kind==="ambiguous")&&!(view==="changed"&&["changed","representation"].includes(z.kind))&&!(view==="invalid"&&z.kind.startsWith("invalid-")))return;detailCount++;boundedPush(details,z,bound)}
 for(const k of new Set([...x.map.keys(),...y.map.keys()])){
  const l=x.map.get(k)?.rows||[],r=y.map.get(k)?.rows||[];
  if(l.length>1||r.length>1){counts.left.ambiguous+=l.length;counts.right.ambiguous+=r.length;add({kind:"ambiguous",leftCount:l.length,rightCount:r.length,left:refs(l),right:refs(r)});continue}
  if(!l.length||!r.length){counts.left.unmatched+=l.length;counts.right.unmatched+=r.length;add({kind:"unmatched",left:refs(l),right:refs(r)});continue}
  let changed=0,repr=0;const fields=[];
  for(const p of pairs){const c=l[0].cells[p.li],d=r[0].cells[p.ri];if(!same(c,d)){changed++;if(fields.length<20)fields.push({left:p.left,right:p.right,kind:"value"})}else if(c.kind==="number"&&c.value!==d.value){repr++;if(fields.length<20)fields.push({left:p.left,right:p.right,kind:"representation"})}}
  differences+=changed;representationDifferences+=repr;counts.left[changed?"changed":"equal"]++;counts.right[changed?"changed":"equal"]++;
  if(changed||repr)add({kind:changed?"changed":"representation",left:refs(l),right:refs(r),differences:changed,representationDifferences:repr,fields,fieldsTruncated:changed+repr>fields.length});
 }
 for(const r of x.invalid)add({kind:"invalid-left-key",left:[r.ordinal]});for(const r of y.invalid)add({kind:"invalid-right-key",right:[r.ordinal]});
 return {counts,differences,representationDifferences,normalisationCollisions:{left:x.collisions,right:y.collisions},details,detailTruncated:bound.truncated||detailCount>details.length||details.some(d=>d.fieldsTruncated||d.leftCount>d.left?.length||d.rightCount>d.right?.length),completeCount:true,policy,view};
}
function relationship(parent,child,a){
 fields(a,["parentKeys","childKeys","allowEmpty","normalisation"]);if(!Array.isArray(a.parentKeys)||!Array.isArray(a.childKeys)||a.parentKeys.length!==a.childKeys.length)fail("KEY_ARITY_MISMATCH");
 const policy={allowEmpty:a.allowEmpty??false,normalisation:a.normalisation??"exact"},p=group(parent,a.parentKeys,policy),c=group(child,a.childKeys,policy);let matched=0,orphans=0,ambiguous=0,oneToMany=0,unreferencedParents=0;const details=[],bound={bytes:0,truncated:false};let detailCount=0;
 for(const [k,g] of c.map){const pg=p.map.get(k);let kind;if(!pg){orphans+=g.rows.length;kind="orphan"}else if(pg.rows.length>1){ambiguous+=g.rows.length;kind="ambiguous-parent"}else{matched+=g.rows.length;if(g.rows.length>1)oneToMany++;continue}detailCount++;boundedPush(details,{kind,count:g.rows.length,child:refs(g.rows),parent:pg?refs(pg.rows):[],parentCount:pg?.rows.length||0},bound)}
 for(const [k,g] of p.map)if(!c.map.has(k))unreferencedParents+=g.rows.length;
 return {matched,orphans,ambiguous,invalidChildKeys:c.invalid.length,invalidParentKeys:p.invalid.length,oneToMany,unreferencedParents,normalisationCollisions:{parent:p.collisions,child:c.collisions},details,detailTruncated:bound.truncated||detailCount>details.length||details.some(d=>d.count>d.child.length||d.parentCount>d.parent.length),completeCount:true,limitations:["Observed relationships only; not database constraint validation."]};
}
const api=Object.freeze({duplicate,compare,reconcile:compare,relationship,mapping});
if(node)module.exports=api;else root.toolboxInvestigationDataCompare=api;
})(typeof self!=="undefined"?self:globalThis);
