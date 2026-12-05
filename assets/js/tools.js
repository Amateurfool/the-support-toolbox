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

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"advanced-log-explorer","name":"Advanced Log Explorer","logMode":"explorer","logGroup":"Import & Explorer","description":"Inspect, filter and page local log events","category":"Diagnostics","status":"Available","keywords":["log analysis","Import & Explorer","explorer"]},{"id":"log-format-inspector","name":"Log Format Inspector","logMode":"format","logGroup":"Import & Explorer","description":"Inspect a bounded sample for candidate log profiles","category":"Diagnostics","status":"Available","keywords":["log analysis","Import & Explorer","format"]},{"id":"custom-log-parser","name":"Custom Log Parser","logMode":"custom","logGroup":"Import & Explorer","description":"Preview and apply bounded numbered capture mappings","category":"Diagnostics","status":"Available","keywords":["log analysis","Import & Explorer","custom"]},{"id":"error-and-exception-analyser","name":"Error and Exception Analyser","logMode":"errors","logGroup":"Errors, Patterns & Performance","description":"Group explicit faults, codes and exception headers","category":"Diagnostics","status":"Available","keywords":["log analysis","Errors, Patterns & Performance","errors"]},{"id":"stack-trace-analyser","name":"Stack Trace Analyser","logMode":"stack","logGroup":"Errors, Patterns & Performance","description":"Inspect selected textual stack frames and signatures","category":"Diagnostics","status":"Available","keywords":["log analysis","Errors, Patterns & Performance","stack"]},{"id":"log-pattern-and-frequency-analyser","name":"Log Pattern and Frequency Analyser","logMode":"patterns","logGroup":"Errors, Patterns & Performance","description":"Count exact or optionally normalised message signatures and sequences","category":"Diagnostics","status":"Available","keywords":["log analysis","Errors, Patterns & Performance","patterns"]},{"id":"log-performance-analyser","name":"Log Performance Analyser","logMode":"performance","logGroup":"Errors, Patterns & Performance","description":"Summarise recorded durations and message timeout mentions","category":"Diagnostics","status":"Available","keywords":["log analysis","Errors, Patterns & Performance","performance"]},{"id":"log-timeline-workbench","name":"Log Timeline Workbench","logMode":"timeline","logGroup":"Timeline & Correlation","description":"Group known timestamps into activity intervals","category":"Diagnostics","status":"Available","keywords":["log analysis","Timeline & Correlation","timeline"]},{"id":"multi-log-correlation-workbench","name":"Multi-Log Correlation Workbench","logMode":"correlation","logGroup":"Timeline & Correlation","description":"Compare exact IDs or confirmed time-window candidates","category":"Diagnostics","status":"Available","keywords":["log analysis","Timeline & Correlation","correlation"]},{"id":"transaction-and-request-trace-analyser","name":"Transaction and Request Trace Analyser","logMode":"trace","logGroup":"Timeline & Correlation","description":"Inspect observed request boundaries and incomplete traces","category":"Diagnostics","status":"Available","keywords":["log analysis","Timeline & Correlation","trace"]},{"id":"log-comparison-workbench","name":"Log Comparison Workbench","logMode":"comparison","logGroup":"Comparison","description":"Compare explicitly selected source sets and time windows","category":"Diagnostics","status":"Available","keywords":["log analysis","Comparison","comparison"]},{"id":"web-server-log-analyser","name":"Web Server Log Analyser","logMode":"web","logGroup":"Specialist Inspectors","description":"Inspect selected Apache, Nginx and IIS records","category":"Diagnostics","status":"Available","keywords":["log analysis","Specialist Inspectors","web"]},{"id":"windows-event-log-inspector","name":"Windows Event Log Inspector","logMode":"windows","logGroup":"Specialist Inspectors","description":"Inspect selected Event XML and mapped CSV records","category":"Diagnostics","status":"Available","keywords":["log analysis","Specialist Inspectors","windows"]},{"id":"syslog-inspector","name":"Syslog Inspector","logMode":"syslog","logGroup":"Specialist Inspectors","description":"Inspect selected modern and legacy syslog records","category":"Diagnostics","status":"Available","keywords":["log analysis","Specialist Inspectors","syslog"]},{"id":"sql-server-log-inspector","name":"SQL Server Log Inspector","logMode":"sql-log","logGroup":"Specialist Inspectors","description":"Inspect selected textual SQL Server error logs","category":"Diagnostics","status":"Available","keywords":["log analysis","Specialist Inspectors","sql-log"]},{"id":"structured-application-log-inspector","name":"Structured Application Log Inspector","logMode":"structured","logGroup":"Specialist Inspectors","description":"Summarise mapped structured application and journal evidence","category":"Diagnostics","status":"Available","keywords":["log analysis","Specialist Inspectors","structured"]},{"id":"log-redaction-workbench","name":"Log Redaction Workbench","logMode":"redaction","logGroup":"Evidence & Reporting","description":"Mask selected patterns and literals for manual review","category":"Diagnostics","status":"Available","keywords":["log analysis","Evidence & Reporting","redaction"]},{"id":"log-investigation-manager","name":"Log Investigation Manager","logMode":"investigation","logGroup":"Evidence & Reporting","description":"Collect session-only evidence and prepare minimised snapshots","category":"Diagnostics","status":"Available","keywords":["log analysis","Evidence & Reporting","investigation"]},{"id":"synthetic-log-generator","name":"Synthetic Log Generator","logMode":"synthetic","logGroup":"Evidence & Reporting","description":"Generate deterministic fictional multi-source training logs","category":"Diagnostics","status":"Available","keywords":["log analysis","Evidence & Reporting","synthetic"]}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"windows-system-explorer","name":"Windows System Explorer","windowsGroup":"System & Hardware","windowsMode":"system","description":"Import and inspect selected operating system evidence.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","System & Hardware","system"]},{"id":"hardware-inventory-inspector","name":"Hardware Inventory Inspector","windowsGroup":"System & Hardware","windowsMode":"hardware","description":"Inspect supplied processor, memory and hardware inventories.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","System & Hardware","hardware"]},{"id":"system-resource-analyser","name":"System Resource Analyser","windowsGroup":"System & Hardware","windowsMode":"resource","description":"Analyse recorded CPU and memory samples.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","System & Hardware","resource"]},{"id":"device-and-driver-inspector","name":"Device and Driver Inspector","windowsGroup":"System & Hardware","windowsMode":"driver","description":"Inspect reported device and driver metadata.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","System & Hardware","driver"]},{"id":"windows-service-analyser","name":"Windows Service Analyser","windowsGroup":"Services & Processes","windowsMode":"service","description":"Inspect mapped service state and startup evidence.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Services & Processes","service"]},{"id":"service-dependency-explorer","name":"Service Dependency Explorer","windowsGroup":"Services & Processes","windowsMode":"dependency","description":"Review supplied dependency edges and cycles.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Services & Processes","dependency"]},{"id":"process-and-resource-explorer","name":"Process and Resource Explorer","windowsGroup":"Services & Processes","windowsMode":"process","description":"Inspect process snapshots and cumulative resource evidence.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Services & Processes","process"]},{"id":"startup-and-scheduled-task-inspector","name":"Startup and Scheduled Task Inspector","windowsGroup":"Services & Processes","windowsMode":"startup","description":"Inspect mapped startup and task metadata.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Services & Processes","startup"]},{"id":"disk-and-volume-analyser","name":"Disk and Volume Analyser","windowsGroup":"Storage & File Systems","windowsMode":"volume","description":"Compare reported volume capacity and free space.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Storage & File Systems","volume"]},{"id":"windows-path-inspector","name":"Windows Path Inspector","windowsGroup":"Storage & File Systems","windowsMode":"path","description":"Inspect Windows path syntax without resolving paths.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Storage & File Systems","path"]},{"id":"ntfs-permissions-inspector","name":"NTFS Permissions Inspector","windowsGroup":"Storage & File Systems","windowsMode":"acl","description":"Interpret selected ACL evidence without determining effective access.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Storage & File Systems","acl"]},{"id":"file-and-folder-inventory-comparison","name":"File and Folder Inventory Comparison","windowsGroup":"Storage & File Systems","windowsMode":"inventory","description":"Compare explicitly mapped inventories.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Storage & File Systems","inventory"]},{"id":"registry-file-inspector","name":"Registry File Inspector","windowsGroup":"Configuration & Security","windowsMode":"registry","description":"Inspect selected registry text evidence without applying it.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Configuration & Security","registry"]},{"id":"registry-comparison-workbench","name":"Registry Comparison Workbench","windowsGroup":"Configuration & Security","windowsMode":"registryCompare","description":"Compare selected same-view registry snapshots.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Configuration & Security","registryCompare"]},{"id":"windows-update-inspector","name":"Windows Update Inspector","windowsGroup":"Configuration & Security","windowsMode":"update","description":"Inspect reported update evidence.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Configuration & Security","update"]},{"id":"group-policy-evidence-inspector","name":"Group Policy Evidence Inspector","windowsGroup":"Configuration & Security","windowsMode":"policy","description":"Inspect mapped policy summary evidence.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Configuration & Security","policy"]},{"id":"environment-variable-workbench","name":"Environment Variable Workbench","windowsGroup":"Configuration & Security","windowsMode":"environment","description":"Inspect and compare mapped variables; values hidden by default.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Configuration & Security","environment"]},{"id":"windows-error-code-explorer","name":"Windows Error Code Explorer","windowsGroup":"Configuration & Security","windowsMode":"errorCode","description":"Convert and interpret selected 32-bit error families.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Configuration & Security","errorCode"]},{"id":"windows-command-reference","name":"Windows Command Reference","windowsGroup":"Commands & PowerShell","windowsMode":"cmd","description":"Browse fixed Windows diagnostic references.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Commands & PowerShell","cmd"]},{"id":"powershell-reference","name":"PowerShell Reference","windowsGroup":"Commands & PowerShell","windowsMode":"ps","description":"Browse fixed PowerShell references.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Commands & PowerShell","ps"]},{"id":"diagnostic-command-builder","name":"Diagnostic Command Builder","windowsGroup":"Commands & PowerShell","windowsMode":"command","description":"Select a reviewed fixed observational command.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Commands & PowerShell","command"]},{"id":"powershell-safety-inspector","name":"PowerShell Safety Inspector","windowsGroup":"Commands & PowerShell","windowsMode":"script","description":"Review selected lexical risk patterns; no safety assurance.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Commands & PowerShell","script"]},{"id":"windows-administration-tools-directory","name":"Windows Administration Tools Directory","windowsGroup":"Commands & PowerShell","windowsMode":"directory","description":"Review official external tool guidance.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Commands & PowerShell","directory"]},{"id":"windows-troubleshooting-workbench","name":"Windows Troubleshooting Workbench","windowsGroup":"Investigation & Reporting","windowsMode":"workflow","description":"Follow structured troubleshooting checklists.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Investigation & Reporting","workflow"]},{"id":"system-snapshot-comparison","name":"System Snapshot Comparison","windowsGroup":"Investigation & Reporting","windowsMode":"compare","description":"Compare selected same-schema inventories.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Investigation & Reporting","compare"]},{"id":"windows-investigation-manager","name":"Windows Investigation Manager","windowsGroup":"Investigation & Reporting","windowsMode":"investigation","description":"Prepare reviewed minimised investigation reports.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Investigation & Reporting","investigation"]},{"id":"synthetic-system-evidence-generator","name":"Synthetic System Evidence Generator","windowsGroup":"Investigation & Reporting","windowsMode":"synthetic","description":"Generate bounded fictional system evidence.","category":"Windows & System Administration","status":"Available","keywords":["windows","system administration","Investigation & Reporting","synthetic"]}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"rest-api-request-builder","name":"REST API Request Builder","apiMode":"rest","apiGroup":"Request construction","description":"Construct local HTTP request previews.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","rest"]},{"id":"request-header-builder","name":"Request Header Builder","apiMode":"headers","apiGroup":"Request construction","description":"Construct selected safe header pairs.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","headers"]},{"id":"query-parameter-builder","name":"Query Parameter Builder","apiMode":"query","apiGroup":"Request construction","description":"Build ordered query or form encoding.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","query"]},{"id":"authentication-configuration-inspector","name":"Authentication Configuration Inspector","apiMode":"auth-config","apiGroup":"Request construction","description":"Review placeholder-only authentication.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","auth-config"]},{"id":"soap-request-builder","name":"SOAP Request Builder","apiMode":"soap","apiGroup":"Request construction","description":"Build escaped fictional SOAP 1.1/1.2 envelopes.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","soap"]},{"id":"curl-command-builder","name":"cURL Command Builder","apiMode":"curl","apiGroup":"Request construction","description":"Generate review-only cURL text.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","curl"]},{"id":"powershell-rest-builder","name":"PowerShell REST Builder","apiMode":"powershell","apiGroup":"Request construction","description":"Review fixed fictional PowerShell REST templates.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","powershell"]},{"id":"webhook-payload-builder","name":"Webhook Payload Builder","apiMode":"webhook","apiGroup":"Request construction","description":"Build fictional event payloads.","category":"API & Integration","status":"Available","keywords":["api","integration","Request construction","webhook"]},{"id":"api-response-viewer","name":"API Response Viewer","apiMode":"response","apiGroup":"Response investigation","description":"Inspect supplied response metadata and local preview.","category":"API & Integration","status":"Available","keywords":["api","integration","Response investigation","response"]},{"id":"api-response-comparison","name":"API Response Comparison","apiMode":"compare-response","apiGroup":"Response investigation","description":"Compare two supplied response structures.","category":"API & Integration","status":"Available","keywords":["api","integration","Response investigation","compare-response"]},{"id":"http-status-troubleshooter","name":"HTTP Status Troubleshooter","apiMode":"http-status","apiGroup":"Response investigation","description":"Interpret selected HTTP status.","category":"API & Integration","status":"Available","keywords":["api","integration","Response investigation","http-status"]},{"id":"api-error-response-inspector","name":"API Error Response Inspector","apiMode":"error-response","apiGroup":"Response investigation","description":"Inspect selected JSON error fields.","category":"API & Integration","status":"Available","keywords":["api","integration","Response investigation","error-response"]},{"id":"api-pagination-inspector","name":"API Pagination Inspector","apiMode":"pagination","apiGroup":"Response investigation","description":"Inspect supplied pagination metadata.","category":"API & Integration","status":"Available","keywords":["api","integration","Response investigation","pagination"]},{"id":"rate-limit-and-retry-inspector","name":"Rate Limit & Retry Inspector","apiMode":"retry","apiGroup":"Response investigation","description":"Interpret supplied retry/quota evidence.","category":"API & Integration","status":"Available","keywords":["api","integration","Response investigation","retry"]},{"id":"json-schema-validator","name":"JSON Schema Validator (restricted profile)","apiMode":"json-schema","apiGroup":"Validation & contracts","description":"Validate a documented Draft 2020-12 subset.","category":"API & Integration","status":"Available","keywords":["api","integration","Validation & contracts","json-schema"]},{"id":"xml-schema-subset-checker","name":"XML Schema Subset Checker","apiMode":"xsd","apiGroup":"Validation & contracts","description":"Check restricted no-target-namespace XSD sequence.","category":"API & Integration","status":"Available","keywords":["api","integration","Validation & contracts","xsd"]},{"id":"api-data-mapping-workbench","name":"API Data Mapping Workbench","apiMode":"mapping","apiGroup":"Validation & contracts","description":"Map literal JSON field paths.","category":"API & Integration","status":"Available","keywords":["api","integration","Validation & contracts","mapping"]},{"id":"content-type-inspector","name":"Content Type Inspector","apiMode":"content-type","apiGroup":"Validation & contracts","description":"Compare declared media and body evidence.","category":"API & Integration","status":"Available","keywords":["api","integration","Validation & contracts","content-type"]},{"id":"api-contract-comparison","name":"API Contract Comparison","apiMode":"contract","apiGroup":"Validation & contracts","description":"Compare selected OpenAPI JSON metadata.","category":"API & Integration","status":"Available","keywords":["api","integration","Validation & contracts","contract"]},{"id":"openapi-viewer","name":"OpenAPI Viewer & Endpoint Catalogue","apiMode":"openapi","apiGroup":"Validation & contracts","description":"Browse selected OpenAPI 3.0/3.1 JSON metadata.","category":"API & Integration","status":"Available","keywords":["api","integration","Validation & contracts","openapi"]},{"id":"api-authentication-reference","name":"API Authentication Reference","apiMode":"auth-reference","apiGroup":"Documentation & reference","description":"Review selected authentication concepts.","category":"API & Integration","status":"Available","keywords":["api","integration","Documentation & reference","auth-reference"]},{"id":"api-and-integration-tools-directory","name":"API & Integration Tools Directory","apiMode":"directory","apiGroup":"Documentation & reference","description":"Review official external API tool guidance.","category":"API & Integration","status":"Available","keywords":["api","integration","Documentation & reference","directory"]},{"id":"mock-api-response-generator","name":"Mock API Response Generator","apiMode":"mock","apiGroup":"Simulation & investigation","description":"Generate deterministic fictional responses.","category":"API & Integration","status":"Available","keywords":["api","integration","Simulation & investigation","mock"]},{"id":"webhook-event-simulator","name":"Webhook Event Simulator","apiMode":"simulate","apiGroup":"Simulation & investigation","description":"Analyse fictional event sequence.","category":"API & Integration","status":"Available","keywords":["api","integration","Simulation & investigation","simulate"]},{"id":"api-troubleshooting-workbench","name":"API Troubleshooting Workbench","apiMode":"workflow","apiGroup":"Simulation & investigation","description":"Use guided investigation scenarios.","category":"API & Integration","status":"Available","keywords":["api","integration","Simulation & investigation","workflow"]},{"id":"integration-investigation-manager","name":"Integration Investigation Manager","apiMode":"investigation","apiGroup":"Simulation & investigation","description":"Prepare temporary notes and reviewed reports.","category":"API & Integration","status":"Available","keywords":["api","integration","Simulation & investigation","investigation"]}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat([{"id":"advanced-csv-explorer","name":"Advanced CSV Explorer","dataInvestigationMode":"explore","dataInvestigationGroup":"Exploration","description":"Filter literal text, sort typed values, page records and inspect exact cells.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Exploration","explore"]},{"id":"dataset-profiler","name":"Dataset Profiler","dataInvestigationMode":"profile","dataInvestigationGroup":"Exploration","description":"Count missing, blank, typed and distinct representations.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Exploration","profile"]},{"id":"spreadsheet-inspector","name":"Spreadsheet Inspector","dataInvestigationMode":"spreadsheet","dataInvestigationGroup":"Exploration","description":"Inspect selected XLSX and ODS workbook metadata and cached values.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Exploration","spreadsheet"]},{"id":"data-schema-inspector","name":"Data Schema Inspector","dataInvestigationMode":"schema","dataInvestigationGroup":"Exploration","description":"Inspect observed fields, types and selected XML structure.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Exploration","schema"]},{"id":"delimited-file-diagnostician","name":"Delimited File Diagnostician","dataInvestigationMode":"diagnose","dataInvestigationGroup":"Exploration","description":"Compare explicit delimiter profiles and malformed record observations.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Exploration","diagnose"]},{"id":"advanced-dataset-comparison","name":"Advanced Dataset Comparison","dataInvestigationMode":"compare","dataInvestigationGroup":"Comparison & reconciliation","description":"Compare explicit single or composite keys and mapped fields.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Comparison & reconciliation","compare"]},{"id":"duplicate-record-detector","name":"Duplicate Record Detector","dataInvestigationMode":"duplicates","dataInvestigationGroup":"Comparison & reconciliation","description":"Find exact full records or selected-key duplicate groups.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Comparison & reconciliation","duplicates"]},{"id":"data-reconciliation-workbench","name":"Data Reconciliation Workbench","dataInvestigationMode":"reconcile","dataInvestigationGroup":"Comparison & reconciliation","description":"Reconcile matched, missing and ambiguous records.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Comparison & reconciliation","reconcile"]},{"id":"field-mapping-workbench","name":"Field Mapping Workbench","dataInvestigationMode":"mapping","dataInvestigationGroup":"Comparison & reconciliation","description":"Review explicit source-to-target column mapping.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Comparison & reconciliation","mapping"]},{"id":"dataset-relationship-inspector","name":"Dataset Relationship Inspector","dataInvestigationMode":"relationship","dataInvestigationGroup":"Comparison & reconciliation","description":"Inspect parent-child keys and orphan or ambiguous records.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Comparison & reconciliation","relationship"]},{"id":"data-quality-inspector","name":"Data Quality Inspector","dataInvestigationMode":"quality","dataInvestigationGroup":"Data quality","description":"Inspect aggregate completeness and observed type counts.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Data quality","quality"]},{"id":"validation-rule-builder","name":"Validation Rule Builder","dataInvestigationMode":"validate","dataInvestigationGroup":"Data quality","description":"Build explicit supported validation rules and field constraints.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Data quality","validate"]},{"id":"data-type-validator","name":"Data Type Validator","dataInvestigationMode":"types","dataInvestigationGroup":"Data quality","description":"Check explicit text, boolean, integer, decimal or date profiles.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Data quality","types"]},{"id":"date-and-time-consistency-checker","name":"Date & Time Consistency Checker","dataInvestigationMode":"dates","dataInvestigationGroup":"Data quality","description":"Check explicit calendar and date/time formats.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Data quality","dates"]},{"id":"whitespace-and-hidden-character-inspector","name":"Whitespace & Hidden Character Inspector","dataInvestigationMode":"characters","dataInvestigationGroup":"Data quality","description":"Inspect selected invisible and control code points.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Data quality","characters"]},{"id":"file-signature-inspector","name":"File Signature Inspector","dataInvestigationMode":"signature","dataInvestigationGroup":"File investigation","description":"Inspect recognised byte-prefix observations.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","File investigation","signature"]},{"id":"hex-viewer","name":"Hex Viewer","dataInvestigationMode":"hex","dataInvestigationGroup":"File investigation","description":"Inspect bounded byte offsets and printable representation.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","File investigation","hex"]},{"id":"character-encoding-inspector","name":"Character Encoding Inspector","dataInvestigationMode":"encoding","dataInvestigationGroup":"File investigation","description":"Review BOM and explicit strict decoding indicators.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","File investigation","encoding"]},{"id":"line-ending-inspector","name":"Line Ending Inspector","dataInvestigationMode":"lines","dataInvestigationGroup":"File investigation","description":"Count physical CRLF, LF and CR line endings.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","File investigation","lines"]},{"id":"file-comparison-workbench","name":"File Comparison Workbench","dataInvestigationMode":"fileCompare","dataInvestigationGroup":"File investigation","description":"Compare local bytes, lengths and SHA-256 where available.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","File investigation","fileCompare"]},{"id":"data-transformation-builder","name":"Data Transformation Builder","dataInvestigationMode":"transform","dataInvestigationGroup":"Preparation","description":"Preview ordered allowlisted transformations on a derived dataset.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Preparation","transform"]},{"id":"data-normalisation-workbench","name":"Data Normalisation Workbench","dataInvestigationMode":"normalise","dataInvestigationGroup":"Preparation","description":"Preview explicit trim, case, newline and date transformations.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Preparation","normalise"]},{"id":"column-and-field-editor","name":"Column & Field Editor","dataInvestigationMode":"columns","dataInvestigationGroup":"Preparation","description":"Rename, select, reorder or add literal fields in a copy.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Preparation","columns"]},{"id":"dataset-split-and-merge","name":"Dataset Split & Merge","dataInvestigationMode":"splitMerge","dataInvestigationGroup":"Preparation","description":"Preview bounded row-range splits and mapped appends.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Preparation","splitMerge"]},{"id":"synthetic-data-generator","name":"Synthetic Data Generator","dataInvestigationMode":"synthetic","dataInvestigationGroup":"Preparation","description":"Generate deterministic fictional tabular evidence.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Preparation","synthetic"]},{"id":"data-investigation-workbench","name":"Data Investigation Workbench","dataInvestigationMode":"investigation","dataInvestigationGroup":"Guided investigation","description":"Manage temporary evidence, notes and reviewed report or snapshot.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Guided investigation","investigation"]},{"id":"data-import-troubleshooter","name":"Data Import Troubleshooter","dataInvestigationMode":"workflow","dataInvestigationGroup":"Guided investigation","description":"Follow 18 guided data-investigation scenarios.","category":"Data & File Tools","status":"Available","keywords":["data","investigation","Guided investigation","workflow"]}].map(t=>Object.freeze({...t,keywords:Object.freeze(t.keywords)}))));

window.toolboxRegistry=Object.freeze(window.toolboxRegistry.concat(Object.freeze({id:"support-case-workbench",name:"Support Case Workbench",category:"Service Desk",status:"Available",caseMode:true,keywords:Object.freeze(["case","investigation","evidence","incident","handover","workspace","encrypted"]),description:"Manage local investigations, reviewed evidence and optional encrypted saved cases."})));
