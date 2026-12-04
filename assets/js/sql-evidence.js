"use strict";
(function(root){
 const NS="http://schemas.microsoft.com/sqlserver/2004/07/showplan";
 const MAX_XML=1000000,MAX_NODES=20000,MAX_OPERATORS=2000;
 function finite(v){if(v===null||v===undefined||v==="")return null;if(!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v))return null;const n=Number(v);return Number.isFinite(n)&&n>=0?n:null}
 function plan(xml,Parser=typeof DOMParser!=="undefined"?DOMParser:null){
  if(typeof xml!=="string"||!xml.trim()||xml.length>MAX_XML)throw Error("Plan input limit or empty input");
  // Reject all DTD/entity declarations, non-XML processing instructions and
  // external stylesheet directives before parsing. No XML is rendered or fetched.
  const body=xml.replace(/^\uFEFF?\s*<\?xml\s+[^?]*\?>/i,"");
  if(/<!DOCTYPE|<!ENTITY|<\?/i.test(body))throw Error("Unsupported XML declaration or processing instruction");
  if(!Parser)throw Error("Browser XML parser required");
  const doc=new Parser().parseFromString(xml,"application/xml");
  if(doc.getElementsByTagName("parsererror").length||doc.doctype)throw Error("Malformed or unsupported XML");
  const el=doc.documentElement;
  if(!el||el.localName!=="ShowPlanXML"||el.namespaceURI!==NS)throw Error("SQL Server Showplan XML required");
  const stack=[{node:el,depth:0,parent:null}],operators=[],statements=[],warnings=[],missingIndexes=[];
  let count=0;
  const short=v=>v===null?null:String(v).slice(0,256);
  while(stack.length){
   const {node,depth,parent}=stack.pop();
   if(++count>MAX_NODES||depth>100)throw Error("Plan complexity limit");
   if(node.namespaceURI!==NS)continue;
   let active=parent;
   const attr=k=>node.getAttribute(k),num=k=>finite(attr(k));
   if(/^Stmt(?:Simple|Cond|Cursor|UseDb|Receive|Send|Declare|Assign|Return|Print|Set|Query|Insert|Update|Delete|Merge|Exec)$/.test(node.localName)){
    if(statements.length>=500)throw Error("Statement limit");
    active={kind:"statement",index:statements.length+1};
    statements.push({index:active.index,type:short(attr("StatementType")),estimatedSubtreeCost:num("StatementSubTreeCost"),estimatedRows:num("StatementEstRows")});
   }else if(node.localName==="RelOp"){
    if(operators.length>=MAX_OPERATORS)throw Error("Operator limit");
    const entry={index:operators.length+1,parentOperator:parent?.kind==="operator"?parent.index:null,statement:parent?.statement??(parent?.kind==="statement"?parent.index:null),nodeId:short(attr("NodeId")),physical:short(attr("PhysicalOp")),logical:short(attr("LogicalOp")),estimatedRows:num("EstimateRows"),estimatedSubtreeCost:num("EstimatedTotalSubtreeCost"),actualRows:null,actualExecutions:null,runtimeCounters:0,object:null};
    operators.push(entry);active={kind:"operator",index:entry.index,statement:entry.statement};
   }else if(node.localName==="RunTimeCountersPerThread"&&parent?.kind==="operator"){
    const op=operators[parent.index-1],rows=num("ActualRows"),executions=num("ActualExecutions");
    // These are sums of reported counters, not an elapsed-time or per-execution comparison.
    if(rows!==null)op.actualRows=(op.actualRows??0)+rows;
    if(executions!==null)op.actualExecutions=(op.actualExecutions??0)+executions;
    op.runtimeCounters++;
   }else if(node.localName==="Object"&&parent?.kind==="operator"){
    const op=operators[parent.index-1];
    if(!op.object)op.object={database:short(attr("Database")),schema:short(attr("Schema")),table:short(attr("Table")),index:short(attr("Index"))};
   }else if(node.localName==="Warnings"){
    if(warnings.length>=500)throw Error("Warning limit");
    warnings.push({operator:parent?.kind==="operator"?parent.index:null,types:Array.from(node.children).slice(0,20).map(x=>short(x.localName)),attributes:Array.from(node.attributes).slice(0,20).map(a=>({name:short(a.localName),value:short(a.value)}))});
   }else if(node.localName==="MissingIndex"){
    if(missingIndexes.length>=500)throw Error("Missing index evidence limit");
    const groups=Array.from(node.children).filter(n=>n.namespaceURI===NS&&n.localName==="ColumnGroup");
    if(groups.length>20||groups.some(g=>g.children.length>64))throw Error("Missing index column limit");
    const columnGroups=groups.map(g=>({usage:short(g.getAttribute("Usage")),columns:Array.from(g.children).filter(n=>n.namespaceURI===NS&&n.localName==="Column").map(n=>short(n.getAttribute("Name")))}));
    const impact=node.parentElement?.namespaceURI===NS&&node.parentElement.localName==="MissingIndexGroup"?finite(node.parentElement.getAttribute("Impact")):null;
    missingIndexes.push({database:short(attr("Database")),schema:short(attr("Schema")),table:short(attr("Table")),estimatedImpact:impact!==null&&impact<=100?impact:null,columnGroups,notice:"Optimizer suggestion only; review workload, existing indexes and write overhead. Estimated impact is not a measured performance improvement."});
   }
   for(let i=node.children.length-1;i>=0;i--)stack.push({node:node.children[i],depth:depth+1,parent:active});
  }
  for(const op of operators){
   if(!Number.isFinite(op.actualRows))op.actualRows=null;
   if(!Number.isFinite(op.actualExecutions))op.actualExecutions=null;
  }
  return {statements,operators,warnings,missingIndexes,notice:"Saved Showplan evidence only. Costs are optimizer estimates, not durations. Actual rows are summed reported counters; estimated rows may be per execution. Scans and missing-index suggestions are not automatic problems. Plan object names may be sensitive. No query text, literal values or parameter lists are extracted."};
 }
 const TYPES=["table","column","primaryKey","foreignKey","index","constraint"];
 const CATALOG_FIELDS=["schema","table","name","typeSchema","dataType","ordinal","maxLengthBytes","precision","scale","nullable","identity","computed","collation","defaultDefinition","computedDefinition"];
 const CATALOG_QUERY="-- REVIEW ONLY: run separately in an authorised SQL Server test database (SQL Server 2016+).\n-- Metadata visibility depends on permissions. No table data is requested.\nSELECT s.name AS [schema], t.name AS [table], c.name AS [name],\n       SCHEMA_NAME(ty.schema_id) AS typeSchema, ty.name AS dataType,\n       c.column_id AS ordinal, c.max_length AS maxLengthBytes,\n       c.precision AS [precision], c.scale AS scale, c.is_nullable AS nullable,\n       c.is_identity AS [identity], c.is_computed AS computed,\n       c.collation_name AS collation, dc.definition AS defaultDefinition,\n       cc.definition AS computedDefinition\nFROM sys.tables AS t\nJOIN sys.schemas AS s ON s.schema_id = t.schema_id\nJOIN sys.columns AS c ON c.object_id = t.object_id\nJOIN sys.types AS ty ON ty.user_type_id = c.user_type_id\nLEFT JOIN sys.default_constraints AS dc ON dc.object_id = c.default_object_id\nLEFT JOIN sys.computed_columns AS cc ON cc.object_id = c.object_id AND cc.column_id = c.column_id\nORDER BY s.name, t.name, c.column_id\nFOR JSON PATH, INCLUDE_NULL_VALUES;";
 const own=(o,k)=>Object.hasOwn(o,k);
 const fail=m=>{throw Error(m)};
 function shape(o,required,optional=[]){if(!o||typeof o!=="object"||Array.isArray(o)||Object.keys(o).some(k=>!required.includes(k)&&!optional.includes(k))||required.some(k=>!own(o,k)))fail("Invalid or unsupported schema fields");return o}
 const str=(x,max=128,empty=false)=>{if(typeof x!=="string"||x.length>max||(!empty&&!x.trim())||/[\x00-\x1f\x7f]/.test(x))fail("Invalid schema field");return x};
 const expression=x=>{if(x===null)return null;if(typeof x!=="string"||x.length>2000||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x))fail("Invalid definition");return x};
 const bool=x=>{if(typeof x!=="boolean")fail("Boolean metadata expected");return x};
 const int=(x,min,max)=>{if(!Number.isSafeInteger(x)||x<min||x>max)fail("Invalid numeric metadata");return x};
 function names(x,max=64){if(!Array.isArray(x)||!x.length||x.length>max)fail("Invalid metadata columns");const a=x.map(v=>str(v));if(new Set(a).size!==a.length)fail("Duplicate metadata column");return a}
 function metadata(kind,m){
  if(kind==="table"){shape(m,[]);return {}}
  if(kind==="column"){
   shape(m,["typeSchema","dataType","nullable"],["ordinal","maxLengthBytes","precision","scale","identity","computed","collation","defaultDefinition","computedDefinition"]);
   const out={typeSchema:str(m.typeSchema,128,true),dataType:str(m.dataType),nullable:bool(m.nullable)};
   for(const [key,min,max] of [["ordinal",1,1000000],["maxLengthBytes",-1,1000000000],["precision",0,255],["scale",0,255]])if(own(m,key))out[key]=int(m[key],min,max);
   for(const key of ["identity","computed"])if(own(m,key))out[key]=bool(m[key]);
   if(own(m,"collation"))out.collation=m.collation===null?null:str(m.collation);
   for(const key of ["defaultDefinition","computedDefinition"])if(own(m,key))out[key]=expression(m[key]);
   return out;
  }
  if(kind==="primaryKey"){shape(m,["columns"],["clustered"]);return {columns:names(m.columns),...(own(m,"clustered")?{clustered:bool(m.clustered)}:{})}}
  if(kind==="foreignKey"){
   shape(m,["columns","referencedSchema","referencedTable","referencedColumns"],["onDelete","onUpdate","disabled"]);
   const columns=names(m.columns),referencedColumns=names(m.referencedColumns);
   if(columns.length!==referencedColumns.length)fail("Foreign-key column count mismatch");
   const out={columns,referencedSchema:str(m.referencedSchema,128,true),referencedTable:str(m.referencedTable),referencedColumns};
   for(const key of ["onDelete","onUpdate"])if(own(m,key)){if(!["NO ACTION","CASCADE","SET NULL","SET DEFAULT","RESTRICT"].includes(m[key]))fail("Unsupported referential action");out[key]=m[key]}
   if(own(m,"disabled"))out.disabled=bool(m.disabled);
   return out;
  }
  if(kind==="index"){
   shape(m,["keys","unique"],["include","type","filter"]);
   if(!Array.isArray(m.keys)||!m.keys.length||m.keys.length>64)fail("Invalid index keys");
   const keys=m.keys.map(k=>{shape(k,["column","direction"]);if(!["ASC","DESC"].includes(k.direction))fail("Invalid index direction");return {column:str(k.column),direction:k.direction}});
   if(new Set(keys.map(k=>k.column)).size!==keys.length)fail("Duplicate index key");
   const include=own(m,"include")?(Array.isArray(m.include)&&!m.include.length?[]:names(m.include)):[];
   if(include.some(c=>keys.some(k=>k.column===c)))fail("Duplicate included key");
   return {keys,unique:bool(m.unique),...(own(m,"include")?{include}:{}),...(own(m,"type")?{type:str(m.type)}:{}),...(own(m,"filter")?{filter:expression(m.filter)}:{})};
  }
  if(kind==="constraint"){shape(m,["type","definition"],["disabled"]);if(!["check","unique","default","other"].includes(m.type))fail("Unsupported constraint type");return {type:m.type,definition:expression(m.definition),...(own(m,"disabled")?{disabled:bool(m.disabled)}:{})}}
  fail("Unsupported schema object");
 }
 function schema(input){
  if(typeof input!=="string"||!input.trim()||input.length>500000)fail("Schema input limit or empty input");
  const data=JSON.parse(input),records=new Map();
  let format,dialect=null,items;
  if(Array.isArray(data)){
   format="sqlserver-column-catalog-v1";dialect="sqlserver";
   if(data.length>5000)fail("Catalog row limit");
   const tables=new Map(),columns=[];
   for(const row of data){
    shape(row,CATALOG_FIELDS);
    const identity={schema:str(row.schema,128,true),table:str(row.table),name:str(row.name)};
    const key=JSON.stringify([identity.schema,identity.table]);if(!tables.has(key))tables.set(key,{schema:identity.schema,table:identity.table,kind:"table",name:"",metadata:{}});
    const m=Object.fromEntries(CATALOG_FIELDS.slice(3).map(k=>[k,row[k]]));
    columns.push({...identity,kind:"column",metadata:m});
   }
   items=[...tables.values(),...columns];
  }else if(data?.version===1){shape(data,["version","objects"]);format="definition-text-v1";items=data.objects;}
  else if(data?.version===2){shape(data,["version","dialect","objects"]);if(!["sqlserver","mysql","postgres","sqlite","generic"].includes(data.dialect))fail("Unknown snapshot dialect");dialect=data.dialect;format="structured-metadata-v2";items=data.objects;}
  else fail("Expected supported schema snapshot");
  if(!Array.isArray(items)||items.length>5000)fail("Schema object limit");
  for(const item of items){
   const structured=format!=="definition-text-v1";
   shape(item,["schema","table","kind","name",structured?"metadata":"definition"]);
   if(!TYPES.includes(item.kind))fail("Unsupported schema record");
   const record={schema:str(item.schema,128,true),table:str(item.table),kind:item.kind,name:str(item.name,128,item.kind==="table")};
   if(structured){record.metadata=metadata(item.kind,item.metadata);record.definition=JSON.stringify(record.metadata);}
   else record.definition=str(item.definition,2000,true);
   const key=JSON.stringify([record.schema,record.table,record.kind,record.name]);
   if(records.has(key))fail("Duplicate schema object");records.set(key,record);
  }
  return {records,format,dialect};
 }
 function compareSchemas(first,second){
  const a=schema(first),b=schema(second),added=[],removed=[],changed=[];let unchanged=0;
  if(a.format!==b.format||a.dialect!==b.dialect)fail("Compare matching snapshot formats and dialects");
  for(const [key,record] of a.records){
   const target=b.records.get(key);
   if(!target)removed.push(record);
   else if(record.definition!==target.definition){
    const fields=record.metadata?Array.from(new Set([...Object.keys(record.metadata),...Object.keys(target.metadata)])).filter(k=>JSON.stringify(record.metadata[k])!==JSON.stringify(target.metadata[k])):null;
    changed.push({before:record,after:target,...(fields?{changedFields:fields}:{})});
   }else unchanged++;
  }
  for(const [key,record] of b.records)if(!a.records.has(key))added.push(record);
  const cap=200,counts={added:added.length,removed:removed.length,changed:changed.length,unchanged};
  const migrationReview=[];
  if(added.length)migrationReview.push("Review added objects and dependencies; prepare separately validated creation scripts.");
  if(changed.length)migrationReview.push("Review changed definitions, type conversion, nullability, defaults, dependent objects, data preservation and rollback.");
  if(removed.length)migrationReview.push("Do not automatically drop missing objects. Check metadata permissions, renames, dependencies and data retention.");
  if(!migrationReview.length)migrationReview.push("No differences detected within supplied metadata; completeness and compatibility are not established.");
  const notice="Case-sensitive exact object identity and supplied definition/metadata comparison; not semantic equivalence, database access or a migration plan. Added/removed are relative to the second snapshot. Metadata visibility and completeness may differ. Verify object definitions and dependencies independently. No migration SQL generated.";
  return {format:a.format,dialect:a.dialect,counts,added:added.slice(0,cap),removed:removed.slice(0,cap),changed:changed.slice(0,cap),truncated:added.length>cap||removed.length>cap||changed.length>cap,migrationReview,notice};
 }
 const api=Object.freeze({plan,compareSchemas,catalogQuery:CATALOG_QUERY,MAX_XML});

 if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLEvidence=api;
})(typeof window!=="undefined"?window:globalThis);
