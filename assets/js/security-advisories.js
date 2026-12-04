"use strict";
(function(root){
const notes=Object.freeze({
"advanced-log-explorer":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-format-inspector":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"custom-log-parser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"error-and-exception-analyser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"stack-trace-analyser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-pattern-and-frequency-analyser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-performance-analyser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-timeline-workbench":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"multi-log-correlation-workbench":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"transaction-and-request-trace-analyser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-comparison-workbench":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"web-server-log-analyser":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"windows-event-log-inspector":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"syslog-inspector":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"sql-server-log-inspector":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"structured-application-log-inspector":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-redaction-workbench":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"log-investigation-manager":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",
"synthetic-log-generator":"Use authorised minimised or synthetic evidence. Logs and outputs can contain secrets; analysis and redaction are limited, not a security or root-cause determination.",

  "sql-query-simulator":"Simulation only. No SQL is executed. Independently verify syntax, compatibility, permissions, performance and actual results in an authorised test database.",
  "sql-advanced-safety-checker":"Independently validate SQL safety controls; lexical findings do not establish safety.",
  "sql-advanced-query-builder":"Independently validate generated SQL and parameter bindings on the target database. No database validation.",
  "sql-execution-plan-viewer":"Use authorised minimised saved plans. Independently review interpretation; plans can include sensitive identifiers.",
  "data-redaction-tool": "Test redaction coverage independently against representative sensitive data before relying on it for disclosure control. Review every output for missed values.",
  "data-anonymisation-tool": "Independently assess re-identification risk before releasing data. This utility produces pseudonyms, not guaranteed anonymous data.",
  "password-generator": "Have the randomness, generation logic and secret-handling implementation independently security-tested before relying on generated credentials for production accounts. Use an approved password manager in the meantime.",
  "password-strength-estimator": "Independently validate any password policy or strength assessment before relying on it. This limited heuristic is not a breach check; do not enter real production passwords.",
  "hash-generator": "Independently verify the implementation against trusted test vectors or an approved hashing tool before using digests for security-critical integrity checks.",
  "hash-comparison-tool": "Independently verify security-critical integrity results using a trusted tool and an authenticated expected digest. Matching hashes do not establish publisher authenticity.",
  "text-encryption-and-decryption": "Independent cryptographic and application security testing is strongly recommended before protecting real confidential information. Use an approved encryption system until that review is complete.",
  "jwt-inspector": "Independently test token handling with an approved security tool before relying on any claims. This inspector does not verify signatures, issuers, audiences or trust. Never paste live access tokens.",
  "security-header-checker": "Arrange independent application security testing before treating header observations as evidence of protection. This offline check is not a vulnerability assessment.",
  "security-and-privacy-checklist": "Have security and privacy controls independently assessed where required. Completing this checklist is not evidence of compliance or a substitute for a security audit.",
  "sql-safety-checker": "Independently test SQL safety controls in a non-production environment before relying on these heuristic findings. A query with no flags is not necessarily safe.",
  "sql-in-clause-generator": "Independently validate generated SQL and parameterisation against the actual database dialect before production use. Do not treat generated text as an injection-prevention control.",
  "sql-query-builder": "Independently validate generated SQL, parameterisation and access controls in a non-production environment before relying on this tool in a security-sensitive workflow.",
  "regular-expression-tester": "Independently test regex isolation, timeouts and resource limits before relying on this utility to handle hostile patterns or untrusted input. A successful match does not establish regex safety.",
  "html-formatter-and-inspector": "Independently security-test any sanitisation or rendering workflow using this output. Lexical inspection is not an HTML sanitizer or XSS detector.",
  "css-formatter-and-minifier": "Independently test any security-sensitive stylesheet handling workflow. Formatting does not sanitize untrusted CSS or establish equivalent behaviour.",
  "javascript-formatter": "Independently review and test source code before executing it elsewhere. Formatting is not code sanitisation, malware detection or a security analysis.",
  "uuid-and-guid-generator": "Independently assess identifier generation before relying on it in a security-critical system. UUIDs are identifiers, not authentication secrets.",
  "git-command-builder": "Independently review and test commands and their argument handling before using them in a privileged or production workflow. This tool does not execute or authorize commands.",
  "file-inspector": "Independently verify security-critical file integrity or type checks with approved tools. File inspection and checksums do not establish that a file is safe.",
  "encoding-and-decoding": "Independently assess any security-sensitive data handling workflow. Encoding is not encryption, sanitisation or a confidentiality control.",
  "http-header-analyser": "Independently test application security and sensitive-header handling before relying on these observations. Pasted headers alone do not establish security.",
  "log-analyser": "Independently assess detection coverage before relying on these heuristic findings for security monitoring or incident response. Logs can contain secrets.",
  "xml-formatter-and-validator": "Independently test untrusted XML handling and downstream parser configuration before relying on this tool in security-sensitive workflows. Formatting and well-formedness are not security validation.",
  "dns-record-inspector": "Independently verify security-critical DNS results with approved tools and trusted resolvers. Pasted records are not authenticated DNS or DNSSEC validation."
});
const heading="Independent security testing recommended";
const intro="This utility has not undergone independent security testing. ";
const general="The Support Toolbox is a local-first preview, not an independently security-audited application. Use synthetic or authorised non-sensitive data unless your organisation has approved the tool; never enter live credentials or access tokens.";
function forTool(id){return Object.hasOwn(notes,id)?intro+notes[id]:""}
const api=Object.freeze({notes,heading,general,forTool});if(typeof module!=="undefined")module.exports=api;else root.toolboxSecurityAdvisories=api;
})(typeof window!=="undefined"?window:globalThis);
