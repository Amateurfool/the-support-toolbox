"use strict";
(function(g){
const M=g.WindowsModel,{fail,own}=M;
const lists={
slow:["Record symptoms, scope and timing","Review recorded CPU and memory samples","Inspect process and startup evidence","Check volume capacity and reported health","Review related event evidence","Record observations and unresolved questions"],
service:["Identify affected service and reported failure","Inspect service state and startup evidence","Review supplied dependency relationships","Check reported account/access evidence without changing permissions","Review related Windows event evidence","Prepare reviewed escalation"],
application:["Record application and symptom","Review supplied OS/build evidence","Inspect recorded process and event information","Inspect reported paths and permission evidence","Compare documented recent changes","Prepare reviewed escalation"],
access:["Record affected operation and path privately","Distinguish local, drive-relative and UNC paths","Review supplied ACL entries and inheritance","Record missing group/share/token information","Avoid claiming effective access","Document unresolved evidence"],
update:["Identify reported build and KB","Record error family and code","Check free space and reported health","Review supplied update history","Review related event and service evidence","Consult official guidance; document limitations"],
network:["Record affected scope and timings","Review supplied adapter and gateway observations","Use existing Networking Workbench for reviewed DNS/connectivity evidence","Compare affected and working observations","Review related events","Prepare minimised investigation report"]
};
for(const k of Object.keys(lists))Object.freeze(lists[k]);Object.freeze(lists);
const get=id=>{if(!own(lists,id))fail("UNKNOWN_WORKFLOW");return {id,steps:lists[id].map((text,i)=>({id:i+1,text})),warning:"Guidance only; no automatic diagnosis, execution or remediation."};};
g.WindowsWorkflows=Object.freeze({get,ids:Object.freeze(Object.keys(lists))});
})(globalThis);
