# Connected Workbench — source-derived inventory

Historical v1.9.8 cumulative corrective source inventory, retained as the source-derived route reference for the published v1.9.9-rc.1 release. All 58 text routes below derived from tools.js and connected.js; source/target/field/limit correspondence only, not real-route delivery evidence. Limits are UTF-16 code units. CR/CRLF refusal applies in the accepted v1.9.9-rc.1 release. Targeted integrated and representative actual-host transfers passed; exhaustive pair coverage remains outstanding. Confirmed transfer clears source; save an authorised copy first if needed.

| Source | Destination | Field | Maximum |
|---|---|---|---:|
| SQL Formatter (`sql-formatter`) | SQL Safety Checker (`sql-safety-checker`) | Input | 500000 |
| JSON Formatter and Validator (`json-formatter-and-validator`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| CSV Viewer (`csv-viewer`) | Data Format Converter (`data-format-converter`) | Input (JSON source, CSV output initially) | 1000000 |
| CSV Viewer (`csv-viewer`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Log Analyser (`log-analyser`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Data Redaction Tool (`data-redaction-tool`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| SQL Query Builder (`sql-query-builder`) | SQL Formatter (`sql-formatter`) | Input | 500000 |
| SQL Query Builder (`sql-query-builder`) | SQL Safety Checker (`sql-safety-checker`) | Input | 500000 |
| Data Format Converter (`data-format-converter`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| List and Data Cleaner (`list-and-data-cleaner`) | SQL IN Clause Generator (`sql-in-clause-generator`) | Input (text values, one per line initially) | 500000 |
| List and Data Cleaner (`list-and-data-cleaner`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| DNS Record Inspector (`dns-record-inspector`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| HTTP Header Analyser (`http-header-analyser`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| System Information Analyser (`system-information-analyser`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Data Anonymisation Tool (`data-anonymisation-tool`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Website Connectivity Workbench (`website-connectivity-workbench`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| DNS Resolver Comparison (`dns-resolver-comparison`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| Email DNS Inspector (`email-dns-inspector`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| DNS Delegation Inspector (`dns-delegation-inspector`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| Domain Registration Evidence Inspector (`domain-registration-evidence-inspector`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| HTTP Cache Evidence Inspector (`http-cache-evidence-inspector`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| TLS Certificate Evidence Inspector (`tls-certificate-evidence-inspector`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| Network Latency Comparison (`network-latency-comparison`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| HAR Timeline Workbench (`har-timeline-workbench`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| Packet Export Evidence Inspector (`packet-export-evidence-inspector`) | Network Investigation Manager (`network-investigation-manager`) | Reviewed evidence JSON (manual addition) | 200000 |
| Network Investigation Manager (`network-investigation-manager`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Network Investigation Manager (`network-investigation-manager`) | Support Case Workbench (`support-case-workbench`) | Temporary evidence review staging (manual addition) | 50000 |
| Advanced SQL Query Builder (`sql-advanced-query-builder`) | Advanced SQL Formatter (`sql-advanced-formatter`) | SQL input; choose matching dialect | 500000 |
| Advanced SQL Query Builder (`sql-advanced-query-builder`) | SQL Query Explainer (`sql-query-explainer`) | SQL input; choose matching dialect | 500000 |
| Advanced SQL Query Builder (`sql-advanced-query-builder`) | Advanced SQL Safety Checker (`sql-advanced-safety-checker`) | SQL input; choose matching dialect | 500000 |
| Advanced SQL Query Builder (`sql-advanced-query-builder`) | SQL Scratchpad (`sql-scratchpad`) | Scratchpad SQL; choose matching dialect | 100000 |
| Advanced SQL Formatter (`sql-advanced-formatter`) | SQL Query Explainer (`sql-query-explainer`) | SQL input; choose matching dialect | 500000 |
| Advanced SQL Formatter (`sql-advanced-formatter`) | Advanced SQL Safety Checker (`sql-advanced-safety-checker`) | SQL input; choose matching dialect | 500000 |
| Advanced SQL Formatter (`sql-advanced-formatter`) | SQL Scratchpad (`sql-scratchpad`) | Scratchpad SQL; choose matching dialect | 100000 |
| SQL Modification Preview (`sql-modification-preview`) | Advanced SQL Safety Checker (`sql-advanced-safety-checker`) | SQL input; choose matching dialect | 500000 |
| SQL Scratchpad (`sql-scratchpad`) | Advanced SQL Formatter (`sql-advanced-formatter`) | SQL input; choose matching dialect | 500000 |
| SQL Scratchpad (`sql-scratchpad`) | Advanced SQL Safety Checker (`sql-advanced-safety-checker`) | SQL input; choose matching dialect | 500000 |
| Log Redaction Workbench (`log-redaction-workbench`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Log Investigation Manager (`log-investigation-manager`) | Log Redaction Workbench (`log-redaction-workbench`) | Text to redact | 100000 |
| Log Investigation Manager (`log-investigation-manager`) | Incident Report Builder (`incident-report-builder`) | Investigation | 50000 |
| Log Investigation Manager (`log-investigation-manager`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Log Investigation Manager (`log-investigation-manager`) | Support Case Workbench (`support-case-workbench`) | Temporary evidence review staging (manual addition) | 50000 |
| Windows Investigation Manager (`windows-investigation-manager`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Windows Investigation Manager (`windows-investigation-manager`) | Incident Report Builder (`incident-report-builder`) | Investigation | 50000 |
| Windows Investigation Manager (`windows-investigation-manager`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Windows Investigation Manager (`windows-investigation-manager`) | Support Case Workbench (`support-case-workbench`) | Temporary evidence review staging (manual addition) | 50000 |
| Integration Investigation Manager (`integration-investigation-manager`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Integration Investigation Manager (`integration-investigation-manager`) | Incident Report Builder (`incident-report-builder`) | Investigation | 50000 |
| Integration Investigation Manager (`integration-investigation-manager`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Integration Investigation Manager (`integration-investigation-manager`) | Support Case Workbench (`support-case-workbench`) | Temporary evidence review staging (manual addition) | 50000 |
| Data Investigation Workbench (`data-investigation-workbench`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Data Investigation Workbench (`data-investigation-workbench`) | Incident Report Builder (`incident-report-builder`) | Investigation | 50000 |
| Data Investigation Workbench (`data-investigation-workbench`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Data Investigation Workbench (`data-investigation-workbench`) | Support Case Workbench (`support-case-workbench`) | Temporary evidence review staging (manual addition) | 50000 |
| Support Case Workbench (`support-case-workbench`) | Data Redaction Tool (`data-redaction-tool`) | Original text | 100000 |
| Support Case Workbench (`support-case-workbench`) | Incident Report Builder (`incident-report-builder`) | Investigation | 50000 |
| Support Case Workbench (`support-case-workbench`) | Escalation and Handover Builder (`escalation-and-handover-builder`) | Investigation and evidence | 50000 |
| Support Case Workbench (`support-case-workbench`) | Knowledge Base Article Builder (`knowledge-base-article-builder`) | References / review date | 50000 |

Two separate structured transfers: Advanced SQL Query Builder and Test Data Generator to SQL Query Simulator. Only validated definitions; no automatic simulation or raw SQL execution. See [Connected Workbench guide](connected-guide.md).
