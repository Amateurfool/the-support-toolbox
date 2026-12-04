"use strict";
(function(root){
 const profiles=Object.freeze({
  sqlserver:{open:"[",close:"]",marker:n=>"@p"+n},
  mysql:{open:"\x60",close:"\x60",marker:()=>"?"},
  postgres:{open:'"',close:'"',marker:n=>"$"+n},
  sqlite:{open:'"',close:'"',marker:n=>"?"+n}
 });
 const logicalTypes=Object.freeze(["text","integer","decimal","boolean","date","datetime","guid","binary"]);
 const notice="Review-only SQL template. No execution or database validation. Bind parameters separately using the target client; verify permissions, schema, affected rows and transaction strategy.";
 function profile(d){if(!Object.hasOwn(profiles,d))throw Error("Unsupported dialect");return profiles[d]}
 function ident(s,p,maxParts=3){
  if(typeof s!=="string"||s.length>384)throw Error("Invalid identifier");
  const parts=s.split(".");
  if(parts.length>maxParts||parts.some(x=>!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(x)))throw Error("Unsupported identifier");
  return parts.map(x=>p.open+x+p.close).join(".");
 }
 function list(a,max,name,min=1){if(!Array.isArray(a)||a.length<min||a.length>max)throw Error("Invalid "+name);return a}
 function int(n,min,max,name){if(!Number.isInteger(n)||n<min||n>max)throw Error("Invalid "+name);return n}
 function object(c){if(!c||typeof c!=="object"||Array.isArray(c))throw Error("Configuration object required");return c}
 function unique(items,name){const seen=new Set();for(const x of items){if(typeof x!=="string"||seen.has(x.toLowerCase()))throw Error("Duplicate or invalid "+name);seen.add(x.toLowerCase())}}
 function context(d){
  const p=profile(d),parameters=[];
  return {p,parameters,param(type,label){
   if(!logicalTypes.includes(type))throw Error("Unsupported logical parameter type");
   if(parameters.length>=200)throw Error("Parameter limit");
   const ordinal=parameters.length+1,placeholder=p.marker(ordinal);
   parameters.push({ordinal,placeholder,type,label});return placeholder;
  },result(sql,extra={}){return {sql,dialect:d,parameters,notice,...extra}}};
 }
 function columns(c,p,max=50){
  const a=list(c,max,"columns").map(x=>{object(x);return {name:x.name,id:ident(x.name,p,1),type:x.type}});
  unique(a.map(x=>x.name),"column");return a;
 }
 function insert(config,d="sqlserver"){
  const c=object(config),ctx=context(d),p=ctx.p,table=ident(c.table,p),cols=columns(c.columns,p),rows=int(c.rows??1,1,100,"row count");
  if(rows*cols.length>200)throw Error("Parameter limit");
  const values=Array.from({length:rows},(_,i)=>"("+cols.map(x=>ctx.param(x.type,"row "+(i+1)+" / "+x.name)).join(", ")+")");
  return ctx.result("INSERT INTO "+table+" ("+cols.map(x=>x.id).join(", ")+")\nVALUES "+values.join(",\n       ")+";");
 }
 function update(config,d="sqlserver"){
  const c=object(config),ctx=context(d),p=ctx.p,table=ident(c.table,p),sets=columns(c.assignments,p,20),keys=columns(c.conditions,p,20);
  const assignments=sets.map(x=>x.id+" = "+ctx.param(x.type,"SET / "+x.name));
  const filters=keys.map(x=>x.id+" = "+ctx.param(x.type,"WHERE / "+x.name));
  const where=filters.join(" AND ");
  const previewCtx=context(d);
  const previewWhere=keys.map(x=>x.id+" = "+previewCtx.param(x.type,"WHERE / "+x.name)).join(" AND ");
  const previewParameters=previewCtx.parameters.map((x,i)=>({...x,originalOrdinal:sets.length+i+1,originalPlaceholder:ctx.parameters[sets.length+i].placeholder}));
  return ctx.result("UPDATE "+table+"\nSET "+assignments.join(",\n    ")+"\nWHERE "+where+";",{preview:"SELECT *\nFROM "+table+"\nWHERE "+previewWhere+";",previewParameters,notice:notice+" WHERE is required but does not guarantee a restricted target. Bind the preview's independently numbered parameters using the original WHERE values, not the SET values."});
 }
 function inList(config,d="sqlserver"){
  const c=object(config),ctx=context(d),p=ctx.p,count=int(c.count,1,200,"list count");
  const col=c.column===undefined?"":ident(c.column,p)+" ";
  if(c.operator!==undefined&&!["IN","NOT IN"].includes(c.operator))throw Error("Unsupported list operator");
  return ctx.result(col+(c.operator??"IN")+" ("+Array.from({length:count},(_,i)=>ctx.param(c.type,"value "+(i+1))).join(", ")+")");
 }
 function sqlType(spec,d){
  object(spec);const t=spec.type;
  const map={
   sqlserver:{integer:"INT",bigint:"BIGINT",boolean:"BIT",date:"DATE",datetime:"DATETIME2",guid:"UNIQUEIDENTIFIER",binary:"VARBINARY(MAX)",text:"NVARCHAR(MAX)"},
   mysql:{integer:"INT",bigint:"BIGINT",boolean:"BOOLEAN",date:"DATE",datetime:"DATETIME",guid:"CHAR(36)",binary:"BLOB",text:"TEXT"},
   postgres:{integer:"INTEGER",bigint:"BIGINT",boolean:"BOOLEAN",date:"DATE",datetime:"TIMESTAMP",guid:"UUID",binary:"BYTEA",text:"TEXT"},
   sqlite:{integer:"INTEGER",bigint:"INTEGER",boolean:"INTEGER",date:"TEXT",datetime:"TEXT",guid:"TEXT",binary:"BLOB",text:"TEXT"}
  };
  profile(d);
  if(t==="varchar"){const n=int(spec.length,1,d==="sqlserver"?4000:4000,"text length");return d==="sqlite"?"TEXT":(d==="sqlserver"?"NVARCHAR":"VARCHAR")+"("+n+")"}
  if(t==="decimal"){const precision=int(spec.precision,1,38,"precision"),scale=int(spec.scale,0,precision,"scale");return d==="sqlite"?"NUMERIC":"DECIMAL("+precision+", "+scale+")"}
  if(!Object.hasOwn(map[d],t))throw Error("Unsupported column type");
  return map[d][t];
 }
 function tableDefinition(config,d="sqlserver"){
  const c=object(config),p=profile(d),table=ident(c.table,p),a=list(c.columns,50,"columns");
  const names=a.map(x=>{object(x);return x.name});unique(names,"column");
  const pk=list(c.primaryKey??[],20,"primary key",0);unique(pk,"primary key column");
  if(pk.some(x=>!names.includes(x)))throw Error("Primary key column not found");
  const parts=a.map(x=>{
   if(typeof x.nullable!=="boolean")throw Error("Choose column nullability");
   if(pk.includes(x.name)&&x.nullable)throw Error("Primary key columns must be NOT NULL");
   return ident(x.name,p,1)+" "+sqlType(x,d)+(x.nullable?" NULL":" NOT NULL");
  });
  if(pk.length)parts.push("PRIMARY KEY ("+pk.map(x=>ident(x,p,1)).join(", ")+")");
  return {sql:"CREATE TABLE "+table+" (\n    "+parts.join(",\n    ")+"\n);",dialect:d,notice:notice+" SQLite uses type affinity; lengths, scale and logical types are not enforced by this template. Defaults, foreign keys, identity and arbitrary expressions are not supported."};
 }
 function indexScript(config,d="sqlserver"){
  const c=object(config),p=profile(d),table=ident(c.table,p),name=ident(c.name,p,1),keys=list(c.keys,16,"index keys");
  if(d==="sqlite"&&c.table.includes("."))throw Error("SQLite qualified index targets not supported by this template");
  unique(keys.map(x=>{object(x);return x.column}),"index key");
  const cols=keys.map(x=>{if(!["ASC","DESC"].includes(x.direction))throw Error("Invalid sort direction");return ident(x.column,p,1)+" "+x.direction});
  const includes=list(c.include??[],32,"included columns",0);
  unique(includes,"included column");
  if(includes.some(x=>keys.some(k=>k.column.toLowerCase()===x.toLowerCase())))throw Error("Included column duplicates index key");
  if(includes.length&&!["sqlserver","postgres"].includes(d))throw Error("Included columns not supported by this dialect template");
  return {sql:"CREATE "+(c.unique===true?"UNIQUE ":"")+"INDEX "+name+" ON "+table+" ("+cols.join(", ")+")"+(includes.length?" INCLUDE ("+includes.map(x=>ident(x,p,1)).join(", ")+")":"")+";",dialect:d,notice:notice+" Index creation may lock tables, consume resources or fail on existing data. Verify database version, schema and index limits."};
 }
 function transaction(config,d="sqlserver"){
  const c=object(config);profile(d);
  const kind=c.kind??"rollback";
  if(!["rollback","commit"].includes(kind))throw Error("Unsupported transaction ending");
  const begin=d==="sqlserver"?"BEGIN TRANSACTION;":d==="mysql"?"START TRANSACTION;":"BEGIN;";
  const end=kind==="commit"?"COMMIT;":"ROLLBACK;";
  if(c.errorHandling===true){
   if(d!=="sqlserver")throw Error("TRY/CATCH template is T-SQL only");
   return {sql:"BEGIN TRY\n    BEGIN TRANSACTION;\n    -- Add independently reviewed statements here.\n    "+end+"\nEND TRY\nBEGIN CATCH\n    IF XACT_STATE() <> 0 ROLLBACK;\n    THROW;\nEND CATCH;",dialect:d,notice:notice+" Standalone transaction example only; not suitable inside an existing transaction without review. Some operations are not transactional."};
  }
  return {sql:begin+"\n-- Add independently reviewed statements here.\n"+end,dialect:d,notice:notice+" Standalone transaction template; review existing transactions, auto-commit and nontransactional operations."};
 }
 function procedure(config,d="sqlserver"){
  const c=object(config),p=profile(d);
  if(d!=="sqlserver")throw Error("Stored procedure template currently supports SQL Server only");
  const name=ident(c.name,p,2),a=list(c.parameters??[],20,"procedure parameters",0);
  unique(a.map(x=>{object(x);return x.name}),"parameter");
  const declarations=a.map(x=>{if(!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(x.name))throw Error("Invalid parameter name");return "@"+x.name+" "+sqlType(x,d)});
  return {sql:"CREATE PROCEDURE "+name+(declarations.length?"\n    "+declarations.join(",\n    "):"")+"\nAS\nBEGIN\n    SET NOCOUNT ON;\n    -- Add independently reviewed statements here.\n    RETURN;\nEND;",dialect:d,notice:notice+" Creates a database object if run. Template body intentionally contains no supplied SQL. Verify deployment and procedure permissions."};
 }
 const api=Object.freeze({insert,update,inList,tableDefinition,indexScript,transaction,procedure,sqlType,logicalTypes});
 if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLScripts=api;
})(typeof window!=="undefined"?window:globalThis);
