"use strict";
(function(root){
 const B=typeof module!=="undefined"?require("./sql-builder.js"):root.toolboxSQLBuilder;
 const W=typeof module!=="undefined"?require("./sql-workspace.js"):root.toolboxSQLWorkspace;
 const WARNING="SIMULATION ONLY — No SQL is executed. Results use a limited structured-query model on synthetic data. They do not validate SQL syntax, database compatibility, query safety, permissions, performance, execution plans or actual production results. Database-specific NULL handling, collations, type conversions, precision, functions and ordering may differ. Unsupported operations are refused; verify queries in an authorised test database before relying on results.";
 const MODEL="Case-sensitive ordinal text; no implicit type conversion; SQL-style three-valued predicates; safe integers and bounded decimal number approximations only; NULL sorts first ascending and last descending; ties retain fixture order, which is not guaranteed in real databases. LIKE and NOT LIKE use case-sensitive UTF-16 matching with % and _ only (no brackets or escapes). No subqueries, CTEs, UNION, arbitrary SQL or expressions in this model. Generated dates and GUIDs are text, not database-specific types. User-entered binding values are not verified as synthetic.";
 const limits=Object.freeze({tables:8,rowsPerTable:1000,columns:20,joins:3,intermediate:3000,work:150000,resultRows:1000,outputChars:256000});
 const fixtures={
  rental:{Customers:{columns:["ID","Name"],rows:[[1,"Synthetic Amber"],[2,"Synthetic Birch"],[3,"Synthetic Cedar"],[4,"Synthetic Delta"]]},Bookings:{columns:["ID","CustomerID","Status","Amount"],rows:[[101,1,"Open",125],[102,1,"Closed",80],[103,2,"Open",210],[104,3,"Closed",null]]},Vehicles:{columns:["ID","Category"],rows:[[1,"Compact"],[2,"Van"]]}},
  service:{Tickets:{columns:["ID","EngineerID","Priority","Status"],rows:[[1,1,"High","Open"],[2,1,"Low","Closed"],[3,2,"Medium","Open"],[4,null,"High","Pending"]]},Engineers:{columns:["ID","Name"],rows:[[1,"Synthetic Engineer A"],[2,"Synthetic Engineer B"],[3,"Synthetic Engineer C"]]}},
  inventory:{Products:{columns:["ID","Name","SupplierID"],rows:[[1,"Synthetic Cable",1],[2,"Synthetic Adapter",1],[3,"Synthetic Hub",2],[4,"Synthetic Case",null]]},Suppliers:{columns:["ID","Name"],rows:[[1,"Synthetic Supply A"],[2,"Synthetic Supply B"]]},Stock:{columns:["ProductID","Quantity"],rows:[[1,12],[2,0],[3,5]]}}
 };
 const own=(o,k)=>Object.hasOwn(o,k);
 const fail=m=>{throw Error(m)};
 const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
 function keys(o,allowed){if(!plain(o)||Object.keys(o).some(k=>!allowed.includes(k)))fail("Unsupported structured field");return o}
 function arr(v,max,required=false){if(v===undefined&&!required)return [];if(!Array.isArray(v)||v.length>max||(required&&!v.length))fail("Invalid list or limit");return v}
 function id(s){if(typeof s!=="string"||!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(s))fail("Unsupported identifier");return s}
 function scalar(x){if(x===null||typeof x==="boolean"||typeof x==="string"&&x.length<=256||typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1e12)return x;fail("Unsupported scalar value")}
 function typed(x,t){scalar(x);if(x===null)return x;if(t==="integer"&&Number.isSafeInteger(x)||t==="decimal"&&typeof x==="number"||t==="text"&&typeof x==="string"||t==="boolean"&&typeof x==="boolean")return x;fail("Unsupported or mismatched binding type")}
 const eq=(a,b)=>a===null||b===null?null:typeof a!==typeof b?fail("Mixed comparison types"):a===b;
 const neg=a=>a===null?null:!a;
 const and=(a,b)=>a===false||b===false?false:a===null||b===null?null:true;
 const or=(a,b)=>a===true||b===true?true:a===null||b===null?null:false;
 function compare(a,b,op){
  if(a===null||b===null)return null;
  if(typeof a!==typeof b)fail("Mixed comparison types");
  if(op==="=")return a===b;if(op==="<>")return a!==b;
  if(typeof a==="boolean")fail("Boolean ordering unsupported");
  if(op==="<")return a<b;if(op===">")return a>b;if(op==="<=")return a<=b;if(op===">=")return a>=b;
  fail("Unsupported comparison");
 }
 function dataset(name,generated){
  if(name==="generated"){
   keys(generated,["count","seed","columns"]);
   if(!Number.isSafeInteger(generated.count)||generated.seed!==undefined&&!Number.isSafeInteger(generated.seed))fail("Invalid generator count or seed");
   for(const c of arr(generated.columns,20,true)){if(!plain(c)||!["sequence","integer","decimal","boolean","date","guid","name","status"].includes(c.kind))fail("Choose a supported typed generator (100% NULL is optional)");const extra=c.kind==="sequence"?["start"]:["integer","decimal"].includes(c.kind)?["min","max"]:[];keys(c,["name","kind","nullPercent",...extra]);for(const k of ["nullPercent",...extra])if(own(c,k)&&!Number.isSafeInteger(c[k]))fail("Invalid generator numeric field");}
   const data=W.generate(generated),types={sequence:"number",integer:"number",decimal:"number",boolean:"boolean",date:"string",guid:"string",name:"string",status:"string"};
   return {test_data:{columns:data.columns.map(c=>c.name),rows:data.rows,types:data.columns.map(c=>types[c.kind])}};
  }
  if(generated!==undefined||!own(fixtures,name))fail("Unknown synthetic dataset");return JSON.parse(JSON.stringify(fixtures[name]))
 }
 function simulate(config,fixtureName,values=[],generatedConfig){
  keys(config,["dialect","from","columns","distinct","joins","where","groupBy","having","orderBy","limit","offset"]);
  if(config.distinct!==undefined&&typeof config.distinct!=="boolean")fail("Invalid DISTINCT");
  const d=dataset(fixtureName,generatedConfig),aliases=new Map(),columnTypes=new Map(),stages=[],params=[];let work=0,bindings=0;
  const tick=(n=1)=>{work+=n;if(work>limits.work)fail("Simulation work limit exceeded")};
  function table(t){keys(t,["name","alias"]);const name=id(t.name),alias=id(t.alias??name);if(!own(d,name)||aliases.has(alias))fail("Unknown table or duplicate alias");
   const def=d[name];aliases.set(alias,def.columns);for(let i=0;i<def.columns.length;i++){const kinds=new Set(def.rows.map(row=>row[i]).filter(v=>v!==null).map(v=>typeof v));const type=def.types?.[i]??kinds.values().next().value;if(!type||kinds.size>1||Array.from(kinds).some(k=>k!==type))fail("Unknown or mixed fixture column type");columnTypes.set(alias+"."+def.columns[i],type)}return {name,alias,def};}
  function resolve(s){
   if(typeof s!=="string")fail("Invalid column");const p=s.split(".");if(p.length>2)fail("Unsupported column qualification");p.forEach(id);
   const matches=Array.from(aliases).filter(([a,c])=>(p.length===1||p[0]===a)&&c.includes(p.at(-1)));
   if(matches.length!==1)fail("Unknown or ambiguous column");return matches[0][0]+"."+p.at(-1);
  }
  function kind(key,agg){const t=columnTypes.get(key);if(agg==="COUNT")return "number";if(["SUM","AVG"].includes(agg)&&t!=="number")fail("Numeric aggregate required");if(["MIN","MAX"].includes(agg)&&t==="boolean")fail("Boolean aggregate unsupported");if(!t)fail("Unknown column type");return t}
  function compatible(left,right,op){if(left!==right)fail("Mixed comparison types");if(left==="boolean"&&!['=','<>','IN','NOT IN'].includes(op))fail("Boolean ordering unsupported")}
  function record(t,row){const r=Object.create(null);for(let i=0;i<t.def.columns.length;i++)r[t.alias+"."+t.def.columns[i]]=row?row[i]:null;return r}
  const base=table(config.from),joins=[];
  for(const j of arr(config.joins,limits.joins)){
   keys(j,["type","table","on"]);if(!["INNER","LEFT"].includes(j.type))fail("Only INNER and LEFT joins supported");
   const prior=new Set(aliases.keys()),t=table(j.table),pairs=arr(j.on,5,true).map(p=>{keys(p,["left","right"]);const l=resolve(p.left),r=resolve(p.right);
    if(!((prior.has(l.split(".")[0])&&r.startsWith(t.alias+"."))||(prior.has(r.split(".")[0])&&l.startsWith(t.alias+"."))))fail("Join must link existing and new table");
    compatible(kind(l),kind(r),"=");return [l,r]});
   joins.push({type:j.type,t,pairs});
  }
  const columns=arr(config.columns,limits.columns,true).flatMap(c=>{
   if(c==="*")return Array.from(aliases).flatMap(([a,cols])=>cols.map(n=>({key:a+"."+n,label:a+"."+n})));
   if(typeof c==="string")return [{key:resolve(c),label:c}];
   keys(c,["column","aggregate","alias"]);const agg=c.aggregate;
   if(agg!==undefined&&!["COUNT","SUM","AVG","MIN","MAX"].includes(agg))fail("Unsupported aggregate");
   const key=c.column==="*"&&agg==="COUNT"?"*":resolve(c.column);
   return [{key,agg,label:c.alias===undefined?(agg?agg+"("+c.column+")":c.column):id(c.alias)}];
  });
  if(columns.length>limits.columns||new Set(columns.map(c=>c.label)).size!==columns.length)fail("Projection limit or duplicate output labels");
  const group=arr(config.groupBy,10).map(resolve);
  if(new Set(group).size!==group.length)fail("Duplicate grouping column");
  for(const c of columns)c.type=kind(c.key,c.agg);
  const grouped=group.length>0||columns.some(c=>c.agg);
  if(grouped&&columns.some(c=>!c.agg&&!group.includes(c.key)))fail("Nonaggregate projection must be grouped");
  if(config.having!==undefined&&!group.length)fail("HAVING requires grouping");
  if(config.limit!==undefined&&(!Number.isInteger(config.limit)||config.limit<1||config.limit>limits.resultRows))fail("Row limit outside model");
  if(config.offset!==undefined&&(!Number.isInteger(config.offset)||config.offset<0||config.offset>limits.intermediate||config.limit===undefined))fail("Invalid offset");
  if(!Array.isArray(values)||values.length>100)fail("Binding limit");
  function bind(type){if(!["text","integer","decimal","boolean"].includes(type)||bindings>=values.length)fail("Missing or unsupported typed binding");const v=typed(values[bindings],type);params.push({ordinal:++bindings,type,value:v});return v}
  function aggregate(rows,key,agg){
   tick(rows.length+1);if(agg==="COUNT"&&key==="*")return rows.length;
   const a=rows.map(r=>r[key]).filter(v=>v!==null);
   if(agg==="COUNT")return a.length;if(!a.length)return null;
   if(a.some(v=>typeof v!==typeof a[0]))fail("Mixed aggregate types");
   if(agg==="SUM"||agg==="AVG"){if(typeof a[0]!=="number")fail("Numeric aggregate required");const sum=a.reduce((s,v)=>s+v,0);if(!Number.isFinite(sum)||Math.abs(sum)>1e12)fail("Numeric aggregate limit");return agg==="AVG"?sum/a.length:sum}
   if(typeof a[0]==="boolean")fail("Boolean MIN/MAX unsupported");
   return a.reduce((x,y)=>compare(y,x,agg==="MIN"?"<":">")?y:x);
  }
  let conditionCount=0;
  function like(value,pattern){
   if(value===null||pattern===null)return null;
   let prev=new Uint8Array(value.length+1);prev[0]=1;
   for(let i=0;i<pattern.length;i++){
    tick(value.length+1);const token=pattern[i],next=new Uint8Array(value.length+1);
    next[0]=token==="%"?prev[0]:0;
    for(let j=1;j<=value.length;j++)next[j]=token==="%"?(prev[j]||next[j-1]):prev[j-1]&&(token==="_"||token===value[j-1]);
    prev=next;
   }
   return prev[value.length]===1;
  }
  function compile(c,depth=0,having=false){
   if(++conditionCount>100||depth>8)fail("Condition complexity limit");
   if(c?.kind==="group"){
    keys(c,["kind","operator","items"]);if(!["AND","OR"].includes(c.operator))fail("Unsupported group");
    const children=arr(c.items,20,true).map(x=>compile(x,depth+1,having));return (r,g)=>children.reduce((v,f)=>(c.operator==="AND"?and:or)(v,f(r,g)),c.operator==="AND");
   }
   if(c?.kind==="column-comparison"){
    keys(c,["kind","operator","left","right"]);const l=resolve(c.left),r=resolve(c.right);if(!["=","<>","<",">","<=",">="].includes(c.operator)||having)fail("Unsupported column comparison");compatible(kind(l),kind(r),c.operator);return row=>{tick();return compare(row[l],row[r],c.operator)};
   }
   keys(c,["kind","column","operator","type","count","aggregate"]);if(c.kind!=="predicate")fail("Unsupported condition kind");
   const agg=c.aggregate;if(agg!==undefined&&(!having||!["COUNT","SUM","AVG","MIN","MAX"].includes(agg)))fail("Unsupported condition aggregate");
   const k=c.column==="*"&&agg==="COUNT"?"*":resolve(c.column);if(having&&!agg&&!group.includes(k))fail("HAVING column must be grouped");
   const get=(r,g)=>agg?aggregate(g,k,agg):r[k],op=c.operator,t=kind(k,agg);
   if(c.count!==undefined&&!['IN','NOT IN'].includes(op))fail("Unexpected count field");
   if(!['IS NULL','IS NOT NULL'].includes(op)){const bt={integer:'number',decimal:'number',text:'string',boolean:'boolean'}[c.type];if(!bt)fail("Unsupported binding type");compatible(t,bt,op)}
   if(op==="IS NULL"||op==="IS NOT NULL")return (r,g)=>{tick();return (get(r,g)===null)===(op==="IS NULL")};
   if(op==="LIKE"||op==="NOT LIKE"){
    if(t!=="string"||c.type!=="text")fail("LIKE requires text");
    const v=bind(c.type);if(v!==null&&(v.length>128||v.includes("[")||v.includes("]")||v.includes("\\")))fail("Unsupported LIKE pattern");
    return (r,g)=>{tick();const m=like(get(r,g),v);return op==="NOT LIKE"?neg(m):m};
   }
   if(op==="IN"||op==="NOT IN"){if(!Number.isInteger(c.count)||c.count<1||c.count>50)fail("Invalid IN count");const v=Array.from({length:c.count},()=>bind(c.type));return (r,g)=>{tick(v.length);const x=get(r,g),m=v.reduce((a,b)=>or(a,eq(x,b)),false);return op==="NOT IN"?neg(m):m}};
   if(op==="BETWEEN"||op==="NOT BETWEEN"){const a=bind(c.type),b=bind(c.type);return (r,g)=>{tick();const x=get(r,g),m=and(compare(x,a,">="),compare(x,b,"<="));return op==="NOT BETWEEN"?neg(m):m}};
   if(!["=","<>","<",">","<=",">="].includes(op))fail("Unsupported predicate operator");
   const v=bind(c.type);return (r,g)=>{tick();return compare(get(r,g),v,op)};
  }
  const where=config.where===undefined?null:compile(config.where),having=config.having===undefined?null:compile(config.having,0,true);
  if(bindings!==values.length)fail("Binding count mismatch");
  const ordering=arr(config.orderBy,10).map(o=>{keys(o,["column","direction"]);if(!["ASC","DESC"].includes(o.direction))fail("Invalid sort direction");const matches=columns.map((c,i)=>({c,i})).filter(x=>x.c.label===o.column);if(matches.length!==1)fail("Sort must refer to an explicit output label");if(matches[0].c.type==="boolean")fail("Boolean ordering unsupported");return {i:matches[0].i,dir:o.direction==="ASC"?1:-1}});
  if(config.offset!==undefined&&!ordering.length)fail("Offset requires order");
  const generated=B.select(config);
  if(generated.parameters.length!==params.length||generated.parameters.some((p,i)=>p.type!==params[i].type))fail("Generated SQL binding mismatch");
  let rows=base.def.rows.map(r=>record(base,r));stages.push({stage:"Source",rows:rows.length});
  for(const j of joins){const next=[];for(const left of rows){let found=false;for(const right of j.t.def.rows){
    tick();const row=Object.assign(Object.create(null),left,record(j.t,right));
    if(j.pairs.every(([l,r])=>eq(row[l],row[r])===true)){next.push(row);found=true;if(next.length>limits.intermediate)fail("Intermediate row limit")}
   }if(!found&&j.type==="LEFT"){next.push(Object.assign(Object.create(null),left,record(j.t,null)));if(next.length>limits.intermediate)fail("Intermediate row limit")}}
   rows=next;stages.push({stage:j.type+" JOIN "+j.t.name,rows:rows.length});
  }
  if(where){rows=rows.filter(r=>where(r)===true);stages.push({stage:"WHERE",rows:rows.length})}
  let result;
  if(grouped){
   const groups=new Map();
   for(const row of rows){tick();const key=JSON.stringify(group.map(k=>row[k]));if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row)}
   if(!group.length&&!groups.size)groups.set("[]",[]);
   let gs=Array.from(groups.values());stages.push({stage:group.length?"GROUP BY":"Aggregate",rows:gs.length});
   if(having){gs=gs.filter(g=>having(g[0],g)===true);stages.push({stage:"HAVING",rows:gs.length})}
   result=gs.map(g=>columns.map(c=>c.agg?aggregate(g,c.key,c.agg):g[0][c.key]));
  }else result=rows.map(r=>columns.map(c=>r[c.key]));
  stages.push({stage:"Projection",rows:result.length});
  if(config.distinct===true){const seen=new Set();result=result.filter(r=>{tick();const k=JSON.stringify(r);if(seen.has(k))return false;seen.add(k);return true});stages.push({stage:"DISTINCT",rows:result.length})}
  if(ordering.length){result.sort((a,b)=>{tick();for(const o of ordering){const x=a[o.i],y=b[o.i];if(x===y)continue;if(x===null)return -o.dir;if(y===null)return o.dir;if(compare(x,y,"<"))return -o.dir;if(compare(x,y,">"))return o.dir}return 0});stages.push({stage:"ORDER BY",rows:result.length})}
  if(config.limit!==undefined){result=result.slice(config.offset??0,(config.offset??0)+config.limit);stages.push({stage:"Pagination",rows:result.length})}
  if(result.length>limits.resultRows)fail("Result row limit; refine query");
  const report={kind:"structured-query-simulation",warning:WARNING,model:MODEL,fixture:fixtureName,synthetic:true,bindingsNotice:"Binding values are user-supplied and are not independently verified as fictional.",...(fixtureName==="generated"?{generator:{count:generatedConfig.count,seed:generatedConfig.seed??1,columns:generatedConfig.columns}}:{}),sql:generated.sql,parameters:generated.parameters.map((p,i)=>({...p,value:params[i].value})),columns:columns.map(c=>c.label),rows:result,stages};
  if(JSON.stringify(report).length>limits.outputChars)fail("Result size limit; refine query");
  return report;
 }
 const api=Object.freeze({simulate,dataset,datasets:Object.freeze(Object.keys(fixtures)),warning:WARNING,model:MODEL,limits});
 if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLSimulator=api;
})(typeof window!=="undefined"?window:globalThis);
