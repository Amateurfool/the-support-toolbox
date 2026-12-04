"use strict";
(function(root){
  // Bounded lexical subset, not a parser or a safety decision.
  const MAX_INPUT=500000, MAX_TOKENS=100000, MAX_DEPTH=256;
  const dialects=Object.freeze(["sqlserver","mysql","postgres","sqlite"]);
  function tokenize(sql,dialect="sqlserver"){
    if(!dialects.includes(dialect))throw Error("Unsupported SQL dialect");
    if(typeof sql!=="string"||sql.length>MAX_INPUT)throw Error("SQL input limit");
    if(sql.includes("\0"))throw Error("NUL in SQL input");
    const ms=dialect==="sqlserver",my=dialect==="mysql",pg=dialect==="postgres",sq=dialect==="sqlite";
    const out=[];let i=0,depth=0;
    function push(type,start,end){
      if(out.length>=MAX_TOKENS)throw Error("SQL token limit");
      out.push({type,text:sql.slice(start,end),start,end,depth});
    }
    while(i<sql.length){
      const start=i,c=sql[i],n=sql[i+1];
      if(/\s/u.test(c)){while(i<sql.length&&/\s/u.test(sql[i]))i++;push("space",start,i);continue}
      if((c==="-"&&n==="-"&&(!my||i+2===sql.length||/[\s\x00-\x1f]/.test(sql[i+2])))||(my&&c==="#")){
        i+=c==="#"?1:2;while(i<sql.length&&!/[\r\n]/.test(sql[i]))i++;push("comment",start,i);continue
      }
      if(c==="/"&&n==="*"){
        const executable=my&&(sql.startsWith("/*!",i)||sql.startsWith("/*M!",i)||sql.startsWith("/*+",i));
        i+=2;let level=1;
        while(i<sql.length&&level){
          if((ms||pg)&&sql.startsWith("/*",i)){if(++level>MAX_DEPTH)throw Error("Comment nesting limit");i+=2}
          else if(sql.startsWith("*/",i)){level--;i+=2}
          else i++;
        }
        if(level)throw Error("Unclosed block comment");
        push(executable?"directive":"comment",start,i);continue;
      }
      if(pg&&c==="$"){
        // A dollar-quote tag may be empty or an ASCII identifier; bound tag length.
        const tag=/^\$(?:[A-Za-z_][A-Za-z0-9_]{0,62})?\$/.exec(sql.slice(i,i+65))?.[0];
        if(tag){const end=sql.indexOf(tag,i+tag.length);if(end<0)throw Error("Unclosed dollar quote");i=end+tag.length;push("string",start,i);continue}
        if(/[0-9]/.test(n||"")){i+=2;while(i<sql.length&&/[0-9]/.test(sql[i]))i++;push("variable",start,i);continue}
      }
      const unicode=(ms||my)&&(c==="N"||c==="n")&&n==="'";
      const escape=pg&&(c==="E"||c==="e")&&n==="'";
      if(c==="'"||c==='"'||((ms||sq)&&c==="[")||((my||sq)&&c==="\x60")||unicode||escape){
        const open=(unicode||escape)?n:c,close=open==="["?"]":open;
        i+=unicode||escape?2:1;let closed=false;
        while(i<sql.length){
          if(sql[i]==="\\"){
            if(escape){if(i+1>=sql.length)throw Error("Incomplete escape");i+=2;continue}
            if((my&&open!=="\x60")||(pg&&open==="'"))throw Error("Ambiguous backslash quoting; explicit dialect mode required");
          }
          if(sql[i]===close){
            if(!(sq&&open==="[")&&sql[i+1]===close){i+=2;continue}
            i++;closed=true;break;
          }
          i++;
        }
        if(!closed)throw Error("Unclosed quoted SQL token");
        push(open==="'"?"string":open==="["||open==="\x60"||(pg&&open==='"')?"identifier":"double-quoted",start,i);continue;
      }
      if(c==="("){push("punctuation",start,++i);if(++depth>MAX_DEPTH)throw Error("SQL nesting limit");continue}
      if(c===")"){if(--depth<0)throw Error("Unbalanced parentheses");push("punctuation",start,++i);continue}
      if((sq||my)&&c==="?"){i++;if(sq)while(i<sql.length&&/[0-9]/.test(sql[i]))i++;push("variable",start,i);continue}
      if(sq&&(c===":"||c==="$")&&/[A-Za-z_]/.test(n||"")){i+=2;while(i<sql.length&&/[A-Za-z0-9_]/.test(sql[i]))i++;push("variable",start,i);continue}
      if(/[\p{L}_@#]/u.test(c)){
        i++;while(i<sql.length&&/[\p{L}\p{N}\p{M}_@$#]/u.test(sql[i]))i++;
        push(c==="@"?"variable":"word",start,i);continue;
      }
      if(/[0-9]/.test(c)){
        i++;while(i<sql.length&&/[0-9]/.test(sql[i]))i++;
        if(sql[i]==="."&&/[0-9]/.test(sql[i+1]||"")){i++;while(i<sql.length&&/[0-9]/.test(sql[i]))i++}
        push("number",start,i);continue;
      }
      push(/[;,.:]/.test(c)?"punctuation":/[=<>!+*/%&|^~-]/.test(c)?"operator":"unknown",start,++i);
    }
    if(depth)throw Error("Unbalanced parentheses");
    return out;
  }
  const api=Object.freeze({tokenize,MAX_INPUT,MAX_TOKENS,MAX_DEPTH,dialects});
  if(typeof module!=="undefined")module.exports=api;else root.toolboxSQLLex=api;
})(typeof window!=="undefined"?window:globalThis);
