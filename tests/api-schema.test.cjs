"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),s=require("../assets/js/api-schema.js"),x=require("../assets/js/api-xml.js"),r=require("../assets/js/api-request.js");
const j=s.validateJSON;
test("restricted JSON Schema applies supported constraints and preserves exact decimals",()=>{
 const schema='{"type":"object","required":["id","name"],"properties":{"id":{"type":"integer","minimum":9007199254740993},"name":{"type":"string","minLength":1,"maxLength":1},"tags":{"type":"array","items":{"type":"string"},"maxItems":2}},"additionalProperties":false}';
 assert.equal(j(schema,'{"id":9007199254740993,"name":"😀","tags":["a"]}').status,"pass");
 const bad=j(schema,'{"id":9007199254740992,"name":"ab","extra":true}');
 assert.equal(bad.status,"fail");assert.deepEqual(bad.issues.map(i=>i.keyword).sort(),["additionalProperties","maxLength","minimum"].sort());
 assert.equal(j('{"type":"integer"}',"1.0e2").status,"pass");
 assert.equal(j('{"type":"integer"}',"0.1").status,"fail");
 assert.equal(j('{"minimum":10}','"not numeric"').status,"pass");
 assert.equal(j('{"type":["null","boolean"]}',"null").status,"pass");
 assert.equal(j('{"enum":[{"a":1,"b":[2]}]}','{"b":[2.0],"a":1e0}').status,"pass");
 assert.equal(j('{"const":[1,2]}','[2,1]').status,"fail");
 assert.equal(j("false","null").status,"fail");assert.equal(j("true","null").status,"pass");
});
test("JSON Schema never passes unsupported assertions in unused branches",()=>{
 for(const schema of ['{"properties":{"unused":{"pattern":"x"}}}','{"items":{"$ref":"https://example.test/schema"}}','{"format":"email"}','{"additionalProperties":{"type":"string"}}','{"minimum":0.1}','{"$schema":"https://example.test/other"}','{"properties":{"x":{"if":true}}}'])assert.equal(j(schema,"null").status,"unsupported",schema);
 for(const schema of ['{"required":["x","x"]}','{"type":[]}','{"type":"unknown"}','{"minLength":-1}','{"enum":[1,1.0]}','{"type":true}','{"type":"string","type":"number"}'])assert.equal(j(schema,"null").status,"invalid-schema",schema);
 assert.equal(j("true",'{"x":1,"x":2}').status,"invalid-instance");
 assert.equal(j("true","1e999").status,"unsupported");
});
const schema='<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"><xs:element name="Order"><xs:complexType><xs:sequence><xs:element name="Id" type="xs:integer"/><xs:element name="Ready" type="xs:boolean"/><xs:element name="Label" type="xs:string" minOccurs="0" maxOccurs="2"/></xs:sequence></xs:complexType></xs:element></xs:schema>';
const good='<Order><Id>+9007199254740993</Id><Ready> true </Ready><Label>A &amp; B</Label><Label>😀</Label></Order>';
test("XSD subset supports sequence, finite occurrence and exact leaf lexical checks",()=>{
 assert.equal(x.checkXSD(schema,good).status,"pass");
 for(const doc of ['<Order><Ready>true</Ready><Id>1</Id></Order>','<Order><Id>1.2</Id><Ready>true</Ready></Order>','<Order><Id>1</Id><Ready>yes</Ready></Order>','<Order><Id>1</Id><Ready>\u00a0true\u00a0</Ready></Order>','<Order><Id>1</Id><Ready>1</Ready><Label>a</Label><Label>b</Label><Label>c</Label></Order>','<Order>mixed<Id>1</Id><Ready>true</Ready></Order>'])assert.equal(x.checkXSD(schema,doc).status,"fail",doc);
});
test("XSD checker withholds unsupported schema, unsafe XML and unsupported instance features",()=>{
 for(const bad of [schema.replace('maxOccurs="2"','maxOccurs="unbounded"'),schema.replace('type="xs:string"','type="xs:date"'),schema.replace('<xs:sequence>','<xs:choice>').replace('</xs:sequence>','</xs:choice>'),schema.replace('<xs:schema ','<xs:schema targetNamespace="urn:foo" '),schema.replace('http://www.w3.org/2001/XMLSchema','urn:wrong')])assert.equal(x.checkXSD(bad,good).status,"unsupported",bad);
 for(const doc of ['<!DOCTYPE Order SYSTEM "https://example.test/xxe">'+good,good.replace("A &amp; B","&external;"),good.replace("<Order>","<Order attr=\"x\">"),good.replace("<Order>","<Order xmlns=\"urn:unexpected\">"),good.replace("A &amp; B","<![CDATA[x]]>")])assert.equal(x.checkXSD(schema,doc).status,"unsupported",doc);
 assert.equal(x.checkXSD(schema,good+"<x/>").status,"invalid-instance");
 assert.equal(x.checkXSD(schema,good.replace("</Id>","</Different>")).status,"invalid-instance");
});
test("local XML tokenizer handles entity and namespace validation without DOM",()=>{
 const n=x.parseXML('<?xml version="1.0" encoding="UTF-8"?><root a="x&#xA;y"><!-- comment --><leaf>&lt;&#128512;</leaf></root>');
 assert.equal(n.attributes[0].value,"x\ny");assert.equal(n.children[0].text,"<😀");
 for(const bad of ['<r a="x" a="y"/>','<r><p:x/></r>','<r>&#0;</r>','<r><!-- bad -- comment --></r>','<r a="x"b="y"/>','<r>]]></r>','<r xmlns:p="urn:x" xmlns:q="urn:x" p:a="1" q:a="2"/>'])assert.throws(()=>x.parseXML(bad),bad);
});
test("request XML syntax profile fails closed and prevents known secret fields",()=>{
 const b={method:"POST",url:"https://api.example.test/",queryPairs:[],headerPairs:[["Content-Type","application/xml"]],bodyKind:"xml",bodyText:"<root><name>fictional</name></root>",authPlaceholder:"none"};
 assert.equal(r.request(b).bodyKind,"xml");
 assert.throws(()=>r.request({...b,bodyText:"<!DOCTYPE x><x/>"}));
 assert.throws(()=>r.request({...b,bodyText:"<root><accessToken>x</accessToken></root>"}));
});
