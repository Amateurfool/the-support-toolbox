"use strict";
(function(root){
 const scripts=typeof module!=="undefined"?require("./sql-scripts.js"):root.toolboxSQLScripts;
 const builder=typeof module!=="undefined"?require("./sql-builder.js"):root.toolboxSQLBuilder;
 const lex=typeof module!=="undefined"?require("./sql-lex.js"):root.toolboxSQLLex;
 const dialects=["sqlserver","mysql","postgres","sqlite"];
 const definitions=[
  ["integer",{type:"integer"},"Whole numbers; signed range and overflow vary."],
  ["bigint",{type:"bigint"},"Large whole numbers; SQLite INTEGER is a signed 64-bit storage class."],
  ["decimal",{type:"decimal",precision:18,scale:2},"Exact decimal in server engines; SQLite NUMERIC affinity does not enforce decimal precision or scale."],
  ["boolean",{type:"boolean"},"Boolean conventions vary; SQLite uses integer affinity in this mapping."],
  ["text",{type:"text"},"Variable-length text; collation and length limits vary."],
  ["varchar",{type:"varchar",length:100},"Bounded text declaration where supported; SQLite TEXT does not enforce length."],
  ["date",{type:"date"},"Calendar date; SQLite mapping stores text."],
  ["datetime",{type:"datetime"},"Date and time; precision and time-zone semantics differ."],
  ["guid",{type:"guid"},"Identifier representation varies; text mappings do not validate UUID format."],
  ["binary",{type:"binary"},"Binary data; engine-specific length and binding rules apply."]
 ];
 function dataTypes(query=""){
  if(typeof query!=="string"||query.length>200)throw Error("Reference search limit");
  const q=query.trim().toLowerCase();
  return definitions.map(([name,spec,note])=>({name,sqlserver:scripts.sqlType(spec,"sqlserver"),mysql:scripts.sqlType(spec,"mysql"),postgres:scripts.sqlType(spec,"postgres"),sqlite:scripts.sqlType(spec,"sqlite"),note})).filter(x=>!q||Object.values(x).join(" ").toLowerCase().includes(q));
 }
 const entries=[
  {name:"Find duplicates",purpose:"Count rows grouped by a key; review NULL and collation behaviour.",sql:"SELECT key_column, COUNT(*) AS total\nFROM table_name\nGROUP BY key_column\nHAVING COUNT(*) > 1;"},
  {name:"Find missing relationships",purpose:"Use a non-nullable target key; review join cardinality.",sql:"SELECT a.id\nFROM source_table AS a\nLEFT JOIN target_table AS b ON a.target_id = b.id\nWHERE b.id IS NULL;"},
  {name:"Count NULL values",purpose:"COUNT(*) includes rows; COUNT(column) excludes NULL.",sql:"SELECT COUNT(*) AS total_rows, COUNT(value_column) AS nonnull_rows\nFROM table_name;"},
  {name:"Group by status",purpose:"Summarise counts without returning individual records.",sql:"SELECT status, COUNT(*) AS total\nFROM table_name\nGROUP BY status\nORDER BY total DESC;"},
  {name:"SQL Server tables and schemas",dialect:"sqlserver",purpose:"Review metadata visibility and permissions; no live connection from the Toolbox.",sql:"SELECT s.name AS schema_name, t.name AS table_name\nFROM sys.tables AS t\nJOIN sys.schemas AS s ON t.schema_id = s.schema_id\nORDER BY s.name, t.name;"},
  {name:"SQL Server column metadata",dialect:"sqlserver",purpose:"Metadata only; user permissions affect returned objects.",sql:"SELECT OBJECT_SCHEMA_NAME(c.object_id) AS schema_name,\n       OBJECT_NAME(c.object_id) AS object_name, c.name, c.max_length,\n       c.precision, c.scale, c.is_nullable\nFROM sys.columns AS c\nJOIN sys.tables AS t ON t.object_id = c.object_id;"},
  {name:"SQL Server index metadata",dialect:"sqlserver",purpose:"Review index type, uniqueness and enabled status; not usage statistics.",sql:"SELECT OBJECT_SCHEMA_NAME(i.object_id) AS schema_name,\n       OBJECT_NAME(i.object_id) AS table_name, i.name, i.type_desc,\n       i.is_unique, i.is_disabled\nFROM sys.indexes AS i\nJOIN sys.tables AS t ON t.object_id = i.object_id;"},
  {name:"SQL Server active session summary",dialect:"sqlserver",purpose:"Requires appropriate permissions; session identifiers can be sensitive. Do not share unreviewed output.",sql:"SELECT session_id, status, cpu_time, total_elapsed_time\nFROM sys.dm_exec_sessions\nWHERE is_user_process = 1;"},
  {name:"Current timestamp",purpose:"Syntax is shared, but clock, transaction and time-zone semantics differ.",sql:"SELECT CURRENT_TIMESTAMP;"},
  {name:"Preview a bounded target",purpose:"Replace the placeholder and review parameter binding in the target client.",dialect:"sqlserver",sql:"SELECT TOP (100) *\nFROM table_name\nWHERE id = @id\nORDER BY id;"}
 ];
 function reference(query="",dialect="sqlserver"){
  if(!dialects.includes(dialect)||typeof query!=="string"||query.length>200)throw Error("Invalid reference query");
  const q=query.trim().toLowerCase();
  return entries.filter(x=>(!x.dialect||x.dialect===dialect)&&(!q||[x.name,x.purpose,x.sql].join(" ").toLowerCase().includes(q))).map(x=>({...x}));
 }
 function convertStructured(config,from,to){
  if(!dialects.includes(from)||!dialects.includes(to)||!config||typeof config!=="object"||Array.isArray(config))throw Error("Invalid conversion configuration");
  if(config.dialect!==undefined&&config.dialect!==from)throw Error("Source dialect mismatch");
  // The source must pass the same structured builder. Never substitute words
  // in arbitrary input SQL, infer data types or promise semantic equivalence.
  const source=builder.select({...config,dialect:from});
  const target=builder.select({...config,dialect:to});
  return {source:source.sql,target:target.sql,sourceParameters:source.parameters,targetParameters:target.parameters,notice:"Structured SELECT regeneration, not arbitrary SQL translation. Review parameter binding, collation, types, NULL handling, ordering and database version."};
 }
 function convertTimestamp(sql,from,to){
  if(!dialects.includes(from)||!dialects.includes(to))throw Error("Unsupported dialect");
  if(typeof sql!=="string"||sql.length>1000)throw Error("Expression limit");
  const t=lex.tokenize(sql,from).filter(x=>x.type!=="space");
  if(t.at(-1)?.text===";")t.pop();
  const normalized=t.map(x=>x.type==="word"?x.text.toUpperCase():x.text).join(" ");
  const supported=normalized==="CURRENT_TIMESTAMP"||(from==="sqlserver"&&normalized==="GETDATE ( )")||((from==="mysql"||from==="postgres")&&normalized==="NOW ( )");
  if(!supported||t.some(x=>!["word","punctuation"].includes(x.type)))throw Error("Only isolated supported current timestamp expressions can be converted; no arbitrary SQL");
  return {sql:"CURRENT_TIMESTAMP",from,to,notice:"Corresponding current timestamp expression, not identical clock, precision, time-zone or transaction semantics. Review target engine."};
 }
 const api=Object.freeze({dataTypes,reference,convertStructured,convertTimestamp});
 if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLReference=api;
})(typeof window!=="undefined"?window:globalThis);
