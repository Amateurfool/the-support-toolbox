"use strict";
(function(root){
  // Structured SELECT subset. No arbitrary expression interpolation or execution.
  const dialects=Object.freeze({
    sqlserver:{open:"[",close:"]",joins:["INNER","LEFT","RIGHT","FULL","CROSS"],parameter:n=>"@p"+n},
    mysql:{open:"\x60",close:"\x60",joins:["INNER","LEFT","RIGHT","CROSS"],parameter:()=>"?"},
    postgres:{open:'"',close:'"',joins:["INNER","LEFT","RIGHT","FULL","CROSS"],parameter:n=>"$"+n},
    sqlite:{open:'"',close:'"',joins:["INNER","LEFT","CROSS"],parameter:n=>"?"+n}
  });
  const types=["text","integer","decimal","boolean","date","datetime","guid","binary"];
  function profile(d){if(!Object.hasOwn(dialects,d))throw Error("Unsupported SQL dialect");return dialects[d]}
  function identifier(value,p,maxParts=3){
    if(typeof value!=="string"||value.length>384)throw Error("Invalid identifier");
    const parts=value.split(".");
    if(parts.length>maxParts||parts.some(x=>!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(x)))throw Error("Invalid or unsupported identifier");
    return parts.map(x=>p.open+x+p.close).join(".");
  }
  function table(value,p){
    if(!value||typeof value!=="object")throw Error("Table definition required");
    return identifier(value.name,p)+(value.alias===undefined?"":" AS "+identifier(value.alias,p,1));
  }
  function list(value,max,name,required=false){
    if(value===undefined&&!required)return [];
    if(!Array.isArray(value)||value.length>max||(required&&!value.length))throw Error("Invalid "+name);
    return value;
  }
  function context(d){
    const p=profile(d),parameters=[];
    const param=type=>{
      if(!types.includes(type))throw Error("Choose a supported parameter type");
      if(parameters.length>=100)throw Error("Parameter limit");
      const marker=p.parameter(parameters.length+1);
      parameters.push({ordinal:parameters.length+1,placeholder:marker,type});
      return marker;
    };
    let conditionCount=0;
    function condition(c,depth=0,allowAggregate=false){
      if(!c||typeof c!=="object"||depth>8||++conditionCount>100)throw Error("Condition limit or invalid condition");
      if(c.kind==="group"){
        if(c.operator!=="AND"&&c.operator!=="OR")throw Error("Invalid condition group");
        return "("+list(c.items,20,"condition items",true).map(x=>condition(x,depth+1,allowAggregate)).join(" "+c.operator+" ")+")";
      }
      if(c.kind!=="predicate")throw Error("Unsupported condition kind");
      let col;
      if(c.aggregate!==undefined){
        if(!allowAggregate||!["COUNT","SUM","AVG","MIN","MAX"].includes(c.aggregate)||(c.column==="*"&&c.aggregate!=="COUNT"))throw Error("Unsupported condition aggregate");
        col=c.aggregate+"("+(c.column==="*"?"*":identifier(c.column,p))+")";
      }else col=identifier(c.column,p);
      const op=c.operator;
      if(op==="IS NULL"||op==="IS NOT NULL")return col+" "+op;
      if(op==="BETWEEN"||op==="NOT BETWEEN")return col+" "+op+" "+param(c.type)+" AND "+param(c.type);
      if(op==="IN"||op==="NOT IN"){
        if(!Number.isInteger(c.count)||c.count<1||c.count>50)throw Error("Invalid IN parameter count");
        return col+" "+op+" ("+Array.from({length:c.count},()=>param(c.type)).join(", ")+")";
      }
      if(!["=","<>","<",">","<=",">=","LIKE","NOT LIKE"].includes(op))throw Error("Unsupported comparison operator");
      return col+" "+op+" "+param(c.type);
    }
    return {p,parameters,condition};
  }
  function joinClause(joins,p){
    let sql="";
    for(const j of list(joins,12,"joins")){
      if(!j||!p.joins.includes(j.type))throw Error("Join not supported for selected dialect");
      sql+="\n"+j.type+" JOIN "+table(j.table,p);
      if(j.type==="CROSS"){
        if(j.on!==undefined)throw Error("CROSS JOIN does not accept ON in this builder");
      }else{
        sql+=" ON "+list(j.on,10,"join relationships",true).map(x=>{
          if(!x||typeof x!=="object")throw Error("Invalid join relationship");
          return identifier(x.left,p)+" = "+identifier(x.right,p);
        }).join(" AND ");
      }
    }
    return sql;
  }
  function select(config){
    if(!config||typeof config!=="object")throw Error("Query configuration required");
    const d=config.dialect??"sqlserver",{p,parameters,condition}=context(d);
    const columns=list(config.columns,50,"columns",true).map(c=>{
      if(c==="*")return "*";
      if(typeof c==="string")return identifier(c,p);
      if(!c||typeof c!=="object")throw Error("Invalid column");
      let expr;
      if(c.aggregate!==undefined){
        if(!["COUNT","SUM","AVG","MIN","MAX"].includes(c.aggregate))throw Error("Unsupported aggregate");
        if(c.column==="*"&&c.aggregate!=="COUNT")throw Error("Unsupported aggregate wildcard");
        expr=c.aggregate+"("+(c.column==="*"?"*":identifier(c.column,p))+")";
      }else expr=identifier(c.column,p);
      return expr+(c.alias===undefined?"":" AS "+identifier(c.alias,p,1));
    });
    let limit=config.limit;
    if(limit!==undefined&&(!Number.isInteger(limit)||limit<1||limit>100000))throw Error("Invalid row limit");
    const offset=config.offset;
    if(offset!==undefined&&(!Number.isInteger(offset)||offset<0||offset>10000000||limit===undefined))throw Error("Invalid offset or missing row limit");
    const top=d==="sqlserver"&&limit!==undefined&&offset===undefined?"TOP ("+limit+") ":"";
    let sql="SELECT "+(config.distinct===true?"DISTINCT ":"")+top+columns.join(", ")+"\nFROM "+table(config.from,p);
    sql+=joinClause(config.joins,p);
    if(config.where!==undefined)sql+="\nWHERE "+condition(config.where);
    const grouping=list(config.groupBy,20,"grouping");
    if(grouping.length)sql+="\nGROUP BY "+grouping.map(x=>identifier(x,p)).join(", ");
    if(config.having!==undefined){
      if(!grouping.length)throw Error("HAVING requires GROUP BY in this builder");
      sql+="\nHAVING "+condition(config.having,0,true);
    }
    const ordering=list(config.orderBy,20,"ordering");
    if(offset!==undefined&&!ordering.length)throw Error("Pagination requires explicit ordering");
    if(ordering.length)sql+="\nORDER BY "+ordering.map(x=>{
      if(!x||!["ASC","DESC"].includes(x.direction))throw Error("Invalid sort direction");
      return identifier(x.column,p)+" "+x.direction;
    }).join(", ");
    if(d==="sqlserver"&&offset!==undefined)sql+="\nOFFSET "+offset+" ROWS FETCH NEXT "+limit+" ROWS ONLY";
    else if(d!=="sqlserver"&&limit!==undefined)sql+="\nLIMIT "+limit+(offset===undefined?"":" OFFSET "+offset);
    return {sql:sql+";",parameters,dialect:d,notice:"Structured SELECT subset; review identifiers, parameter binding, joins, grouping and target database. Not database validation or a safety guarantee."};
  }
  function where(config,d="sqlserver"){
    const {parameters,condition}=context(d);
    return {sql:"WHERE "+condition(config),parameters,dialect:d,notice:"Review target rows and parameter bindings; this does not establish safety."};
  }
  function joins(config,d="sqlserver"){
    const p=profile(d);
    if(!config||typeof config!=="object")throw Error("Join configuration required");
    const result=joinClause(config.joins,p);
    if(!result)throw Error("At least one join required");
    return {sql:"FROM "+table(config.from,p)+result,dialect:d,notice:"Review join keys and cardinality; no database validation."};
  }
  function dateExpression(config,d="sqlserver"){
    const p=profile(d);
    if(!config||typeof config!=="object")throw Error("Date expression configuration required");
    const unit=config.unit,amount=config.amount;
    if(!["year","month","day","hour","minute","second"].includes(unit)||!Number.isInteger(amount)||Math.abs(amount)>10000)throw Error("Invalid date unit or amount");
    const base=config.column===undefined?"CURRENT_TIMESTAMP":identifier(config.column,p);
    let sql;
    if(d==="sqlserver")sql="DATEADD("+unit+", "+amount+", "+base+")";
    else if(d==="mysql")sql="DATE_ADD("+base+", INTERVAL "+amount+" "+unit.toUpperCase()+")";
    else if(d==="postgres")sql="("+base+" + INTERVAL '"+amount+" "+unit+"')";
    else sql="datetime("+base+", '"+(amount>=0?"+":"")+amount+" "+unit+"')";
    return {sql,dialect:d,notice:"Date arithmetic varies by engine, data type, time zone and month-end behaviour. Review against target database; SQLite datetime returns text."};
  }
  const api=Object.freeze({select,where,joins,dateExpression,dialectNames:Object.freeze(Object.keys(dialects))});
  if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLBuilder=api;
})(typeof window!=="undefined"?window:globalThis);
