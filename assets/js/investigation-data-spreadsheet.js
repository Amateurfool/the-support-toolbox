"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const z=node?require("./investigation-data-zip.js"):root.toolboxInvestigationDataZip;
const xml=node?require("./api-xml.js"):root.toolboxApiXML;
const {fail,limits:L,scalarText,missing}=m;
const S="http://schemas.openxmlformats.org/spreadsheetml/2006/main",R="http://schemas.openxmlformats.org/package/2006/relationships",OR="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const O="urn:oasis:names:tc:opendocument:xmlns:office:1.0",T="urn:oasis:names:tc:opendocument:xmlns:table:1.0",TX="urn:oasis:names:tc:opendocument:xmlns:text:1.0",MF="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0";
function attr(n,name,uri=""){return n.attributes.find(a=>a.local===name&&a.uri===uri)?.value}
function kids(n,name,uri){return n.children.filter(x=>x.local===name&&x.uri===uri)}
function one(n,name,uri,required=true){const x=kids(n,name,uri);if(x.length>1||required&&x.length!==1)fail("WORKBOOK_STRUCTURE");return x[0]}
function tree(files,path){const b=files.get(path);if(!b||b.length>1048576)fail("WORKBOOK_XML_PART_LIMIT_OR_MISSING");let s=m.decode(b,1048576);
 // Accept only the additional standard standalone declaration; underlying parser remains unchanged.
 s=s.replace(/^(<\?xml[ \t\r\n]+version[ \t\r\n]*=[ \t\r\n]*(?:"1\.0"|'1\.0')(?:[ \t\r\n]+encoding[ \t\r\n]*=[ \t\r\n]*(?:"UTF-8"|'UTF-8'|"utf-8"|'utf-8'))?)[ \t\r\n]+standalone[ \t\r\n]*=[ \t\r\n]*(?:"(?:yes|no)"|'(?:yes|no)')[ \t\r\n]*\?>/,"$1?>");
 const r=xml.parseXML(s);
 function walk(n){if(n.uri==="http://www.w3.org/2001/XInclude"||/^(?:scripts?|event-listeners?|object(?:-ole)?|binary-data|activeX|oleObjects|externalReferences|externalLink|controls)$/i.test(n.local)||n.attributes.some(a=>a.uri==="http://www.w3.org/1999/xlink"&&a.local==="href"))fail("WORKBOOK_EXTERNAL_OR_ACTIVE_REFERENCE");n.children.forEach(walk)}walk(r);return r}
function expect(n,local,uri){if(n.local!==local||n.uri!==uri)fail("WORKBOOK_STRUCTURE")}
function cell(kind,value){return Object.freeze({kind,value})}
function num(v){m.decimal(v);return cell("number",v)}
function txt(v){return cell("text",scalarText(v))}
function bool(v){if(!["0","1","true","false"].includes(v))fail("WORKBOOK_BOOLEAN");return cell("boolean",v==="1"||v==="true")}
function label(i){let x=i+1,s="";while(x){x--;s=String.fromCharCode(65+x%26)+s;x=Math.floor(x/26)}return s}
function dataset(rows,width,formulaCount,formulaLocations,sheet){
 if(width>L.columns||rows.length>L.rows||width*rows.length>L.cells)fail("WORKBOOK_CELL_LIMIT");
 const cols=Object.freeze(Array.from({length:width},(_,i)=>Object.freeze({id:"c"+(i+1),label:label(i)})));
 let decodedUnits=0;for(const r of rows)for(const c of r.cells){if(c&&typeof c.value==="string"){decodedUnits+=c.value.length;if(decodedUnits>L.decodedUnits)fail("WORKBOOK_DECODED_LIMIT")}}
 const records=rows.map((r,i)=>Object.freeze({ordinal:i+1,locator:Object.freeze({sheetOrdinal:sheet,worksheetRow:r.number}),cells:Object.freeze(Array.from({length:width},(_,j)=>r.cells[j]||missing))}));
 return Object.freeze({profile:"spreadsheet-stored-values-v1",columns:cols,rows:Object.freeze(records),recordCount:rows.length,columnCount:width,decodedUnits,formulaCount,formulaLocations:Object.freeze(formulaLocations),formulaDetailsTruncated:formulaCount>formulaLocations.length});
}
function integer(s,cap){if(typeof s!=="string"||!/^[1-9][0-9]{0,8}$/.test(s)||+s>cap)fail("WORKBOOK_INDEX_LIMIT");return +s}
function xlsx(files,sheet){
 const allowed=/^(?:\[Content_Types\]\.xml|_rels\/\.rels|docProps\/(?:app|core|custom)\.xml|xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|styles\.xml|theme\/theme[1-9][0-9]*\.xml|worksheets\/sheet[1-9][0-9]*\.xml))$/;
 for(const path of files.keys())if(!allowed.test(path))fail("XLSX_UNSUPPORTED_PART");
 const ct=tree(files,"[Content_Types].xml");expect(ct,"Types","http://schemas.openxmlformats.org/package/2006/content-types");
 for(const x of ct.children){if(!["Default","Override"].includes(x.local)||/macro|vba|activeX|externalLink/i.test(attr(x,"ContentType")||""))fail("XLSX_ACTIVE_CONTENT")}
 for(const path of files.keys())if(/\.xml$/.test(path)&&!["[Content_Types].xml","xl/workbook.xml"].includes(path))tree(files,path);
 const rels=new Map();let rootOffice=0;for(const path of ["_rels/.rels","xl/_rels/workbook.xml.rels"]){const r=tree(files,path);expect(r,"Relationships",R);for(const x of r.children){expect(x,"Relationship",R);const id=attr(x,"Id"),target=attr(x,"Target"),type=attr(x,"Type");if(!id||!target||!type||attr(x,"TargetMode")!==undefined||target.includes("..")||/[:\\?#%]/.test(target))fail("XLSX_EXTERNAL_RELATIONSHIP");let resolved=target.startsWith("/")?target.slice(1):path==="xl/_rels/workbook.xml.rels"?"xl/"+target:target;
 if(!allowed.test(resolved)||!files.has(resolved)||!/(?:\/(?:officeDocument|worksheet|sharedStrings|styles|theme|core-properties|extended-properties|custom-properties))$/.test(type))fail("XLSX_UNSUPPORTED_RELATIONSHIP");if(path==="_rels/.rels"&&type.endsWith("/officeDocument")){if(resolved!=="xl/workbook.xml")fail("XLSX_ROOT_RELATIONSHIP");rootOffice++}if(path.startsWith("xl/")){if(rels.has(id))fail("XLSX_DUPLICATE_RELATIONSHIP");rels.set(id,{target:resolved,type})}}}
 if(rootOffice!==1)fail("XLSX_ROOT_RELATIONSHIP");const wb=tree(files,"xl/workbook.xml");expect(wb,"workbook",S);if(kids(wb,"externalReferences",S).length||kids(wb,"definedNames",S).some(x=>x.children.length))fail("XLSX_UNSUPPORTED_WORKBOOK_FEATURE");
 const sheetNodes=kids(one(wb,"sheets",S),"sheet",S);if(!sheetNodes.length||sheetNodes.length>100)fail("WORKBOOK_SHEET_LIMIT");
 const seen=new Set(),targets=new Set(),sheets=sheetNodes.map((n,i)=>{const name=scalarText(attr(n,"name"),256),rel=rels.get(attr(n,"id",OR));if(!name||seen.has(name)||!rel||!rel.type.endsWith("/worksheet")||targets.has(rel.target))fail("XLSX_SHEET_RELATIONSHIP");seen.add(name);targets.add(rel.target);return {ordinal:i+1,name,target:rel.target,state:attr(n,"state")||"visible"}});
 if(sheet===undefined)return {format:"xlsx",sheets:sheets.map(({ordinal,name,state})=>({ordinal,name,state})),limitations:["Selected workbook package profile; no formula calculation or date serial interpretation."]};
 if(!Number.isInteger(sheet)||sheet<1||sheet>sheets.length)fail("UNKNOWN_SHEET");
 let shared=[];if(files.has("xl/sharedStrings.xml")){const r=tree(files,"xl/sharedStrings.xml");expect(r,"sst",S);shared=kids(r,"si",S).map(x=>{const t=one(x,"t",S);if(x.children.length!==1||t.children.length)fail("XLSX_RICH_STRING_UNSUPPORTED");return scalarText(t.text)});if(shared.length>50000)fail("XLSX_STRING_LIMIT")}
 const ws=tree(files,sheets[sheet-1].target);expect(ws,"worksheet",S);
 if(ws.children.some(x=>["mergeCells","drawing","legacyDrawing","oleObjects","controls","hyperlinks","extLst"].includes(x.local)))fail("XLSX_UNSUPPORTED_SHEET_FEATURE");
 const rows=[],fLoc=[];let fCount=0,width=0,lastRow=0,units=0;
 for(const r of kids(one(ws,"sheetData",S),"row",S)){const number=integer(attr(r,"r"),L.rows);if(number<=lastRow)fail("XLSX_ROW_ORDER");lastRow=number;const cells=[];let last=0;
 if(r.children.some(x=>x.local!=="c"||x.uri!==S))fail("XLSX_UNSUPPORTED_ROW_FEATURE");
 for(const c of kids(r,"c",S)){const ref=/^([A-Z]{1,3})([1-9][0-9]*)$/.exec(attr(c,"r")||"");if(!ref||+ref[2]!==number)fail("XLSX_CELL_REFERENCE");let ix=0;for(const a of ref[1])ix=ix*26+a.charCodeAt(0)-64;if(ix<=last||ix>L.columns)fail("XLSX_CELL_ORDER_OR_LIMIT");last=ix;width=Math.max(width,ix);
 const type=attr(c,"t")||"n",v=one(c,"v",S,false),f=one(c,"f",S,false);if(f){fCount++;if(fLoc.length<2000)fLoc.push({row:number,column:ix});}
 if(type==="inlineStr"){const is=one(c,"is",S),t=one(is,"t",S);if(is.children.length!==1||t.children.length||f)fail("XLSX_RICH_STRING_UNSUPPORTED");cells[ix-1]=txt(t.text)}
 else if(!v)cells[ix-1]=missing;
 else if(v.children.length)fail("XLSX_CELL_VALUE");
 else if(type==="s"){if(!/^(?:0|[1-9][0-9]{0,8})$/.test(v.text)||+v.text>=shared.length)fail("XLSX_SHARED_STRING_INDEX");cells[ix-1]=txt(shared[+v.text])}
 else if(type==="n")cells[ix-1]=num(v.text);
 else if(type==="b")cells[ix-1]=bool(v.text);
 else if(type==="str"||type==="d")cells[ix-1]=txt(v.text);
 else fail("XLSX_CELL_TYPE_UNSUPPORTED");
 const value=cells[ix-1]?.value;if(typeof value==="string"){units+=value.length;if(units>L.decodedUnits)fail("WORKBOOK_DECODED_LIMIT")}
 }
 rows.push({number,cells});if(rows.length*width>L.cells)fail("WORKBOOK_CELL_LIMIT");
 }
 return {format:"xlsx",sheet,sheetName:sheets[sheet-1].name,dataset:dataset(rows,width,fCount,fLoc,sheet),limitations:["Only explicitly present worksheet rows are listed; row locators retain worksheet row numbers. Numeric date serials remain numbers. Cached formula values may be stale or absent; formulas not calculated."]};
}
function ods(files,sheet){
 const allowed=/^(?:mimetype|META-INF\/manifest\.xml|content\.xml|styles\.xml|meta\.xml|settings\.xml|Thumbnails\/thumbnail\.png)$/;
 for(const name of files.keys())if(!allowed.test(name))fail("ODS_UNSUPPORTED_PART");
 const mime=files.get("mimetype");if(!mime||new TextDecoder().decode(mime)!=="application/vnd.oasis.opendocument.spreadsheet")fail("ODS_MIMETYPE");
 const manifest=tree(files,"META-INF/manifest.xml");expect(manifest,"manifest",MF);for(const x of manifest.children){expect(x,"file-entry",MF);if(x.children.length)fail("ODS_ENCRYPTED_OR_UNSUPPORTED_MANIFEST");const path=attr(x,"full-path",MF);if(path!=="/"&&!allowed.test(path||""))fail("ODS_UNSUPPORTED_MANIFEST_PATH")}
 for(const path of ["styles.xml","meta.xml","settings.xml"])if(files.has(path))tree(files,path);
 const doc=tree(files,"content.xml");expect(doc,"document-content",O);if(doc.children.some(x=>x.local==="scripts"))fail("ODS_ACTIVE_CONTENT");const book=one(one(doc,"body",O),"spreadsheet",O);const tables=kids(book,"table",T);if(!tables.length||tables.length>100)fail("WORKBOOK_SHEET_LIMIT");
 const names=new Set(),sheets=tables.map((x,i)=>{const name=scalarText(attr(x,"name",T),256);if(!name||names.has(name))fail("ODS_DUPLICATE_SHEET");names.add(name);return {ordinal:i+1,name,state:"not-assessed"}});
 if(sheet===undefined)return {format:"ods",sheets,limitations:["Selected ODS profile; no formula calculation or style/date serial interpretation."]};
 if(!Number.isInteger(sheet)||sheet<1||sheet>tables.length)fail("UNKNOWN_SHEET");
 const table=tables[sheet-1],rows=[],fLoc=[];let width=0,fCount=0,units=0;
 for(const r of table.children){if(r.uri!==T||!["table-column","table-row"].includes(r.local))fail("ODS_UNSUPPORTED_TABLE_STRUCTURE");if(r.local==="table-column")continue;const repeat=attr(r,"number-rows-repeated",T)===undefined?1:integer(attr(r,"number-rows-repeated",T),L.rows);if(rows.length+repeat>L.rows)fail("WORKBOOK_ROW_LIMIT");
 const cells=[],formulas=[];for(const c of r.children){expect(c,"table-cell",T);if(attr(c,"number-columns-spanned",T)!==undefined||attr(c,"number-rows-spanned",T)!==undefined)fail("ODS_MERGE_UNSUPPORTED");
 const n=attr(c,"number-columns-repeated",T)===undefined?1:integer(attr(c,"number-columns-repeated",T),L.columns);if(cells.length+n>L.columns)fail("WORKBOOK_COLUMN_LIMIT");
 const kind=attr(c,"value-type",O),formula=attr(c,"formula",T)!==undefined;let value;
 if(kind==="float"||kind==="currency"||kind==="percentage")value=num(attr(c,"value",O));
 else if(kind==="boolean")value=bool(attr(c,"boolean-value",O));
 else if(kind==="date")value=txt(attr(c,"date-value",O));
 else if(kind==="time")value=txt(attr(c,"time-value",O));
 else if(kind==="string"){const explicit=attr(c,"string-value",O),paras=kids(c,"p",TX);if(c.children.length!==paras.length||paras.some(p=>p.children.length))fail("ODS_RICH_TEXT_UNSUPPORTED");value=txt(explicit===undefined?paras.map(p=>p.text).join("\n"):explicit)}
 else if(kind===undefined&&!c.children.length)value=missing;
 else fail("ODS_CELL_TYPE_UNSUPPORTED");
 for(let j=0;j<n;j++){if(formula)formulas.push(cells.length+1);cells.push(value)}
 }
 units+=repeat*cells.reduce((n,c)=>n+(typeof c.value==="string"?c.value.length:0),0);if(units>L.decodedUnits)fail("WORKBOOK_DECODED_LIMIT");
 width=Math.max(width,cells.length);if((rows.length+repeat)*width>L.cells)fail("WORKBOOK_CELL_LIMIT");
 for(let j=0;j<repeat;j++){const number=rows.length+1;rows.push({number,cells});fCount+=formulas.length;for(const col of formulas)if(fLoc.length<2000)fLoc.push({row:number,column:col})}
 }
 return {format:"ods",sheet,sheetName:sheets[sheet-1].name,dataset:dataset(rows,width,fCount,fLoc,sheet),limitations:["Repeated rows/cells expanded within bounds; selected stored values only, formulas not calculated."]};
}
async function inspect(input,format,sheet){if(!["xlsx","ods"].includes(format))fail("UNSUPPORTED_SPREADSHEET");const files=await z.open(input);return format==="xlsx"?xlsx(files,sheet):ods(files,sheet)}
const api=Object.freeze({inspect});
if(node)module.exports=api;else root.toolboxInvestigationDataSpreadsheet=api;
})(typeof self!=="undefined"?self:globalThis);
