"use strict";
(function(root){
  const lex=typeof module!=="undefined"?require("./sql-lex.js"):root.toolboxSQLLex;
  const analysis=typeof module!=="undefined"?require("./sql-analysis.js"):root.toolboxSQLAnalysis;
  const keyword=t=>t?.type==="word"?t.text.toUpperCase():"";
  const significant=t=>t.type!=="space"&&t.type!=="comment";
  const notice="Heuristic lexical review only; no guarantee of safety, semantics, equivalence, validity or authorisation.";
  function format(sql,dialect="sqlserver"){
    const ts=lex.tokenize(sql,dialect);
    if(ts.some(t=>t.type==="unknown"||t.type==="directive"))throw Error("Unsupported token or directive; formatting refused");
    // Whitespace-only edits, preserving line breaks (including GO and line comments).
    // No case changes: bare words may be identifiers, not keywords.
    const breaks=new Set(["FROM","WHERE","HAVING","JOIN","UNION","INTERSECT","EXCEPT"]);
    const pairs=new Set(["GROUP BY","ORDER BY","LEFT JOIN","RIGHT JOIN","INNER JOIN","FULL JOIN","CROSS JOIN","LEFT OUTER","RIGHT OUTER","FULL OUTER"]);
    const compound=new Set(["LEFT","RIGHT","INNER","FULL","CROSS","OUTER","NATURAL"]);
    let out="";
    for(let i=0;i<ts.length;i++){
      const t=ts[i];
      if(t.type==="space"&&/^[ \t]+$/.test(t.text)&&i>0&&i+1<ts.length){
        const prev=ts[i-1],next=ts[i+1],k=keyword(next),pk=keyword(prev);
        // Do not touch whitespace adjacent to comments or between ambiguous
        // adjacent literal tokens. Preserve all existing line boundaries.
        if(prev.type!=="comment"&&next.type!=="comment"&&next.depth===0){
          const after=ts[i+2]?.type==="space"&&/^[ \t]+$/.test(ts[i+2].text)?keyword(ts[i+3]):"";
          if((breaks.has(k)&&!(k==="JOIN"&&compound.has(pk)))||pairs.has(k+" "+after)){
            out+="\n";continue;
          }
        }
      }
      out+=t.text;
    }
    // T-SQL GO is line sensitive: never introduce or remove batch separators.
    const before=analysis.analyze(sql,dialect),after=analysis.analyze(out,dialect);
    if(before.batches.length!==after.batches.length||before.segments.length!==after.segments.length)throw Error("Formatting would change lexical boundaries");
    const original=ts.filter(significant).map(t=>[t.type,t.text]);
    const result=lex.tokenize(out,dialect).filter(significant).map(t=>[t.type,t.text]);
    if(JSON.stringify(original)!==JSON.stringify(result))throw Error("Formatting would change SQL tokens");
    return {sql:out,notice:"Whitespace-only lexical formatting; original token spelling and comments retained. Not a SQL parser."};
  }
  function explain(sql,dialect="sqlserver"){
    const a=analysis.analyze(sql,dialect);
    const descriptions={
      SELECT:"SELECT keyword begins this segment; retrieval, assignment or writing may be involved.",
      UPDATE:"UPDATE keyword begins this segment; existing rows may be modified.",
      DELETE:"DELETE keyword begins this segment; rows may be removed.",
      INSERT:"INSERT keyword begins this segment; rows may be added.",
      CREATE:"CREATE keyword begins this segment; a database object may be created.",
      ALTER:"ALTER keyword begins this segment; an existing object or setting may change.",
      DROP:"DROP keyword begins this segment; an object may be removed.",
      EXEC:"EXEC keyword begins this segment; another statement or procedure may execute.",
      EXECUTE:"EXECUTE keyword begins this segment; another statement or procedure may execute.",
      MERGE:"MERGE keyword begins this segment; rows may be inserted, updated or removed."
    };
    return {...a,segments:a.segments.map(s=>({...s,description:descriptions[s.leadingKeyword]??"Leading operation not reliably classified; inspect original SQL."})),notice};
  }
  function compare(first,second,dialect="sqlserver",mode="exact"){
    if(!["exact","horizontal-space"].includes(mode))throw Error("Unsupported comparison mode");
    const a=lex.tokenize(first,dialect),b=lex.tokenize(second,dialect);
    // Horizontal whitespace normalisation only: retain newline-bearing tokens,
    // comments, case, literal content and all nonspace tokens.
    const norm=ts=>ts.map(t=>[t.type,mode==="horizontal-space"&&t.type==="space"&&/^[ \t]+$/.test(t.text)?" ":t.text]);
    const x=norm(a),y=norm(b),diffs=[];
    let count=0;
    for(let i=0;i<Math.max(x.length,y.length);i++){
      if(x[i]?.[0]===y[i]?.[0]&&x[i]?.[1]===y[i]?.[1])continue;
      count++;
      if(diffs.length<100)diffs.push({position:i+1,first:x[i]?.[1]??null,second:y[i]?.[1]??null});
    }
    return {mode,identical:count===0,differenceCount:count,differences:diffs,truncated:count>diffs.length,notice:"Position-based lexical comparison, not semantic equivalence; insertions can shift subsequent token positions."};
  }
  function preview(sql,dialect="sqlserver"){
    // Deliberately tiny subset: a single DELETE FROM table WHERE
    // column = parameter/literal [AND column = parameter/literal ...].
    // UPDATE, aliases, joins, expressions, comments, batches and subqueries are refused.
    if(dialect!=="sqlserver")throw Error("Preview currently supports a restricted T-SQL DELETE subset");
    const ts=lex.tokenize(sql,dialect);
    if(ts.some(t=>["comment","directive","unknown","double-quoted"].includes(t.type)))throw Error("Preview refuses comments or unsupported tokens");
    const t=ts.filter(significant);
    if(t.at(-1)?.text===";")t.pop();
    let i=0;
    const fail=()=>{throw Error("Unsupported modification shape; no preview generated")};
    const need=k=>{if(keyword(t[i])!==k)fail();i++};
    function id(){
      const parts=[];
      while(true){
        const x=t[i++];
        if(!x||!((x.type==="word"&&/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(x.text))||(x.type==="identifier"&&/^\[[A-Za-z_][A-Za-z0-9_]{0,62}\]$/.test(x.text))))fail();
        const bare=x.text.replace(/^\[|\]$/g,"");
        parts.push("["+bare+"]");
        if(t[i]?.text!==".")break;
        i++;if(parts.length>=3)fail();
      }
      return parts.join(".");
    }
    need("DELETE");need("FROM");const table=id();need("WHERE");
    const conditions=[];
    do{
      if(conditions.length>=20)fail();
      const col=id();
      if(t[i]?.text!=="=")fail();i++;
      const v=t[i++];
      if(!v||!((v.type==="variable"&&/^@[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(v.text))||v.type==="string"||(v.type==="number"&&/^\d+(?:\.\d+)?$/.test(v.text))))fail();
      conditions.push(col+" = "+v.text);
      if(i===t.length)break;
      need("AND");if(i===t.length)fail();
    }while(i<t.length);
    return {sql:"SELECT *\nFROM "+table+"\nWHERE "+conditions.join(" AND ")+";",notice:"Review-only preview for restricted DELETE syntax. Verify target database, parameter values, permissions, locks, triggers and concurrent changes. A preview does not establish the rows a later DELETE will affect."};
  }
  const api=Object.freeze({format,explain,compare,preview});
  if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLReview=api;
})(typeof window!=="undefined"?window:globalThis);
