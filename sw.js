"use strict";
const VERSION="1.9.8-rc.1";
const SCOPE=self.registration.scope;
const PREFIX="support-toolbox::"+SCOPE+"::";
const ASSETS=Object.freeze([
  "index.html",
  "about/index.html",
  "legal/index.html",
  "assets/images/branding/icon-32.png",
  "assets/js/theme.js",
  "assets/css/main.css",
  "manifest.json",
  "assets/js/tools.js",
  "assets/js/log-model.js",
  "assets/js/log-parser.js",
  "assets/js/log-worker.js",
  "assets/js/log-analysis.js",
  "assets/js/log-regex-worker.js",
  "assets/js/log-regex-runner.js",
  "assets/js/log-correlation.js",
  "assets/js/log-specialist.js",
  "assets/js/log-evidence.js",
  "assets/js/log-ui.js",
  "assets/js/preferences.js",
  "assets/js/workspace-ui.js",
  "assets/js/connected.js",
  "assets/js/workbench.js",
  "assets/js/sql.js",
  "assets/js/sql-ui.js",
  "assets/js/sql-lex.js",
  "assets/js/sql-analysis.js",
  "assets/js/sql-builder.js",
  "assets/js/sql-review.js",
  "assets/js/sql-scripts.js",
  "assets/js/sql-reference.js",
  "assets/js/sql-evidence.js",
  "assets/js/sql-workspace.js",
  "assets/js/sql-scratchpad-ui.js",
  "assets/js/sql-simulator.js",
  "assets/js/sql-simulator-ui.js",
  "assets/js/sql-advanced-ui.js",
  "assets/js/data.js",
  "assets/js/data-ui.js",
  "assets/js/network.js",
  "assets/js/network-ui.js",
  "assets/js/network-evidence.js",
  "assets/js/dns-domain.js",
  "assets/js/advanced-network.js",
  "assets/js/capture-evidence.js",
  "assets/js/har-timeline-ui.js",
  "assets/js/external-diagnostics.js",
  "assets/js/network-investigation.js",
  "assets/js/network-investigation-ui.js",
  "assets/js/connectivity-ui.js",
  "assets/js/service.js",
  "assets/js/service-ui.js",
  "assets/js/developer.js",
  "assets/js/developer-ui.js",
  "assets/js/calculators.js",
  "assets/js/calculators-ui.js",
  "assets/js/security.js",
  "assets/js/security-ui.js",
  "assets/js/security-advisories.js",
  "assets/js/help-data.js",
  "assets/js/help-topics.js",
  "assets/js/help-ui.js",
  "assets/js/productivity.js",
  "assets/js/app.js",
  "assets/images/branding/logo.webp",
  "assets/images/branding/workstation.webp",
  "assets/js/regex-worker.js",
  "assets/js/offline-ui.js",
  "assets/images/branding/icon-192.png",
  "assets/images/branding/icon-512.png",
  "assets/images/branding/icon-maskable-512.png",
  "assets/js/windows-model.js",
  "assets/js/windows-parser.js",
  "assets/js/windows-system.js",
  "assets/js/windows-admin.js",
  "assets/js/windows-registry.js",
  "assets/js/windows-commands.js",
  "assets/js/windows-workflows.js",
  "assets/js/windows-evidence.js",
  "assets/js/windows-worker.js",
  "assets/js/windows-ui.js",
  "assets/js/api-model.js",
  "assets/js/api-request.js",
  "assets/js/api-xml.js",
  "assets/js/api-commands.js",
  "assets/js/api-response.js",
  "assets/js/api-schema.js",
  "assets/js/api-contract.js",
  "assets/js/api-reference.js",
  "assets/js/api-simulation.js",
  "assets/js/api-investigation.js",
  "assets/js/api-worker.js",
  "assets/js/api-ui.js",
  "assets/js/investigation-data-model.js",
  "assets/js/investigation-data-parser.js",
  "assets/js/investigation-data-session.js",
  "assets/js/investigation-data-explore.js",
  "assets/js/investigation-data-compare.js",
  "assets/js/investigation-data-quality.js",
  "assets/js/investigation-data-file.js",
  "assets/js/investigation-data-transform.js",
  "assets/js/investigation-data-zip.js",
  "assets/js/investigation-data-spreadsheet.js",
  "assets/js/investigation-data-evidence.js",
  "assets/js/investigation-data-export.js",
  "assets/js/investigation-data-worker.js",
  "assets/js/investigation-data-ui.js",
  "assets/js/case-model.js",
  "assets/js/case-package.js",
  "assets/js/case-crypto.js",
  "assets/js/case-storage.js",
  "assets/js/case-session.js",
  "assets/js/case-workflows.js",
  "assets/js/case-ui.js"
]);
// Generated from the fixed application assets; regenerate after any asset change.
const ASSET_DIGESTS=Object.freeze({
  "index.html": "91cb86dbda8d72d9b1233a59e99442ac7d3e99686d178fe8d12d499ea50f1898",
  "about/index.html": "37dcd777fc943f69c41f35cab153f950ef82b626b407caeb19168bc03b1bdb5d",
  "legal/index.html": "0402a001308deb4f16aa6c7956782d13af6705338be98b3ead3cf57c20112caa",
  "assets/images/branding/icon-32.png": "1a5d8a6385674d56c028dbb4369e547c09d8b12c3e3c6ed485ca0774ba9a669c",
  "assets/js/theme.js": "5e51ab70c45ed585ec4f3d7069370246d5a89550bf16021a2cac6db548d4fb13",
  "assets/css/main.css": "06bb9258e0fa6325af396a716ae692b15dadf32800b5d752498c749ba121a338",
  "manifest.json": "0687a2cd928acbabee927c0b5796f353b56fdb4a43f33a320a17b18a7a83dfac",
  "assets/js/tools.js": "60d8f15b2551851e7999552f1707985b6e8672a43b83e2603455ef6b98620906",
  "assets/js/log-model.js": "9df060e4daa634cf76f2b245eede9c09b188ca66a6718f2ce379675a5037428a",
  "assets/js/log-parser.js": "4938c119e405fd56196c46d92f3dfdcbe6b09e293a2aafcb6ae5a4d0cac9f33b",
  "assets/js/log-worker.js": "f5c43bab1528e416390152f216b27fda754a822c91182ac297c2958e44ca1bf4",
  "assets/js/log-analysis.js": "8d2b0a07d24ac6c6ece1d9b2fc285055ce1def6e0d79dd1243b9839eb5c7a847",
  "assets/js/log-regex-worker.js": "66efdf64b94b28b4921fbf5b7450e56816e95c490252110e3c780df9c1925964",
  "assets/js/log-regex-runner.js": "ede409c0ec1d618b7b583ffb3e49ddade2a13893262bd8c0093350a7c6faafe7",
  "assets/js/log-correlation.js": "c8b63e9b78af357d2e94587005930173362365e83827d613c70da39db0376f06",
  "assets/js/log-specialist.js": "daa7f9b5b0d2295b712e757bc13299de372773c0b0e45b7dff5e16dd29421147",
  "assets/js/log-evidence.js": "c30323853e59a6620e377d9266d8d0a29858ad757ed3f7328796e4ea91ba5d6a",
  "assets/js/log-ui.js": "a68e94763eaa45718217035b57ee071745ce247213c9b9755e54d391b738556c",
  "assets/js/preferences.js": "128f5c99a9cd566532a8e6387b7d1d0e0464446181bb3ac40caf86c6ae38235a",
  "assets/js/workspace-ui.js": "244378fef0601c1f5128e2285f49338dbf340897e7f676ab7245e64f3f4adbdd",
  "assets/js/connected.js": "a5eccee0067e401f48c13c37bcfaa6cb0b001e73901d630d6241d3df61800252",
  "assets/js/workbench.js": "26a66ab5d243de11b3100ab16e022ea7ba9b6067932f7efb88c108303931cea2",
  "assets/js/sql.js": "062a3949cecb5f896edc2c240dd4462aa35a9c78a68f072a5e8cbaa2446f6d5d",
  "assets/js/sql-ui.js": "8c17c1dac9a3af52ca09edccf4db726da73a9d4d5e3235913f61652b6eea3037",
  "assets/js/sql-lex.js": "ab41318796989c7ae7b40175d370ca8c7d064e9a91f1ae0b6cb3e7cedc5ea414",
  "assets/js/sql-analysis.js": "b27389e5b4355431d327d077d3a72cbb573b327e0e435f1fef64da8a422d3121",
  "assets/js/sql-builder.js": "34f740dcfcdf2da5250947e73b4057a40ec64b10a6509331264337a55c7b2b6e",
  "assets/js/sql-review.js": "980aac93e67c518112def43ce64bc8934834acb7b4a39d7707744c70a90ea01f",
  "assets/js/sql-scripts.js": "3a515d9aa80280047e5d7cb88d4f92d87c79f267a205b1a076f22776945e0410",
  "assets/js/sql-reference.js": "387286952000a67168f8826a61a07a18921f904078ae3c790e77e3cd25cd8374",
  "assets/js/sql-evidence.js": "2808cc0ab332254d3674eb80226f1b83ee9d27d5d5aafc877335e5f542cda6f2",
  "assets/js/sql-workspace.js": "e216c90cf26dc6020e64771a5b6e553e059f0117f7ff8f7948cdc3ad89296f77",
  "assets/js/sql-scratchpad-ui.js": "0c2d4b3e4fdf8fc2f14742ace6333deee8a6c9b6bed86c09e86267a1f228482a",
  "assets/js/sql-simulator.js": "fa27d10ed6fc7d49198fd57473dc6a8e6b6b28b392c7784290d0a2008edb3b71",
  "assets/js/sql-simulator-ui.js": "7ebbc23c9e5c8dba608a930f4ec822073b8e95aef9a132d3c1c51ffa38ae3bd2",
  "assets/js/sql-advanced-ui.js": "337d36163e09bd9ded2b2ac2ac29fc1a7baba8b348ebb77f1d9e34e1ac618626",
  "assets/js/data.js": "4d81f3b54fb6eb1904a349e43ce026c77830599c57f199bd4756cad357e17d41",
  "assets/js/data-ui.js": "6b617e8119b7a1952f5a39f852c5d69430e92d8fba53fdf3ff1f65654c131300",
  "assets/js/network.js": "96fe2b2627069102d57b2087b755099b1a4e923bdb1fa2ef31c8520204549c4c",
  "assets/js/network-ui.js": "3b376c13444afee05ef418c6f6f3ec0a8c03229de1c512f79a62538f934db2cd",
  "assets/js/network-evidence.js": "a55c2dc8e03d41d5e6f630ce851f8f0f300b6bb7b0c4c4f230eaccb06d00cad9",
  "assets/js/dns-domain.js": "6e71cdec0aa03033c6b29dfb2cb9a198c3d7725a155f8c21e0d8b58f8c9c1948",
  "assets/js/advanced-network.js": "5e8300a219f9dcde35f0eb4b7097d940c5ce649814ce3cd813c54f666662346b",
  "assets/js/capture-evidence.js": "ae168ca623a7a37fa3bf29113ce748252e3a7fa0f1200f901573ff2a99d106e0",
  "assets/js/har-timeline-ui.js": "d10cbff5037a4f19edd08c5abcbf3b0b4db12e41a5970f58432d9466b87aeb93",
  "assets/js/external-diagnostics.js": "f05ccf9475a2dbae153d2e785681cff97ff69410d4a1eb7a434e44def2d92c95",
  "assets/js/network-investigation.js": "c2167600870554cc7150fa2c8b4d0e6002bf3bb868da51279a6fbc93d1ef18fe",
  "assets/js/network-investigation-ui.js": "53fdb23b3353cbb754f1fe37b7834228101ed3261dd512fb5b6a8a118c71e22c",
  "assets/js/connectivity-ui.js": "2c9f2255bd9048b28745b129fd4bbaa59b3daa1abdcd54c1d1c4fbf4a6cd7fdb",
  "assets/js/service.js": "93ac7abf0afe047c88f4828e1ece77211d2af89df54faafe416f1176bcb36d55",
  "assets/js/service-ui.js": "de026ec92f5b9c1478ea009700070d4456132a46a31ccccbbf195dee18b61388",
  "assets/js/developer.js": "5aad919e47a46ad497464cfb03ef6b668390657b990b666daa0b4418f62de08a",
  "assets/js/developer-ui.js": "b7a416932df20249fbf2d5fb2e3323476e7dcf5138208ff84e92a41c4e9880dd",
  "assets/js/calculators.js": "4149272a3eb294ef85b95aa82e20d1e71188f5328c03796b6d02aa724d3cb81a",
  "assets/js/calculators-ui.js": "8b1c4e9018d374fd264b83dd2e792726d766f36850c89f01f4b836cc5ff4cc07",
  "assets/js/security.js": "1497650b7fa449ac9577eccd8cecffd28f218479de73c89fd1111b0242a1ebae",
  "assets/js/security-ui.js": "61bca7a53c075a13e7db57ba06b2c7646a40493d0159819f9a3ae26f139066f7",
  "assets/js/security-advisories.js": "ad69c9372ece5ed3f1400f2da2978bc108f292626cb4b4db4bb7e626a64e85dd",
  "assets/js/help-data.js": "b568edb347da48c64edc3232bfdf5363915b274ae3a1728b483be7f60f1ab072",
  "assets/js/help-topics.js": "a240a16a915c0c4eaed6f94f8815cdc13668e8d7cfa2fdeb7d2bea3c34245c34",
  "assets/js/help-ui.js": "b3e0551d4d35d7e542b8eaf955ed26ad9464f0c21140e54949e525ab67a1ac49",
  "assets/js/productivity.js": "2ff573e06496666dee5f50404b3c57ce3037276fff2ccdb90a60c7c253ca9e5b",
  "assets/js/app.js": "32b52208b544b140b2aa491a69c98ae6a83c8bf1ad30bd14c6597bc80e579226",
  "assets/images/branding/logo.webp": "5f6aa18403a3dce9f056ebd73e834be572c606adefcf32c2a0007bef366d1472",
  "assets/images/branding/workstation.webp": "8cc519f26c0fb00cd52819564a55f5474eacb08b27a4a2996e1a674ba0d5f5ef",
  "assets/js/regex-worker.js": "7eee6df3607e3ab4c2d8eb130c53cc4c8a97ed3d9cc3624fa2a04519b09858f5",
  "assets/js/offline-ui.js": "9aa1a3782da20ce432a925f3eb2732d5c2caff30a1226d2e08674668a541f0db",
  "assets/images/branding/icon-192.png": "78dd1ce41b91aebabb4f371c4942f0e1ccf410b66831deeb0f8f2d185ead088b",
  "assets/images/branding/icon-512.png": "2c27219323fa6b5fee4364b73fcf2cfb279c3b8a787716876d1d25c4d2c56698",
  "assets/images/branding/icon-maskable-512.png": "3c6ed7fbd948774a4a8f1ec0ca34fff607f3733b27db89b117db05ea9d1806e1",
  "assets/js/windows-model.js": "be43cfda499b44f8bfc5b53c89c5662ede3e7b45d196592a2fcda980e87d5b90",
  "assets/js/windows-parser.js": "10c37e00c8176975f5d5c291767a3b56a0f500703230b9b7429d94c346dde4fd",
  "assets/js/windows-system.js": "c674ae987c3e5c01b69781784a815b1757bc26d5753616b8c0392e07069bfc03",
  "assets/js/windows-admin.js": "b8410804ea9035519061a52f62547cb4c23d8a97692268f932d9ff608bc5902c",
  "assets/js/windows-registry.js": "c5d8c28d8a768a41d4250de17db480f5fdf3d6445643c2e54b96638601a252fc",
  "assets/js/windows-commands.js": "0a17e4f5a08db049098190b55fbf71fb3b7eecb76be179dfc4bdfbdf961ca0f4",
  "assets/js/windows-workflows.js": "afa5b77b4ae557ed900ae8d542f934dde408ee9da01d38730d0917f47ab177e4",
  "assets/js/windows-evidence.js": "e7f1014103273c2fbd612ea0b7dd4f1b743870ea9808291dedb3e7aa33088ed6",
  "assets/js/windows-worker.js": "185433a9c2e11d2adc0183512edccf77675d00adc0e223e2b04ad4cbb38ed2ff",
  "assets/js/windows-ui.js": "f668fac61633df2282bd74bc8f0beda8cfd4bd246de6e0b29d1a685d9de49e99",
  "assets/js/api-model.js": "9225ba22013e97230c5c989b812081e0a8d31e72863b4009f0c1c462c5d0fac8",
  "assets/js/api-request.js": "7955b489a6e31c55c37d21a8346450c3d6f8bd75ae04368aae43a627090f406e",
  "assets/js/api-xml.js": "cb8be09c157517507b8a24266d0eac6106649a5098c229c969881625d686cc81",
  "assets/js/api-commands.js": "f539f30172ed3b85e34ff6f33021ab98fc6aad04e323af6368342d5179cad7de",
  "assets/js/api-response.js": "d37f282af79700da48c1cd566132fd3cc5e3ce656f56751a8a085bc54befaac9",
  "assets/js/api-schema.js": "e96254f3abbde8bf0a206254b12a7276437c0c0ab76317f3c1e74bdf275aa7d4",
  "assets/js/api-contract.js": "2087cd340dfd0cf77d988e449b9d828146974be77561e0137ad48cb024ff9905",
  "assets/js/api-reference.js": "1d35dd3dee9d46719df39184992bb5c687e0983743e52e7e87f7fe7b960f4e60",
  "assets/js/api-simulation.js": "64569785d5fa9af3cb37a4b2db460246694b577f6af65acd7b57ac7af1bccb67",
  "assets/js/api-investigation.js": "44d5e0deabd97a2cb1f15423f476cd9b83c5595b4e097a088b7c4147950f1409",
  "assets/js/api-worker.js": "e983175ad63453c9d73b0ca1911060d01e28e881c9b1813d2b0d274e991e0213",
  "assets/js/api-ui.js": "69f2634298535aab102b8b82dee77ac9eef21005e32db02d0e4aedd7fe7836b0",
  "assets/js/investigation-data-model.js": "7ba8451410b37589ec99748a5253b2bc95c2cbacc3a490fd4eed2a4cec848054",
  "assets/js/investigation-data-parser.js": "cde830853e44ebe2f929e5dede6f4973b40d300a17aa851fa7058d84bb312105",
  "assets/js/investigation-data-session.js": "85d074b407d09cd9dc10646257e4f22c3371a31d36e9a61037ddf10407047cd8",
  "assets/js/investigation-data-explore.js": "f15a4c043d12b370aee558197795b7f34156f7190adcb1ad9c21a99fa9e9fabc",
  "assets/js/investigation-data-compare.js": "0ceb6feb7c39ee918e4befd3a0432a3a3df081c91060b24af2b7649f3b5b5d87",
  "assets/js/investigation-data-quality.js": "e4959165bebd433d50ea984f3b5f7559d4e807453c6170ccc1b1105b51dbb297",
  "assets/js/investigation-data-file.js": "f26c29d584184eac172f3c1345c8215008ef97373ae1f353fe84db8b3821e170",
  "assets/js/investigation-data-transform.js": "aae412c7dfa4bf55d107f5eeae1b400df1ad8f13c73526ab42cd3007b9e1d5b2",
  "assets/js/investigation-data-zip.js": "9b3fe1f2bbf6c3a7594bd321e595b5e861ebcdbb1e5f073e92b62ae3f201732b",
  "assets/js/investigation-data-spreadsheet.js": "9333311ad30f960179c15081869af3ade13139d79171fc39ab8dd8d465cc3f18",
  "assets/js/investigation-data-evidence.js": "a89e38ac905505dd66f779881f44e8e9728e53e37f5179e8e86307e2e9f19c5d",
  "assets/js/investigation-data-export.js": "4f746809fed4af7d0784726c65dfce70e24552c625712c866a09666239142985",
  "assets/js/investigation-data-worker.js": "c3a089ce149c1e9424c3ee4e10ee3de92f20c5f5dbd2d163652dc73ede68fd52",
  "assets/js/investigation-data-ui.js": "c71dc716ea1d2a4ff6b27146821d18cf6139cb4706bc49c81edc1bc66d847606",
  "assets/js/case-model.js": "8cf00bfe455ea130dd006c4a8885420e6deefeb71371be1530f4123f182945e7",
  "assets/js/case-package.js": "05c9efed4a5dc56e9399a78febe21434d819d55280d7b6b63430ae1288381c73",
  "assets/js/case-crypto.js": "a8d57860e2b5ebe4302fd747ca2403cd0d4283d4726226cb505171e380ca3a36",
  "assets/js/case-storage.js": "2bd73e7c1ca8dc2a525572657bf6fc6d34e7f6d1116c6b7f22894f2d44882cad",
  "assets/js/case-session.js": "96bf4e6a59592d87f84cd8755db93dd84d3865b3d2d05d2eaaa9d3ab84db05ac",
  "assets/js/case-workflows.js": "8eaf58c4f8d9e9ec68264a661c60fbb7f0499d0db3fa80bd28387efbf25c0b23",
  "assets/js/case-ui.js": "f02bf23a9c293952f9ea0abf90b2f8caf239e1972d54e63443e8133bb2e52dab"
});
const SNAPSHOT="434c08578c6cd32c3441d275e252f76d061ac37cad04180678f2f0a43be1c719";
const CACHE=PREFIX+VERSION+"::"+SNAPSHOT;
const sha256=async response=>Array.from(new Uint8Array(await self.crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer())),b=>b.toString(16).padStart(2,"0")).join("");
const assetURLs=ASSETS.map(path=>new URL(path,SCOPE).href);
const homeURL=new URL("index.html",SCOPE).href;
// Fetch canonical directory URLs; keep explicit index.html cache keys on both hosts.
const navigationPaths=["index.html","about/index.html","legal/index.html"];
const fetchURL=path=>navigationPaths.includes(path)?new URL(path.slice(0,-"index.html".length)||"./",SCOPE).href:new URL(path,SCOPE).href;
const navigationKeys=new Map(navigationPaths.flatMap(path=>[[fetchURL(path),new URL(path,SCOPE).href],[new URL(path,SCOPE).href,new URL(path,SCOPE).href]]));
const assetSet=new Set(assetURLs);
const expectedType=path=>path.endsWith(".js")?/javascript|ecmascript/i:path.endsWith(".css")?/text\/css/i:path.endsWith(".html")?/text\/html/i:path.endsWith(".json")?/json/i:path.endsWith(".png")?/image\/png/i:path.endsWith(".webp")?/image\/webp/i:/$^/;
async function reportInstallFailure(code,asset){
 // Only fixed error codes and allowlisted application paths; never user data.
 console.error("Toolbox offline setup failed:",code,asset||"application cache");
 try{
  const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for(const client of clients){
   const url=new URL(client.url);
   if(url.origin===new URL(SCOPE).origin&&(url.pathname===new URL(SCOPE).pathname||url.pathname===new URL(homeURL).pathname))
    client.postMessage({type:"TOOLBOX_INSTALL_FAILURE",version:VERSION,code,asset});
  }
 }catch{/* Browser console remains the fallback. */}
}
async function install(){
 // Installation is a complete snapshot, not a runtime request cache.
 let asset="",code="CACHE_STORAGE",created=false;
 try{
  // A pre-existing identity is never overwritten or deleted by installation.
  code="CACHE_COLLISION";
  if((await caches.keys()).includes(CACHE))throw Error("Existing snapshot; use scoped offline cache recovery if needed");
  code="CACHE_STORAGE";
  const cache=await caches.open(CACHE);created=true;
  for(let i=0;i<ASSETS.length;i++){
   asset=ASSETS[i];
   const url=assetURLs[i];
   code="FETCH_FAILED";
   const response=await fetch(fetchURL(asset),{cache:"reload",credentials:"omit",redirect:"error"});
   code="INVALID_RESPONSE";
   if(!response.ok||response.type==="opaque"||response.redirected)throw Error("Invalid application response: "+asset);
   code="INVALID_CONTENT_TYPE";
   if(!expectedType(asset).test(response.headers.get("content-type")||""))throw Error("Invalid application content type: "+asset);
   code="VERSION_MISMATCH";
   if(navigationPaths.includes(asset)&&!(await response.clone().text()).includes("Final Refinements Development Candidate v"+VERSION+" ·"))throw Error("Application version mismatch");
   code="ASSET_INTEGRITY";
   if(await sha256(response)!==ASSET_DIGESTS[asset])throw Error("Application asset digest mismatch: "+asset);
   code="CACHE_STORAGE";
   await cache.put(url,response);
  }
 }catch(e){
  try{if(created)await caches.delete(CACHE)}catch{/* Retain the original failure diagnostic. */}
  await reportInstallFailure(code,asset);
  throw e;
 }
}
self.addEventListener("install",event=>event.waitUntil(install()));
// No skipWaiting or clients.claim: existing clients keep their version until closed.
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 // Eviction between installation and activation must not remove earlier snapshots.
 if(!(await status()).complete){await reportInstallFailure("CACHE_INCOMPLETE","");return;}
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name)
})()));
function requestKey(request){
 if(request.method!=="GET")return null;
 const url=new URL(request.url);
 if(url.search||url.hash)return null;
 if(request.mode==="navigate")return navigationKeys.get(url.href)||null;
 return assetSet.has(url.href)?url.href:null;
}
self.addEventListener("fetch",event=>{
 const key=requestKey(event.request);if(!key)return;
 event.respondWith((async()=>{
  const response=await caches.match(key,{cacheName:CACHE,ignoreVary:true});
  // Never mix a partially evicted snapshot with network assets of another release.
  return response||new Response("Toolbox offline application cache is incomplete. Close all Toolbox tabs, reconnect and remove/rebuild the application cache using Settings if available. Do not clear all site data: that may erase encrypted case records and preferences.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
 })());
});
async function status(){
 const present=await Promise.all(assetURLs.map(url=>caches.match(url,{cacheName:CACHE,ignoreVary:true})));
 return {version:VERSION,complete:present.every(Boolean),cached:present.filter(Boolean).length,total:assetURLs.length};
}
self.addEventListener("message",event=>{
 if(event.data?.type!=="TOOLBOX_STATUS"||!event.ports?.[0])return;
 // No payload is accepted or stored.
 event.waitUntil(status().then(value=>event.ports[0].postMessage(value)).catch(()=>event.ports[0].postMessage({version:VERSION,complete:false})));
});
