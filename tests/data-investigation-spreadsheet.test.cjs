"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),{deflateRawSync}=require("node:zlib");
const z=require("../assets/js/investigation-data-zip.js"),s=require("../assets/js/investigation-data-spreadsheet.js");
function zip(parts,{deflate=false}={}){
 const local=[],central=[];let offset=0;
 for(const [name,value] of parts){const n=Buffer.from(name),raw=Buffer.from(value),c=deflate?deflateRawSync(raw):raw,crc=z.crc32(raw),l=Buffer.alloc(30),d=Buffer.alloc(46);
 l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt16LE(deflate?8:0,8);l.writeUInt32LE(crc,14);l.writeUInt32LE(c.length,18);l.writeUInt32LE(raw.length,22);l.writeUInt16LE(n.length,26);
 d.writeUInt32LE(0x02014b50);d.writeUInt16LE(20,4);d.writeUInt16LE(20,6);d.writeUInt16LE(deflate?8:0,10);d.writeUInt32LE(crc,16);d.writeUInt32LE(c.length,20);d.writeUInt32LE(raw.length,24);d.writeUInt16LE(n.length,28);d.writeUInt32LE(offset,42);
 local.push(l,n,c);central.push(d,n);offset+=l.length+n.length+c.length;
 }
 const dir=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(parts.length,8);end.writeUInt16LE(parts.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,dir,end])
}
const S="http://schemas.openxmlformats.org/spreadsheetml/2006/main",R="http://schemas.openxmlformats.org/package/2006/relationships",OR="http://schemas.openxmlformats.org/officeDocument/2006/relationships",CT="http://schemas.openxmlformats.org/package/2006/content-types";
const parts=[
 ["[Content_Types].xml",'<Types xmlns="'+CT+'"><Default Extension="xml" ContentType="application/xml"/></Types>'],
 ["_rels/.rels",'<Relationships xmlns="'+R+'"><Relationship Id="rId1" Type="'+OR+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
 ["xl/workbook.xml",'<workbook xmlns="'+S+'" xmlns:r="'+OR+'"><sheets><sheet name="Fictional" sheetId="1" r:id="rId1"/></sheets></workbook>'],
 ["xl/_rels/workbook.xml.rels",'<Relationships xmlns="'+R+'"><Relationship Id="rId1" Type="'+OR+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
 ["xl/worksheets/sheet1.xml",'<worksheet xmlns="'+S+'"><sheetData><row r="2"><c r="A2" t="inlineStr"><is><t>001</t></is></c><c r="C2"><f>1+1</f><v>2</v></c></row></sheetData></worksheet>']
];
const O="urn:oasis:names:tc:opendocument:xmlns:office:1.0",T="urn:oasis:names:tc:opendocument:xmlns:table:1.0",TX="urn:oasis:names:tc:opendocument:xmlns:text:1.0",MF="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0";
const oparts=[["mimetype","application/vnd.oasis.opendocument.spreadsheet"],["META-INF/manifest.xml",'<manifest:manifest xmlns:manifest="'+MF+'"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.spreadsheet"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>'],["content.xml",'<office:document-content xmlns:office="'+O+'" xmlns:table="'+T+'" xmlns:text="'+TX+'"><office:body><office:spreadsheet><table:table table:name="Fictional"><table:table-row table:number-rows-repeated="2"><table:table-cell office:value-type="string"><text:p>001</text:p></table:table-cell><table:table-cell office:value-type="float" office:value="2" table:formula="of:=1+1"/></table:table-row></table:table></office:spreadsheet></office:body></office:document-content>']];
test("native ZIP stored and raw DEFLATE with CRC",async()=>{for(const deflate of [false,true]){const r=await z.open(zip([["file.xml","<a>text</a>"]],{deflate}));assert.equal(new TextDecoder().decode(r.get("file.xml")),"<a>text</a>")}assert.equal(z.crc32(Buffer.from("123456789")),0xcbf43926)});
test("ZIP rejects traversal, case duplicates, excess ratio and corruption",async()=>{for(const parts of [[["../bad","x"]],[["a","x"],["A","y"]]])await assert.rejects(z.open(zip(parts)));await assert.rejects(z.open(zip([["a","x".repeat(100000)]],{deflate:true})));const b=zip([["a","abc"]]);b[31]^=1;await assert.rejects(z.open(b))});
test("XLSX selected sheet metadata and cached values, sparse row locator",async()=>{const b=zip(parts,{deflate:true});const meta=await s.inspect(b,"xlsx");assert.equal(meta.sheets[0].name,"Fictional");const r=await s.inspect(b,"xlsx",1);assert.equal(r.dataset.rows[0].locator.worksheetRow,2);assert.equal(r.dataset.rows[0].cells[0].value,"001");assert.equal(r.dataset.rows[0].cells[1].kind,"missing");assert.equal(r.dataset.rows[0].cells[2].value,"2");assert.equal(r.dataset.formulaCount,1)});
test("XLSX rejects unsupported part and external relationship",async()=>{await assert.rejects(s.inspect(zip([...parts,["xl/vbaProject.bin","x"]]),"xlsx"));const a=parts.map(([n,v])=>[n,n==="xl/_rels/workbook.xml.rels"?v.replace('Target="worksheets/sheet1.xml"','Target="https://example.invalid/" TargetMode="External"'):v]);await assert.rejects(s.inspect(zip(a),"xlsx"))});
test("ODS selected repeated rows and cached formula values",async()=>{const r=await s.inspect(zip(oparts),"ods",1);assert.equal(r.dataset.recordCount,2);assert.equal(r.dataset.rows[1].cells[0].value,"001");assert.equal(r.dataset.rows[1].cells[1].value,"2");assert.equal(r.dataset.formulaCount,2)});
test("ODS excessive repeat and active parts rejected",async()=>{const a=oparts.map(([n,v])=>[n,n==="content.xml"?v.replace('number-rows-repeated="2"','number-rows-repeated="50001"'):v]);await assert.rejects(s.inspect(zip(a),"ods",1));await assert.rejects(s.inspect(zip([...oparts,["Scripts/a","x"]]),"ods"))});
