"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const root=path.resolve(__dirname,"..","assets","images","branding"),original=path.join(root,"icon-512.png"),output=path.join(root,"icon-maskable-512.png");
const data=p=>"data:image/png;base64,"+fs.readFileSync(p).toString("base64");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
  const page=await browser.newPage();
  const result=await page.evaluate(async ({original,existing})=>{
   const load=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src});
   const im=await load(original);if(im.width!==512||im.height!==512)throw Error("Source dimensions");
   const c=document.createElement("canvas");c.width=c.height=512;const ctx=c.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(im,0,0);const bg=Array.from(ctx.getImageData(0,0,1,1).data);if(bg[3]!==255)throw Error("Source corner not opaque");
   ctx.fillStyle="rgb("+bg.slice(0,3).join(",")+")";ctx.fillRect(0,0,512,512);ctx.drawImage(im,120,120,272,272);
   const png=c.toDataURL("image/png").split(",")[1];
   if(existing){const e=await load(existing);if(e.width!==512||e.height!==512)throw Error("Maskable dimensions");ctx.clearRect(0,0,512,512);ctx.drawImage(e,0,0)}
   const pixels=ctx.getImageData(0,0,512,512).data;
   let outsideMismatch=0,opaque=true,changed=0;
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){const i=(y*512+x)*4,same=bg.every((v,j)=>pixels[i+j]===v);if(pixels[i+3]!==255)opaque=false;if(!same){changed++;if(Math.hypot(x+.5-256,y+.5-256)>204.8)outsideMismatch++}}
   return {png,bg,outsideMismatch,opaque,changed};
  },{original:data(original),existing:fs.existsSync(output)?data(output):null});
  assert.equal(result.opaque,true);assert.equal(result.outsideMismatch,0);assert.ok(result.changed>10000);
  console.log("MASKABLE SAFE ZONE PASS: 512x512 opaque, "+result.changed+" artwork pixels; none outside 40% radius; background "+JSON.stringify(result.bg));
  if(!fs.existsSync(output)){const parts=result.png.match(/.{1,1800}/g);parts.forEach((p,i)=>console.log("MASKABLE_PART "+(i+1)+"/"+parts.length+" "+p));}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
