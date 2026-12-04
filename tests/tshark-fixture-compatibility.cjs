"use strict";
// CI-only compatibility fixture. Writes fabricated packet bytes to a temporary file;
// never opens a socket or performs packet capture. Not an application asset.
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const e=require("../assets/js/capture-evidence.js");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"toolbox-tshark-"));
const input=path.join(dir,"synthetic.pcap");
const A=Buffer.from([192,0,2,1]),B=Buffer.from([198,51,100,2]);
function checksum(b){let s=0;for(let i=0;i<b.length;i+=2)s+=(b[i]<<8)+(b[i+1]||0);while(s>>>16)s=(s&65535)+(s>>>16);return (~s)&65535}
function frame(reverse,seq,ack,flags,payload="",window=4096,id=1){
 const src=reverse?B:A,dst=reverse?A:B,p=Buffer.from(payload),tcp=Buffer.alloc(20+p.length);
 tcp.writeUInt16BE(reverse?8080:40000,0);tcp.writeUInt16BE(reverse?40000:8080,2);
 tcp.writeUInt32BE(seq,4);tcp.writeUInt32BE(ack,8);tcp[12]=0x50;tcp[13]=flags;tcp.writeUInt16BE(window,14);p.copy(tcp,20);
 const pseudo=Buffer.alloc(12);src.copy(pseudo,0);dst.copy(pseudo,4);pseudo[9]=6;pseudo.writeUInt16BE(tcp.length,10);tcp.writeUInt16BE(checksum(Buffer.concat([pseudo,tcp])),16);
 const ip=Buffer.alloc(20);ip[0]=0x45;ip.writeUInt16BE(20+tcp.length,2);ip.writeUInt16BE(id,4);ip[8]=64;ip[9]=6;src.copy(ip,12);dst.copy(ip,16);ip.writeUInt16BE(checksum(ip),10);
 const eth=Buffer.from("0200000000020200000000010800","hex");return Buffer.concat([eth,ip,tcp]);
}
const frames=[
 frame(false,1000,0,2,"",4096,1),
 frame(true,2000,1001,18,"",4096,2),
 frame(false,1001,2001,16,"",4096,3),
 frame(false,1001,2001,24,"abcd",4096,4),
 frame(false,1001,2001,24,"abcd",4096,5),
 frame(true,2001,1005,16,"",0,6),
 frame(true,2001,1005,16,"",0,7)
];
const global=Buffer.alloc(24);global.writeUInt32LE(0xa1b2c3d4,0);global.writeUInt16LE(2,4);global.writeUInt16LE(4,6);global.writeUInt32LE(65535,16);global.writeUInt32LE(1,20);
try{
 fs.writeFileSync(input,Buffer.concat([global,...frames.flatMap((f,i)=>{const h=Buffer.alloc(16);h.writeUInt32LE(1767225600+i,0);h.writeUInt32LE(f.length,8);h.writeUInt32LE(f.length,12);return [h,f]})]));
 const common=["-n","-r",input],fields=e.fields.flatMap(f=>["-e",f]);
 const run=args=>cp.execFileSync("tshark",args,{encoding:"utf8",timeout:30000,maxBuffer:2000000,env:{...process.env,LC_ALL:"C"}});
 const csv=run([...common,"-T","fields","-E","header=y","-E","separator=,","-E","quote=d","-E","occurrence=f",...fields]);
 const json=run([...common,"-T","json",...fields]);
 const a=e.packets(csv),b=e.packets(json);
 console.log("CSV summary",JSON.stringify(a.counts));console.log("JSON summary",JSON.stringify(b.counts));
 // Marker encodings are limited to the synthetic fixture, so safe to print if a test fails.
 if(a.counts.unknownMarkerRows||b.counts.unknownMarkerRows){console.log("Fixture CSV:",csv);console.log("Fixture JSON:",json)}
 assert.equal(a.counts.tcpRows,7);assert.equal(b.counts.tcpRows,7);
 assert.equal(a.distinctTcpStreams,1);assert.equal(b.distinctTcpStreams,1);
 assert.equal(a.counts.unknownMarkerRows,0);assert.equal(b.counts.unknownMarkerRows,0);
 assert.ok(a.counts.suspectedRetransmissionRows>=1,"Fixture must include a recognised retransmission marker");
 assert.ok(a.counts.zeroWindowRows>=1,"Fixture must include zero-window markers");
 assert.deepEqual(a.counts,b.counts);assert.deepEqual(a.byMarker,b.byMarker);
 assert.ok(a.reportedAckRttMs.samples>0);assert.deepEqual(a.reportedAckRttMs,b.reportedAckRttMs);
 console.log("TShark actual export compatibility: PASS (CSV and JSON; fabricated saved capture only)");
}finally{fs.rmSync(dir,{recursive:true,force:true})}
