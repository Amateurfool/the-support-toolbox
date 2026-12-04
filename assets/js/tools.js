"use strict";window.toolboxRegistry=Object.freeze([["SQL IN Clause Generator","Database & SQL"],["SQL Formatter","Database & SQL"],["SQL Safety Checker","Database & SQL"],["JSON Formatter and Validator","Data & File Tools"],["CSV Viewer","Data & File Tools"],["CSV Comparison","Data & File Tools"],["Text Comparison","Developer Tools"],["Log Analyser","Diagnostics"],["Timestamp Converter","Calculators"],["Regular Expression Tester","Developer Tools"],["Bug Report Builder","Service Desk"],["Data Redaction Tool","Security & Privacy"]].map(([name,category],i)=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category,status:["Database & SQL","Data & File Tools","Diagnostics","Service Desk","Developer Tools","Calculators","Security & Privacy"].includes(category)?"Available":"Planned",keywords:Object.freeze([["sql","list","where","in clause"],["sql","indent","beautify"],["sql","delete","update","risk"],["json","parse","beautify"],["csv","spreadsheet","table"],["csv","diff","reconcile"],["diff","compare","text"],["logs","errors","diagnostics"],["epoch","unix","date","time"],["regex","pattern","match"],["ticket","defect","incident"],["privacy","mask","pii"]][i]),description:["Convert lists into SQL conditions","Improve query readability","Flag potentially risky statements","Format and validate JSON data","Inspect tabular exports","Compare tabular exports","Find differences in text","Filter diagnostic logs","Convert dates and timestamps","Test search patterns","Prepare defect reports","Mask selected sensitive text"][i]})).concat(["SQL Query Builder","SQL Comparison","SQL Quick Reference","SQL Snippet Library"].map((name,i)=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category:"Database & SQL",status:"Available",keywords:Object.freeze(["sql",["select","compare","syntax","templates"][i]]),description:["Build basic SELECT queries","Compare SQL line by line","Browse SQL syntax examples","Browse built-in SQL templates"][i]})))).concat(["XML Formatter and Validator","Data Format Converter","List and Data Cleaner","File Inspector","Encoding and Decoding"].map((name,i)=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category:"Data & File Tools",status:"Available",keywords:Object.freeze([["xml","validate","format"],["json","csv","tsv","convert"],["list","trim","duplicates"],["file","hash","sha256"],["base64","hex","url"]][i]),description:["Validate and format XML","Convert structured data formats","Clean and sort text lists","Inspect files and calculate checksums","Encode and decode text"][i]})));window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([["IP Address and Subnet Calculator","Networking","Calculate IPv4 subnets and address ranges",["cidr","netmask","host","ipv4"]],["URL and URI Analyser","Networking","Inspect URL components without opening them",["url","uri","query","host"]],["Port and Protocol Reference","Networking","Search common ports and services",["tcp","udp","port"]],["IP Address Analyser","Networking","Validate and classify IP addresses",["ipv4","ipv6","private","loopback"]],["DNS Record Inspector","Networking","Interpret pasted DNS records",["dns","dig","nslookup"]],["Error Code Reference","Diagnostics","Look up common technical error codes",["http","windows","winsock","sql"]],["Ping and Traceroute Analyser","Diagnostics","Interpret pasted latency and hop output",["ping","tracert","packet loss"]],["HTTP Header Analyser","Diagnostics","Inspect pasted HTTP header blocks",["http","headers","cors"]],["System Information Analyser","Diagnostics","Organise pasted system diagnostic information",["systeminfo","windows","hardware"]]].map(([name,category,description,keywords])=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category,description,keywords:Object.freeze(keywords),status:"Available"}))));
window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([["Incident Report Builder","Create structured incident reports",["incident","impact","resolution"]],["Support Response Builder","Draft editable customer support responses",["email","reply","template"]],["Troubleshooting Checklist","Track investigation steps and observations",["checklist","steps","investigation"]],["Incident Timeline Builder","Order incident events by timestamp",["timeline","outage","utc"]],["Escalation and Handover Builder","Prepare support handovers and escalations",["escalation","handover","owner"]],["Knowledge Base Article Builder","Create reusable troubleshooting articles",["kb","documentation","resolution"]],["Incident Priority Calculator","Suggest priority from impact and urgency",["priority","impact","urgency","matrix"]]].map(([name,description,keywords])=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category:"Service Desk",description,keywords:Object.freeze(keywords),status:"Available"}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([["HTML Formatter and Inspector","Inspect and format supported HTML",["html","markup","structure"]],["CSS Formatter and Minifier","Format simple CSS rules",["css","stylesheet","minify"]],["JavaScript Formatter","Conservative source indentation",["js","javascript","indent"]],["UUID and GUID Generator","Generate random version 4 identifiers",["uuid","guid","random"]],["Number Base Converter","Convert integers across four number bases",["binary","hex","octal","decimal"]],["Text Transformation Toolkit","Transform and count text",["case","escape","whitespace"]],["Command Reference","Search common platform commands",["windows","linux","powershell","git"]],["Git Command Builder","Construct common Git command text",["git","branch","status"]]].map(([name,description,keywords])=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category:"Developer Tools",description,keywords:Object.freeze(keywords),status:"Available"}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([["Data Storage Converter","Convert decimal and binary storage units",["storage","bytes","gb","gib"]],["File Transfer Calculator","Estimate transfer duration and throughput",["file","download","speed","mbps"]],["Bandwidth Calculator","Estimate bandwidth demand and headroom",["network","connections","throughput"]],["Storage Capacity Calculator","Project growth and retained data capacity",["capacity","growth","retention"]],["Date and Time Calculator","Calculate elapsed time and date offsets",["date","time","utc","duration"]],["Uptime and SLA Calculator","Calculate availability and permitted downtime",["uptime","sla","availability","downtime"]],["Percentage Calculator","Calculate percentages and relative changes",["percentage","increase","decrease"]],["RAID Capacity Calculator","Estimate theoretical RAID storage capacity",["raid","disk","redundancy"]],["Screen Resolution Calculator","Calculate aspect ratio and pixel density",["screen","resolution","ppi","display"]]].map(([name,description,keywords])=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category:"Calculators",description,keywords:Object.freeze(keywords),status:"Available"}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([["Password Generator","Generate random passwords locally",["password","random","crypto"]],["Password Strength Estimator","Review limited password characteristics",["password","strength","patterns"]],["Hash Generator","Calculate SHA-2 digests for text and files",["sha256","sha384","sha512","hash"]],["Hash Comparison Tool","Compare expected and actual SHA-2 digests",["checksum","integrity","compare"]],["Text Encryption and Decryption","Authenticated password-based text encryption",["aes","gcm","encrypt","decrypt"]],["JWT Inspector","Decode unverified token claims",["jwt","token","claims","expiry"]],["Security Header Checker","Review pasted security-related headers",["http","csp","hsts","security"]],["Data Anonymisation Tool","Replace selected values with document-local pseudonyms",["privacy","pseudonym","mask"]],["Security and Privacy Checklist","Review safe sharing steps",["checklist","logs","tickets","files"]]].map(([name,description,keywords])=>Object.freeze({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category:"Security & Privacy",description,keywords:Object.freeze(keywords),status:"Available"}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([Object.freeze({id:"website-connectivity-workbench",name:"Website Connectivity Workbench",category:"Networking",status:"Available",description:"Compare browser observations and local HAR evidence across connections",keywords:Object.freeze(["website","connectivity","isp","vpn","har","timeout","broadband"])})]));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"dns-resolver-comparison","name":"DNS Resolver Comparison","category":"Networking","status":"Available","description":"Compare two pasted DNS responses without live lookups","keywords":["dns","resolver","dig","ttl","dnssec"]},{"id":"email-dns-inspector","name":"Email DNS Inspector","category":"Networking","status":"Available","description":"Interpret pasted MX, SPF, DKIM and DMARC records","keywords":["mx","spf","dkim","dmarc","email","txt"]},{"id":"dns-delegation-inspector","name":"DNS Delegation Inspector","category":"Networking","status":"Available","description":"Compare parent referral and child apex nameserver evidence","keywords":["dns","delegation","nameserver","ds","dnskey"]},{"id":"domain-registration-evidence-inspector","name":"Domain Registration Evidence Inspector","category":"Networking","status":"Available","description":"Summarise selected fields from locally supplied RDAP domain JSON","keywords":["rdap","registration","domain","expiry","nameserver"]}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"ipv6-subnet-calculator","name":"IPv6 Subnet Calculator","category":"Networking","status":"Available","description":"Calculate exact IPv6 ranges and child subnet counts","keywords":["ipv6","cidr","prefix","subnet"]},{"id":"mtu-and-mss-calculator","name":"MTU and MSS Calculator","category":"Networking","status":"Available","description":"Calculate nominal TCP MSS and estimated packet payloads","keywords":["mtu","mss","tcp","icmp","packet"]},{"id":"http-cache-evidence-inspector","name":"HTTP Cache Evidence Inspector","category":"Networking","status":"Available","description":"Interpret selected caching and intermediary response headers","keywords":["http","cache","cdn","age","etag"]},{"id":"tls-certificate-evidence-inspector","name":"TLS Certificate Evidence Inspector","category":"Networking","status":"Available","description":"Compare supplied certificate DNS SAN and validity evidence","keywords":["tls","certificate","san","expiry","https"]},{"id":"network-latency-comparison","name":"Network Latency Comparison","category":"Networking","status":"Available","description":"Compare supplied ping summaries or explicit latency samples","keywords":["latency","ping","packet loss","p95","reliability"]}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"har-timeline-workbench","name":"HAR Timeline Workbench","description":"Compare up to three local HAR captures and relative request waterfalls","keywords":["har","waterfall","timeout","concurrency","capture"],"category":"Networking","status":"Available"},{"id":"packet-export-evidence-inspector","name":"Packet Export Evidence Inspector","description":"Interpret selected Wireshark and TShark TCP export fields locally","keywords":["wireshark","tshark","tcp","retransmission","packet","rtt"],"category":"Networking","status":"Available"}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([Object.freeze({id:"external-diagnostic-tools-directory",name:"External Diagnostic Tools Directory",category:"Networking",status:"Available",description:"Reviewed official references for authorised external diagnostic tools",keywords:Object.freeze(["wireshark","tshark","devtools","ping","tracert","curl","icann","external","reference"])})]));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([Object.freeze({id:"network-investigation-manager",name:"Network Investigation Manager",category:"Networking",status:"Available",description:"Collect reviewed evidence, track hypotheses and prepare minimised escalation reports",keywords:Object.freeze(["network","investigation","timeline","hypothesis","report","escalation","evidence"])})]));

// Preserve all accepted legacy SQL tools; advanced modes have distinct identifiers.
window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([
  {
    "id": "sql-advanced-query-builder",
    "name": "Advanced SQL Query Builder",
    "category": "Database & SQL",
    "sqlMode": "query",
    "sqlGroup": "Query construction",
    "description": "Build structured SELECT templates with typed parameters",
    "status": "Available",
    "keywords": [
      "sql",
      "query construction"
    ]
  },
  {
    "id": "sql-join-builder",
    "name": "SQL JOIN Builder",
    "category": "Database & SQL",
    "sqlMode": "join",
    "sqlGroup": "Query construction",
    "description": "Build explicit table relationships",
    "status": "Available",
    "keywords": [
      "sql",
      "query construction"
    ]
  },
  {
    "id": "sql-where-builder",
    "name": "SQL WHERE Builder",
    "category": "Database & SQL",
    "sqlMode": "where",
    "sqlGroup": "Query construction",
    "description": "Build parameterised filtering conditions",
    "status": "Available",
    "keywords": [
      "sql",
      "query construction"
    ]
  },
  {
    "id": "sql-date-expression-builder",
    "name": "SQL Date Expression Builder",
    "category": "Database & SQL",
    "sqlMode": "date",
    "sqlGroup": "Query construction",
    "description": "Generate relative-date expressions",
    "status": "Available",
    "keywords": [
      "sql",
      "query construction"
    ]
  },
  {
    "id": "sql-advanced-formatter",
    "name": "Advanced SQL Formatter",
    "category": "Database & SQL",
    "sqlMode": "format",
    "sqlGroup": "Query review",
    "description": "Conservative lexical layout of supported SQL",
    "status": "Available",
    "keywords": [
      "sql",
      "query review"
    ]
  },
  {
    "id": "sql-query-explainer",
    "name": "SQL Query Explainer",
    "category": "Database & SQL",
    "sqlMode": "explain",
    "sqlGroup": "Query review",
    "description": "Describe selected lexical SQL structure",
    "status": "Available",
    "keywords": [
      "sql",
      "query review"
    ]
  },
  {
    "id": "sql-advanced-safety-checker",
    "name": "Advanced SQL Safety Checker",
    "category": "Database & SQL",
    "sqlMode": "safety",
    "sqlGroup": "Query review",
    "description": "Flag potentially risky SQL constructs",
    "status": "Available",
    "keywords": [
      "sql",
      "query review"
    ]
  },
  {
    "id": "sql-advanced-comparison",
    "name": "Advanced SQL Comparison",
    "category": "Database & SQL",
    "sqlMode": "compare",
    "sqlGroup": "Query review",
    "description": "Compare exact or horizontal-space lexical tokens",
    "status": "Available",
    "keywords": [
      "sql",
      "query review"
    ]
  },
  {
    "id": "sql-modification-preview",
    "name": "SQL Modification Preview",
    "category": "Database & SQL",
    "sqlMode": "preview",
    "sqlGroup": "Query review",
    "description": "Generate restricted T-SQL modification SELECT previews",
    "status": "Available",
    "keywords": [
      "sql",
      "query review"
    ]
  },
  {
    "id": "sql-execution-plan-viewer",
    "name": "SQL Execution Plan Viewer",
    "category": "Database & SQL",
    "sqlMode": "plan",
    "sqlGroup": "Evidence",
    "description": "Inspect selected saved SQL Server Showplan evidence",
    "status": "Available",
    "keywords": [
      "sql",
      "evidence"
    ]
  },
  {
    "id": "sql-schema-comparison",
    "name": "SQL Schema Comparison",
    "category": "Database & SQL",
    "sqlMode": "schema",
    "sqlGroup": "Evidence",
    "description": "Compare supplied structured schema snapshots",
    "status": "Available",
    "keywords": [
      "sql",
      "evidence"
    ]
  },
  {
    "id": "sql-insert-generator",
    "name": "SQL INSERT Generator",
    "category": "Database & SQL",
    "sqlMode": "insert",
    "sqlGroup": "Script generation",
    "description": "Generate typed parameterised INSERT templates",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-update-generator",
    "name": "SQL UPDATE Generator",
    "category": "Database & SQL",
    "sqlMode": "update",
    "sqlGroup": "Script generation",
    "description": "Generate bounded UPDATE templates and SELECT preview",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-in-list-generator",
    "name": "SQL IN List Generator",
    "category": "Database & SQL",
    "sqlMode": "in-list",
    "sqlGroup": "Script generation",
    "description": "Generate parameterised IN or NOT IN lists",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-table-definition-builder",
    "name": "SQL Table Definition Builder",
    "category": "Database & SQL",
    "sqlMode": "table",
    "sqlGroup": "Script generation",
    "description": "Build typed table creation templates",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-index-script-builder",
    "name": "SQL Index Script Builder",
    "category": "Database & SQL",
    "sqlMode": "index",
    "sqlGroup": "Script generation",
    "description": "Generate index definitions for supported dialects",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-stored-procedure-builder",
    "name": "SQL Stored Procedure Builder",
    "category": "Database & SQL",
    "sqlMode": "procedure",
    "sqlGroup": "Script generation",
    "description": "Create SQL Server procedure skeletons",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-transaction-builder",
    "name": "SQL Transaction Builder",
    "category": "Database & SQL",
    "sqlMode": "transaction",
    "sqlGroup": "Script generation",
    "description": "Create transaction scaffolding",
    "status": "Available",
    "keywords": [
      "sql",
      "script generation"
    ]
  },
  {
    "id": "sql-test-data-generator",
    "name": "SQL Test Data Generator",
    "category": "Database & SQL",
    "sqlMode": "test-data",
    "sqlGroup": "Development workspace",
    "description": "Create deterministic fictional records",
    "status": "Available",
    "keywords": [
      "sql",
      "development workspace"
    ]
  },
  {
    "id": "sql-query-simulator",
    "name": "SQL Query Simulator",
    "category": "Database & SQL",
    "sqlMode": "simulate",
    "sqlGroup": "Development workspace",
    "description": "Simulate structured queries on synthetic data only — no SQL execution",
    "status": "Available",
    "keywords": [
      "sql",
      "development workspace"
    ]
  },
  {
    "id": "sql-scratchpad",
    "name": "SQL Scratchpad",
    "category": "Database & SQL",
    "sqlMode": "scratchpad",
    "sqlGroup": "Development workspace",
    "description": "Keep temporary query tabs and notes",
    "status": "Available",
    "keywords": [
      "sql",
      "development workspace"
    ]
  },
  {
    "id": "sql-dialect-converter",
    "name": "SQL Dialect Converter",
    "category": "Database & SQL",
    "sqlMode": "convert",
    "sqlGroup": "Reference & conversion",
    "description": "Regenerate supported structured query templates",
    "status": "Available",
    "keywords": [
      "sql",
      "reference & conversion"
    ]
  },
  {
    "id": "sql-data-type-reference",
    "name": "SQL Data Type Reference",
    "category": "Database & SQL",
    "sqlMode": "types",
    "sqlGroup": "Reference & conversion",
    "description": "Compare selected logical type mappings",
    "status": "Available",
    "keywords": [
      "sql",
      "reference & conversion"
    ]
  },
  {
    "id": "sql-advanced-reference",
    "name": "Advanced SQL Reference & Snippets",
    "category": "Database & SQL",
    "sqlMode": "reference",
    "sqlGroup": "Reference & conversion",
    "description": "Browse curated dialect-aware SQL templates",
    "status": "Available",
    "keywords": [
      "sql",
      "reference & conversion"
    ]
  }
].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));
