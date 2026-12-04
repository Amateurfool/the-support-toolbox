"use strict";
(function(root){
  const lex=typeof module!=="undefined"?require("./sql-lex.js"):root.toolboxSQLLex;
  const commands=new Set("SELECT INSERT UPDATE DELETE MERGE REPLACE CREATE ALTER DROP TRUNCATE EXEC EXECUTE GRANT REVOKE DENY BEGIN COMMIT ROLLBACK SAVE SAVEPOINT SET USE DECLARE CALL COPY VACUUM ATTACH DETACH PRAGMA REINDEX ANALYZE LOAD BULK".split(" "));
  const structural=new Set(["BEGIN","END","CASE","WITH","IF","ELSE","WHILE","DECLARE","CREATE","ALTER","TRIGGER","PROCEDURE","FUNCTION","DELIMITER"]);
  const high=new Set(["DROP","TRUNCATE","ALTER","GRANT","REVOKE","DENY","EXEC","EXECUTE","CALL","ATTACH","DETACH","LOAD","BULK","COPY"]);
  const modify=new Set(["INSERT","UPDATE","DELETE","MERGE","REPLACE"]);
  const MAX_SEGMENTS=2000;
  function analyze(sql,dialect="sqlserver"){
    const tokens=lex.tokenize(sql,dialect);
    const meaningful=tokens.filter(t=>t.type!=="space"&&t.type!=="comment");
    // Scan physical lines once. GO is a client batch separator only on a standalone
    // line and only if its token is outside quotes/comments and parentheses.
    const go=new Map();
    if(dialect==="sqlserver"){
      let pos=0;
      for(const line of sql.split(/\r\n|\r|\n/)){
        const m=/^([ \t]*)GO(?:[ \t]+([0-9]+))?[ \t]*(?:--.*)?$/i.exec(line);
        if(m)go.set(pos+m[1].length,{end:pos+line.length,repeat:m[2]??"1"});
        pos+=line.length+(sql.slice(pos+line.length,pos+line.length+2)==="\r\n"?2:1);
      }
    }
    const segments=[],batches=[],warnings=new Set();let current=[],batch=1;
    const word=t=>t.type==="word"?t.text.toUpperCase():"";
    function flush(){
      if(!current.length)return;
      if(segments.length>=MAX_SEGMENTS)throw Error("SQL segment limit");
      const top=current.filter(t=>t.depth===0),allWords=current.map(word).filter(Boolean);
      const topWords=top.map(word).filter(Boolean),first=word(current[0]);
      const candidates=[...new Set(allWords.filter(w=>commands.has(w)))];
      const findings=[];
      if(allWords.some(w=>high.has(w)))findings.push("High-impact keyword present; inspect full statement and target.");
      if(allWords.some(w=>modify.has(w)))findings.push("Data modification keyword present; verify affected rows.");
      if(topWords.includes("UPDATE")||topWords.includes("DELETE")){
        if(!topWords.includes("WHERE"))findings.push("UPDATE/DELETE keyword without a top-level WHERE in this lexical segment.");
        else findings.push("Top-level WHERE detected; this does not establish a restricted target or safe statement.");
      }
      if(topWords.includes("SELECT")&&topWords.includes("INTO"))findings.push("SELECT and INTO present; possible write or variable assignment.");
      if(topWords.includes("CROSS"))findings.push("CROSS keyword present; review join cardinality.");
      if(current.some(t=>t.type==="unknown"||t.type==="directive"))findings.push("Unsupported token or executable directive; interpretation incomplete.");
      if(allWords.some(w=>structural.has(w)))findings.push("Compound or context-dependent syntax; segment boundaries may not be statement boundaries.");
      if(candidates.length>1)findings.push("Multiple command keywords detected; inspect compound, nested or undelimited statements.");
      const params=[...new Set(current.filter(t=>t.type==="variable").map(t=>t.text))];
      segments.push({batch,start:current[0].start,end:current.at(-1).end,leadingKeyword:commands.has(first)?first:null,commandKeywords:candidates,parameters:params,findings});
      current=[];
    }
    for(let i=0;i<meaningful.length;i++){
      const t=meaningful[i],g=go.get(t.start);
      if(g&&t.depth===0&&word(t)==="GO"){
        flush();
        if(batches.length>=MAX_SEGMENTS)throw Error("SQL batch limit");
        batches.push({batch,separatorOffset:t.start,repeat:g.repeat});
        if(g.repeat!=="1")warnings.add("GO repeat count detected; never expand or execute repeats.");
        batch++;
        while(i+1<meaningful.length&&meaningful[i+1].start<g.end)i++;
        continue;
      }
      if(t.type==="punctuation"&&t.text===";"&&t.depth===0){flush();continue}
      current.push(t);
    }
    flush();
    if(dialect==="mysql")warnings.add("MySQL client delimiters and SQL mode are not interpreted.");
    warnings.add("Lexical segments are not parsed statements. Command words may be identifiers, and undetected commands or effects are possible.");
    return {dialect,segments,batches,warnings:[...warnings],notice:"Heuristic lexical inspection only; never a safety, validity or authorisation guarantee."};
  }
  const api=Object.freeze({analyze});
  if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLAnalysis=api;
})(typeof window!=="undefined"?window:globalThis);
