# Connected Workbench

Accepted production: **v1.9.9-rc.1** (7 December 2026, OT48, `2d8047c2654e9ae09da7e45fa1d7ff73c7aa95c3`), published and verified on Cloudflare Pages and GitHub Pages; [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.9.9-rc.1) verified and accepted under OT51. The immediate predecessor and recovery candidate is v1.8.1-rc.1 (`b9df7e80372001a327d4990cbba183cc713f8010`); the previously accepted v1.8.0-rc.1 rollback (`6ba1313958f13e309fe976d330e2968163cff96b`) is preserved pending final designation. The v1.9.8 corrective baseline and OT33–OT40 preparation are historical. FA14 residual-risk acceptance and FA15 programme closure remain separate; no stable promotion or v2.0 development authorised. Historical sections below retain their original evidence scope.

Current allowlist: 58 text and two structured routes. See [source-derived route inventory](connected-route-inventory-v1.9.8.md). The historical examples below are not an exhaustive current list.

The original 15 routes and all existing utilities are retained. The transfer panel is shown only beneath supported utility workbenches; it is not a new utility or homepage card.

## Supported transfers

| Source | Destinations |
|---|---|
| SQL Query Builder | SQL Formatter; SQL Safety Checker |
| SQL Formatter | SQL Safety Checker |
| List and Data Cleaner | SQL IN Clause Generator; Data Redaction Tool |
| CSV Viewer | Data Format Converter; Data Redaction Tool |
| Data Format Converter | Data Redaction Tool |
| JSON Formatter and Validator | Data Redaction Tool |
| Log Analyser | Data Redaction Tool |
| System Information Analyser | Data Redaction Tool |
| HTTP Header Analyser | Data Redaction Tool |
| DNS Record Inspector | Data Redaction Tool |
| Data Redaction Tool | Escalation and Handover Builder |
| Data Anonymisation Tool | Escalation and Handover Builder |
| Website Connectivity Workbench; HAR Timeline Workbench; Packet Export Evidence Inspector; Network Latency Comparison | Network Investigation Manager |
| DNS Resolver Comparison; Email DNS Inspector; DNS Delegation Inspector; Domain Registration Evidence Inspector; TLS Certificate Evidence Inspector; HTTP Cache Evidence Inspector | Network Investigation Manager |
| Network Investigation Manager | Escalation and Handover Builder (review required; compact handover) |

## Operation

Process and review the source output. Choose a destination, select Send output to… and confirm the browser prompt, which identifies the destination field and character count but contains no payload. Cancel leaves the source untouched. The destination opens in its own category with a fresh input, output blank and no automatic processing. Its existing instructions, controls and security warnings remain. Back returns to the destination category, not the discarded source.

The transfer uses the displayed text output, not the original input or a structured object. CSV Viewer produces JSON records, so the converter starts with JSON source and CSV target. The IN clause tool starts with text values and new-line delimiter; review its options. Escalation receives text in Investigation and evidence, leaving other fields empty. Redaction receives Original text. SQL tools receive Input. Review actual destination input and options; processing may still fail because of format constraints or semantics.

## Security and limitations

The 58 directional text routes are allowlisted, not inferred from arbitrary content. Empty, unsupported and oversized transfers are rejected before confirmation. Limits in UTF-16 code units: 50,000 for escalation evidence, 100,000 for redaction, 200,000 for investigation, 500,000 for SQL destinations and 1,000,000 for the converter. Changed output is rejected; receiving fields must be empty and preserve the literal text. No truncation or automatic execution. Redaction is incomplete and pseudonymisation is not guaranteed anonymisation; manually review results before sharing.

No transfer payload is deliberately persisted in local storage, session storage, URLs, clipboard, files, logs or network requests. Only existing preference identifiers may be retained. Data passes synchronously between mounted controllers and is discarded from source fields on confirmed navigation; no transfer queue or history. Before confirming, save or export an authorised copy if needed. In accepted v1.9.9-rc.1, CR or CRLF text is refused before source clearance because the receiving text fields cannot preserve it exactly; explicitly prepare and review LF text if appropriate. If delivery fails after navigation, the source is already cleared and no recoverable copy is kept. The browser, extensions and OS may retain memory; JavaScript cannot guarantee secure erasure. Password generation/assessment, encryption/decryption, JWT inspection, hashes and other unlisted sources have no transfer controls. This does not guarantee that supported output is free of secrets. Independent security testing is recommended before sensitive use; never enter live credentials or tokens.

Automated policy tests, controller tests and simulated app navigation tests do not replace real browser acceptance or an independent audit.

The investigation manager accepts the ten listed report shapes only, reconstructs allowlisted metrics and requires manual addition. The reviewed compact handover can be sent to escalation subject to the unchanged 50,000-character limit. It includes selected metrics for every evidence item; full details are retained in the separately reviewed restorable snapshot. Source clearance and session-only processing still apply. Explicit snapshots contain minimised evidence, not private context; no automatic recovery.

## Advanced SQL connections
Advanced Query Builder → Advanced Formatter, Explainer, Safety Checker, Scratchpad; Advanced Formatter → Explainer, Safety Checker, Scratchpad; Scratchpad → Advanced Formatter, Safety Checker; Modification Preview → Advanced Safety Checker. These ten additional text routes preserve explicit confirmation and manual processing. Retain parameter definitions separately or export a review bundle, and select the correct destination dialect. Two additional structured transfers (Advanced Query Builder and Test Data Generator → SQL Query Simulator) carry only validated definitions after confirmation, clear the source and never automatically simulate. Unsupported structured operations are refused; no raw SQL or simulation-report execution path. Simulator reports are not routed to SQL-only destinations.

## Log Analysis Workbench
Log Investigation Manager → Log Redaction Workbench, Incident Report Builder (Investigation field), Escalation and Handover Builder. Log Redaction Workbench → Escalation and Handover Builder. Exact preview review required; external transfer clears entire investigation. Internal mode switching shares session instead of raw bulk transfer; bookmark an event in Explorer and use the generated ID in the manager. Synthetic import is explicit. No raw automatic transfer or persistent queue.

## API & Integration Workbench v1.6 development
Integration Investigation Manager → Data Redaction Tool, Incident Report Builder (Investigation field), Escalation and Handover Builder. Only the exact reviewed minimised text report is transferable. No raw request, source body, private note, command or JSON snapshot transfer. Internal API mode switching retains the mounted temporary session; confirmed external transfer clears it. Existing destination limits and confirmation retained. Total 46 text and two structured routes; previous counts are historical. The preceding v1.6 introduction is historical; representative integrated and actual-host transfer verification is recorded for v1.9.9-rc.1.

## Historical v1.8 Support Case Workbench route introduction

Five new inbound: Network Investigation Manager compact handover; Log Investigation Manager explicit case evidence summary (not JSON snapshot or redacted raw logs); Windows Investigation Manager reviewed human-readable report (not snapshot); Integration Investigation Manager reviewed transferable report; Data Investigation Workbench reviewed text report. Exact reviewed content up to 50,000 code units, transferred to empty temporary staging. Source clears; select/create case and explicitly enter a minimised evidence summary, no automatic add or save. Four outbound: Data Redaction Tool Original text (100,000); Incident Report Builder Investigation (50,000); Escalation and Handover Builder Investigation and evidence (50,000); Knowledge Base Article Builder References (50,000, reviewed knowledge capture only). No transfer of JSON case packages, raw diagnostic evidence or private notes. Confirmed departure clears the temporary case session and locks the encrypted workspace; previously saved records remain. Export or save first; no queue, no automatic destination processing. SQL/bug workflows manual, 58 text and 2 structured routes total. Existing paths retained; historical v1.8 verification is recorded in [release closure](release-closure-v1.8.0-rc.1.md). Representative integrated route and actual-host transfer verification passed; exhaustive pair and journey coverage remains outstanding.
