"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./case-model.js"):root.toolboxCaseModel;
const P=typeof module!=="undefined"?require("./case-package.js"):root.toolboxCasePackage;
const profile=Object.freeze({version:1,iterations:600000,hash:"SHA-256",algorithm:"AES-GCM"});
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
const random=n=>root.crypto.getRandomValues(new Uint8Array(n));
function pass(s){M.str(s,256,true);if(s.length<16)throw Error("Use a workspace passphrase of at least 16 characters");return s}
function buffer(a,n){if(!(a instanceof Uint8Array)||a.byteLength!==n)throw Error("Invalid encryption envelope");return a}
async function derive(s,salt){pass(s);buffer(salt,16);const raw=enc.encode(s);try{const material=await root.crypto.subtle.importKey("raw",raw,"PBKDF2",false,["deriveKey"]);return await root.crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:profile.iterations,hash:profile.hash},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}finally{raw.fill(0)}}
function aad(workspace,id,revision,size,purpose){M.id(workspace);M.id(id);if(!Number.isSafeInteger(revision)||revision<1||!Number.isSafeInteger(size)||size<1||size>M.L.caseBytes||!["case","sentinel","settings"].includes(purpose))throw Error("Invalid envelope metadata");return enc.encode(JSON.stringify(["toolbox-case-encryption",1,purpose,workspace,id,revision,size]))}
async function seal(key,workspace,id,revision,text,purpose="case"){if(typeof text!=="string"||text.length>M.L.caseBytes)throw Error("Invalid plaintext");const raw=enc.encode(text),size=raw.length;try{const iv=random(12),cipher=new Uint8Array(await root.crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(workspace,id,revision,size,purpose),tagLength:128},key,raw));return {id,revision,size,version:1,iv,cipher}}finally{raw.fill(0)}}
async function open(key,workspace,e,purpose="case"){if(!e||e.version!==1||Object.keys(e).length!==6||!["id","revision","size","version","iv","cipher"].every(k=>Object.hasOwn(e,k)))throw Error("Invalid encrypted record");buffer(e.iv,12);const data=aad(workspace,e.id,e.revision,e.size,purpose);buffer(e.cipher,e.size+16);let raw;try{raw=new Uint8Array(await root.crypto.subtle.decrypt({name:"AES-GCM",iv:e.iv,additionalData:data,tagLength:128},key,e.cipher));return dec.decode(raw)}catch{throw Error("Unable to unlock or authenticate record")}finally{raw?.fill(0)}}
async function sealCase(key,workspace,o){const v=M.validate(o);return seal(key,workspace,v.id,v.revision,JSON.stringify(v))}
async function openCase(key,workspace,e){const v=M.validate(P.parse(await open(key,workspace,e)));if(v.id!==e.id||v.revision!==e.revision||M.bytes(JSON.stringify(v))!==e.size)throw Error("Case envelope mismatch");return v}
const api=Object.freeze({profile,random,derive,seal,open,sealCase,openCase});if(typeof module!=="undefined")module.exports=api;else root.toolboxCaseCrypto=api;
})(typeof window!=="undefined"?window:globalThis);
