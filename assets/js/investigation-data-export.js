"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
function exportData(t,profile){
 if(!["csv-safe","csv-faithful","json-records"].includes(profile))m.fail("UNSUPPORTED_EXPORT");
 const enc=new TextEncoder(),parts=[],limit=5*1048576;let bytes=0,changed=0,collapsed=0;
 function put(s){bytes+=enc.encode(s).length;if(bytes>limit)m.fail("EXPORT_LIMIT");parts.push(s)}
 const quote=v=>'"'+v.replace(/"/g,'""')+'"';
 function csv(v,isText){if(profile==="csv-safe"&&isText&&/^(?:[\s\u0000-\u001f\u007f-\u009f\u200b-\u200d\u2060\ufeff]*[=+\-@]|[\t\r\n])/.test(v)){v="'"+v;changed++}return quote(v)}
 if(profile.startsWith("csv")){
  put(t.columns.map(c=>csv(c.label,true)).join(",")+"\r\n");
  for(const r of t.rows){const fields=r.cells.map(c=>{if(c.kind==="nested")m.fail("NESTED_EXPORT_UNSUPPORTED");if(c.kind==="missing"||c.kind==="null"){collapsed++;return quote("")}return csv(String(c.value),c.kind==="text")});put(fields.join(",")+"\r\n")}
 }else{
  put("[");for(let i=0;i<t.rows.length;i++){if(i)put(",");put("{");let first=true;for(let j=0;j<t.columns.length;j++){const c=t.rows[i].cells[j];if(c.kind==="missing")continue;if(c.kind==="nested")m.fail("NESTED_EXPORT_UNSUPPORTED");if(!first)put(",");first=false;put(JSON.stringify(t.columns[j].label)+":"+(c.kind==="number"?c.value:JSON.stringify(c.value)))}put("}")}put("]");
 }
 return {text:parts.join(""),bytes,profile,formulaLikeValuesPrefixed:changed,collapsedNullOrMissing:collapsed,limitations:profile==="json-records"?["Typed scalar values and numeric lexemes retained; missing fields omitted. Not a byte-for-byte source roundtrip."]:["CSV cannot preserve all source types; missing and null become empty text.","Spreadsheet-safe prefixing changes selected text and cannot guarantee safety in every spreadsheet.","Faithful CSV may contain formula-like text; review before opening in a spreadsheet."]};
}
const api=Object.freeze({exportData});
if(node)module.exports=api;else root.toolboxInvestigationDataExport=api;
})(typeof self!=="undefined"?self:globalThis);
