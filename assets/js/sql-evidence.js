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
    missingIndexes.push({database:short(attr("Database")),schema:short(attr("Schema")),table:short(attr("Table")),notice:"Optimizer suggestion only; review workload, existing indexes and write overhead."});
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
 function schema(input){
  if(typeof input!=="string"||!input.trim()||input.length>500000)throw Error("Schema input limit or empty input");
  const data=JSON.parse(input);
  if(!data||typeof data!=="object"||Array.isArray(data)||data.version!==1||!Array.isArray(data.objects)||data.objects.length>5000)throw Error("Expected schema snapshot version 1");
  const records=new Map(),allowed=["schema","table","kind","name","definition"];
  const string=(x,max,required=true)=>{if(typeof x!=="string"||x.length>max||(required&&!x.trim())||/[\x00-\x1f\x7f]/.test(x))throw Error("Invalid schema field");return x};
  for(const item of data.objects){
   if(!item||typeof item!=="object"||Array.isArray(item)||Object.keys(item).some(k=>!allowed.includes(k))||!TYPES.includes(item.kind))throw Error("Unsupported schema record");
   const record={schema:string(item.schema,128,false),table:string(item.table,128),kind:item.kind,name:string(item.name,128,item.kind!=="table"),definition:string(item.definition,2000,false)};
   const key=JSON.stringify([record.schema,record.table,record.kind,record.name]);
   if(records.has(key))throw Error("Duplicate schema object");
   records.set(key,record);
  }
  return records;
 }
 function compareSchemas(first,second){
  const a=schema(first),b=schema(second),added=[],removed=[],changed=[];let unchanged=0;
  for(const [key,record] of a){
   const target=b.get(key);
   if(!target)removed.push(record);
   else if(record.definition!==target.definition)changed.push({before:record,after:target});
   else unchanged++;
  }
  for(const [key,record] of b)if(!a.has(key))added.push(record);
  const cap=200,counts={added:added.length,removed:removed.length,changed:changed.length,unchanged};
  return {counts,added:added.slice(0,cap),removed:removed.slice(0,cap),changed:changed.slice(0,cap),truncated:added.length>cap||removed.length>cap||changed.length>cap,notice:"Case-sensitive exact object identity and definition-text comparison of supplied snapshots, not a database schema parser or semantic equivalence check. Added/removed are relative to the second snapshot. No migration SQL generated; verify object definitions and dependencies independently."};
 }
 const api=Object.freeze({plan,compareSchemas,MAX_XML});
 if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLEvidence=api;
})(typeof window!=="undefined"?window:globalThis);
