"use strict";
(function(root){
  // Lexical analysis only. Not a parser, validator, executor or safety decision.
  const MAX_INPUT=500000, MAX_TOKENS=100000, MAX_DEPTH=256;
  function tokenize(sql,dialect="sqlserver"){
    if(dialect!=="sqlserver")throw Error("Dialect not yet supported by advanced lexer");
    if(typeof sql!=="string"||sql.length>MAX_INPUT)throw Error("SQL input limit");
    if(sql.includes("\0"))throw Error("NUL in SQL input");
    const out=[];let i=0,depth=0;
    function push(type,start,end){
      if(out.length>=MAX_TOKENS)throw Error("SQL token limit");
      out.push({type,text:sql.slice(start,end),start,end,depth});
    }
    while(i<sql.length){
      const start=i,c=sql[i],n=sql[i+1];
      if(/\s/u.test(c)){while(i<sql.length&&/\s/u.test(sql[i]))i++;push("space",start,i);continue}
      if(c==="-"&&n==="-"){i+=2;while(i<sql.length&&!/[\r\n]/.test(sql[i]))i++;push("comment",start,i);continue}
      if(c==="/"&&n==="*"){
        i+=2;let level=1;
        while(i<sql.length&&level){
          if(sql.startsWith("/*",i)){if(++level>MAX_DEPTH)throw Error("Comment nesting limit");i+=2}
          else if(sql.startsWith("*/",i)){level--;i+=2}
          else i++;
        }
        if(level)throw Error("Unclosed block comment");
        push("comment",start,i);continue;
      }
      if(c==="'"||c==='"'||c==="["||((c==="N"||c==="n")&&n==="'")){
        const unicode=(c==="N"||c==="n");const open=unicode?n:c,close=open==="["?"]":open;
        i+=unicode?2:1;let closed=false;
        while(i<sql.length){
          if(sql[i]===close){
            if(sql[i+1]===close){i+=2;continue}
            i++;closed=true;break;
          }
          i++;
        }
        if(!closed)throw Error("Unclosed quoted SQL token");
        push(open==="'"?"string":open==="["?"identifier":"double-quoted",start,i);continue;
      }
      if(c==="("){push("punctuation",start,++i);if(++depth>MAX_DEPTH)throw Error("SQL nesting limit");continue}
      if(c===")"){if(--depth<0)throw Error("Unbalanced parentheses");push("punctuation",start,++i);continue}
      if(/[\p{L}_@#]/u.test(c)){
        i++;while(i<sql.length&&/[\p{L}\p{N}\p{M}_@$#]/u.test(sql[i]))i++;
        push(c==="@"?"variable":"word",start,i);continue;
      }
      if(/[0-9]/.test(c)){
        i++;while(i<sql.length&&/[0-9]/.test(sql[i]))i++;
        if(sql[i]==="."&&/[0-9]/.test(sql[i+1]||"")){i++;while(i<sql.length&&/[0-9]/.test(sql[i]))i++}
        push("number",start,i);continue;
      }
      // Preserve punctuation and unknown characters rather than normalising them.
      push(/[;,.:]/.test(c)?"punctuation":/[=<>!+*/%&|^~-]/.test(c)?"operator":"unknown",start,++i);
    }
    if(depth)throw Error("Unbalanced parentheses");
    return out;
  }
  const api=Object.freeze({tokenize,MAX_INPUT,MAX_TOKENS,MAX_DEPTH});
  if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLLex=api;
})(typeof window!=="undefined"?window:globalThis);
