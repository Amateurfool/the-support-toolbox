# Development Roadmap v1.1

Updated 5 December 2026: API & Integration Workbench v1.6.0-rc.1 published, verified and formally accepted under OT07. All seven owner checkpoints complete. v1.7 Advanced Data Investigation is next, subject to separate approval.

## Current production baseline
**API & Integration Workbench v1.6.0-rc.1 — published, verified and formally accepted 5 December 2026.** Immutable application commit `5296c58d9a3bcde692b2628cd78746b24cfac64d`. Both hosts passed automated and owner checks. See [release closure](release-closure-v1.6.0-rc.1.md). Accepted rollback baseline: [Windows & System Administration Workbench v1.5.0-rc.1](release-closure-v1.5.0-rc.1.md), application commit `26a0e9a22560bcaa8aee3eb11d3fd39aa7c5b117`. Separate stable v1.0.0 decision remains outstanding; no certification or stable promotion implied.

| Version | Priority | Status |
|---|---|---|
| v1.1 | Homepage Workstation | Complete — v1.1.0-rc.1 |
| v1.1.1 | About, Legal & Transparency / Responsible Publication | Complete — v1.1.1-rc.2 |
| v1.2 | Networking, DNS & Domain Workbench | Complete — v1.2.0-rc.1, published and accepted |
| v1.3 | Advanced SQL Workbench | Complete — v1.3.0-rc.1, published and accepted |
| v1.4 | Log Analysis Workbench | Complete — v1.4.0-rc.1, published and accepted |
| v1.5 | Windows & System Administration | Complete — v1.5.0-rc.1, published, verified and accepted |
| v1.6 | API & Integration Workbench | Complete — v1.6.0-rc.1, published, verified and accepted |
| v1.7 | Advanced Data Investigation | Published and verified — OT07 pending |
| v1.8 | Support Case Workbench | Planned |
| v1.9 | Reserved | Unallocated |
| v2.0 | Integrated Support Environment | Planned |

## Development requirements
Retain the [Responsible Publication Standard](responsible-publication-standard.md), approved provider, transfer, lawful-basis and risk assessments, privacy safeguards, and existing maintenance fixes. Review material changes before implementation; separately approve scope and publication. Preserve the independent legal, security, formal accessibility, asset provenance, real-device performance, wider browser and installed-PWA assessment limitations, plus documented provider evidence limitations. Apply the [Safe Diagnostic Operation Standard](safe-diagnostic-operation-standard.md). v1.2 scope and deferrals were accepted as recorded in [development plan](networking-workbench-v1.2.md). No additional development, expenditure or publication is authorised by closure. v1.3 closed with approved simulator replacement and documented limitations. v1.4 closed by OT08 after OT05, OT06 and OT07. Retain the Log Analysis Safe Operation Standard, approved limits, conditional extended targets and outstanding vendor compatibility and independent assessment limitations. v1.5 scope, safety standard and architecture approved by OT01–OT03. Retain the [Windows safe operation standard](windows-safe-operation-standard.md) and [development plan](windows-system-administration-v1.5.md). v1.5 completed under OT07 following OT04, OT05 and OT06; retain its accepted deferrals and all documented limitations. v1.6 completed under OT07; retain the [API safe operation standard](api-safe-operation-standard.md), [architecture](api-architecture-v1.6.md), [development plan](api-integration-workbench-v1.6.md) and accepted limitations and deferrals in [closure](release-closure-v1.6.0-rc.1.md). Subsequent releases require separate scope and publication approval.

## Historical roadmap
Foundation; core workbench and SQL; data/file tools; networking/diagnostics; service desk/developer tools; calculators/security; offline support and quality review; v1.0.0-rc.1; Homepage Workstation; Responsible Publication. Earlier roadmap and release records remain available in repository history.

Historical v1.5 checkpoints (superseded by OT07 closure):

Stage 13: exact candidate `4ff9a529a7ff0b432d429a0e00107b852d342060` passed 762/762 automated checks; see [readiness](release-readiness-v1.5.0-rc.1.md). OT04 owner review pending; no publication authorised. Production unchanged.

OT04 accepted 5 December 2026. Stage 13 complete, Stage 14 preparation only. OT05 explicit publication approval required. Production remains v1.4.0-rc.1.

OT05 publication completed 5 December 2026. Both live sites at v1.5.0-rc.1; 267/267 automated live checks each. OT06 and OT07 pending. Last accepted baseline v1.4.0-rc.1 remains rollback target. No v1.6 development authorised.

OT06 accepted 5 December 2026: 12/12 owner browser checks on each host; no outstanding checks or reported issues. OT07 formal acceptance and closure remains pending; last accepted baseline v1.4.0-rc.1. No v1.6 development authorised.

OT07 accepted 5 December 2026. v1.5 formally closed; v1.5.0-rc.1 accepted baseline, v1.4.0-rc.1 rollback. v1.6 next; development not initiated. Remaining roadmap unchanged.

## v1.6 development checkpoint
OT01–OT03 accepted; implementation integrated on `development/v1.6-api-integration`. Stage 12 internal governance and QA in progress. OT04 final candidate acceptance and OT05 explicit publication remain distinct mandatory gates. Production baseline and future roadmap unchanged.

Stage 13: exact application/test candidate 6669b6cf47563f61165ca680ed02ffff401814d9, 861/861, seven workflows passed. [Release readiness](release-readiness-v1.6.0-rc.1.md). OT04 required; no publication or preparation approval yet. Production unchanged.

OT04 accepted 8/8 on 5 December 2026. Seven documentation-only CI workflows passed. Stage 14 preparation only; [publication plan](publication-plan-v1.6.0-rc.1.md). Production remains v1.5.0-rc.1, rollback for v1.6. No publication authorised.

OT05 completed 5 December 2026. Both hosts deployed v1.6.0-rc.1, 354/354 automated live checks each. OT06/OT07 pending. See [publication and verification](publication-plan-v1.6.0-rc.1.md). No v1.7 development or stable promotion authorised.

## OT06 — Owner production browser verification, 5 December 2026

Owner explicitly confirmed GitHub Pages 12/12 and Cloudflare Pages 12/12, 24/24 combined. Outstanding or unconfirmed checks: none on either host. Reported issues or observations: none. Candidate checks 861/861 and final automated live checks 354/354 per host (708/708) retained. Combined candidate, final live and owner checks: 1593/1593 counted checks, not unique cases or independent certification; excludes repeat CI and baseline preflight. Prior publication documentation-only commit 50f441b3f4da75a407df7002cde4515757e16372 passed regression CI (47504244733) and GitHub Pages build/deployment (47504244080). Release tag v1.6.0-rc.1 remains at immutable published application commit 5296c58d9a3bcde692b2628cd78746b24cfac64d, published prerelease, not draft. All approved governance arrangements, privacy safeguards, maintenance fixes, SQL simulator warnings, log analysis limitations and conditional extended capacity targets, Windows administration limitations, API integration limitations and accepted deferrals, and documented independent assessment limitations retained. No application changes, stable promotion or material scope change. OT06 accepted; OT07 formal production baseline acceptance and release closure remains mandatory. Last formally accepted rollback baseline remains v1.5.0-rc.1 until OT07. No v1.7 development authorised. Earlier pending OT06 wording is historical and superseded by this record.

## OT07 — Formal acceptance and closure, 5 December 2026

Owner explicitly accepted v1.6.0-rc.1 as the new production baseline and authorised release closure and roadmap update. OT01–OT07 complete; all 14 development stages closed. Owner verification 12/12 each host, no outstanding checks or reported issues. Candidate 861/861, live 354/354 each host, owner 24/24: 1593/1593 counted checks, excluding repeat CI and baseline preflight; not unique cases or independent certification. OT06 documentation commit 148cf8aaec30fb4cf1c4532328f76659bd2d2dc4 passed regression CI 47504461272 and Pages deployment 47504460373. Immutable accepted application 5296c58d9a3bcde692b2628cd78746b24cfac64d, tag v1.6.0-rc.1 remains a published prerelease. Previous accepted v1.5.0-rc.1 at 26a0e9a22560bcaa8aee3eb11d3fd39aa7c5b117 is the rollback target. All approved governance arrangements, privacy safeguards, maintenance fixes, SQL simulator warnings, log analysis limitations and conditional extended capacity targets, Windows administration limitations, API integration limitations and accepted deferrals, and documented independent assessment limitations retained. No application, test, cache, tag, provider or runtime changes. No stable promotion. v1.7 Advanced Data Investigation is next planned priority, not commenced or authorised by closure. See [release closure](release-closure-v1.6.0-rc.1.md). Earlier pending acceptance and development-only wording is historical and superseded by this record.

## v1.7 development checkpoint — development branch only
5 December 2026. OT01 and OT02 accepted 8/8 each; stages 1–2 closed; 27 proposed registered modes and four integrated views frozen, projected 200 utilities across ten categories; 18 scenarios. Stage 3 design prepared: [scope](advanced-data-investigation-workbench-v1.7.md), [architecture](data-investigation-architecture-v1.7.md), [safe operation](data-investigation-safe-operation-standard.md), [verification](data-investigation-verification-plan-v1.7.md). OT03 mandatory before implementation. Spreadsheet and analytical engine feasibility remain conditional; separate dependency/acquisition and material scope decisions required. No implementation, expenditure, production modification, stable promotion or publication authorised. Production and v1.7 rollback remain v1.6.0-rc.1. All earlier accepted safeguards, deferrals and limitations retained. Earlier roadmap status refers to production main, not this development branch.

OT03 accepted 8/8 on 5 December 2026. Stage 3 closed; implementation within frozen scope authorised on development branch only. Stage 4 begins with native data model/parser and conditional feasibility assessment. Separate dependency acquisition, material scope amendment, publication and stable promotion not authorised. All previous accepted safeguards retained. Routine stages proceed within approved scope, stop for material decisions and mandatory owner gates.

Stage 4 foundation checkpoint: isolated model/parser and 16 new Node tests committed at bed6a5fbcd90d26bbe9b8cda8e662347b5babd5b; 569/569 regression checks and JS syntax passed (47514147827). No UI/worker/runtime integration, spreadsheet or engine implementation yet. [Feasibility decision and evidence](data-investigation-feasibility-v1.7.md); OT03A owner decision required for DuckDB deferral or separately approved prototype. Spreadsheet native feasibility remains conditional and in scope. Stage 4 in progress; production unchanged.

## OT03A decision and OT03B proposal — 5 December 2026
Owner selected Option B, preparation of a separate DuckDB dependency and isolated prototype proposal only. [OT03B proposal](duckdb-isolated-prototype-proposal-v1.7.md) prepared; provisional official client 2.0.1 reported by upstream, exact npm distribution pin/integrity not established because direct registry metadata unavailable. OT03B architecture/metadata approval, OT03C immutable dependency acquisition approval, OT03D separate integration or deferral decision required. No package bytes acquired, prototype executed, runtime/host change or publication authorised. Native core and all frozen scope retained; spreadsheet feasibility unchanged. Stage 4 remains open; earlier OT03A pending wording superseded.

OT03B accepted 8/8 with binding owner amendment: any departure from existing security and browser-first requirements needs explicit prior approval. Metadata-only CI succeeded; [immutable candidate metadata and hold](duckdb-dependency-metadata-v1.7.md). Registry reports dev latest/next, documented 2.0.1 absent, highest plain version 1.32.0 with unresolved build provenance and exact dependency graph. OT03C not ready; no acquisition/prototype/runtime integration/hosted deployment/publication. Native work remains authorised and independent; retain frozen scope and all accepted safeguards.

5 December 2026 — Owner explicitly deferred all DuckDB development to the [future developments register, FD01](future-developments.md). OT03C/OT03D no longer pursued for v1.7; no further engine research, acquisition, prototype or integration. Prior hold superseded by formal deferral. Native 27 utilities, four views, 18 scenarios and both conditional spreadsheet profiles retained. Continue authorised implementation; browser-first/security amendment binding, no publication until explicit approval.

### Native implementation and verification checkpoint — 5 December 2026
Stages 4–11 implemented on the development branch: 27 registered native modes, four integrated views, 18 guided scenarios, 14 new local JS modules, 200 total utilities, 265 help entries, 221 quick-launch commands, 49 reviewed text routes plus two SQL structured routes, 128 advisories, 105 fixed cache assets. Restricted XLSX/ODS profiles use native decompression and bounded parsing; no third-party runtime dependency. Stage 12 governance and exact-commit regression review in progress; initial 604/604 Node regression at 445f95f8c4f1501b546e976d75614c88fba12501, prior 30/30 integrated browser check, expanded transfer and capacity/cancellation cases and workstation mount/reset checks require final confirmation. [Governance review](data-investigation-governance-review-v1.7.md). OT04 not yet requested; OT05 publication approval still mandatory. Production remains v1.6.0-rc.1.

### Stage 12 closed; Stage 13 owner gate — 5 December 2026
Frozen candidate `6169e0a04f8da9575fba08cc1d2afc7a2b96ab1b`, 980/980 counted tests across three workflows, four jobs; all required implementation stages complete, no production changes. [Release readiness and limitations](release-readiness-v1.7.0-rc.1.md). OT04 final owner acceptance pending; publication preparation only after OT04, publication only after separate OT05. FD01 remains deferred. v1.6 remains accepted baseline.

5 December 2026 — OT04 accepted; [publication plan](publication-plan-v1.7.0-rc.1.md) prepared. Repeat CI at OT04 record passed 3/3 workflows. Corrected read-only actual baseline preflight passed 92/92 each host, 184/184 (47533582417). Provider public evidence refreshed with existing qualifications retained. No production changes; OT05 explicit publication approval and final exact-head CI/configuration/mergeability checks required. Stage 13 closed; Stage 14 preparation only.

OT05 complete: v1.7.0-rc.1 published and automated live verification 419/419 on each host; [publication record](publication-plan-v1.7.0-rc.1.md). Await OT06 and OT07. Stage 14 remains open; v1.6 accepted rollback. FD01 deferred; no stable promotion or v1.8 commencement.

OT06 accepted 5 December 2026: owner 12/12 each host, no outstanding checks or issues; combined 1842/1842 counted checks. OT07 formal closure pending. [Publication and verification record](publication-plan-v1.7.0-rc.1.md). FD01 deferred; no stable promotion or v1.8 commencement.
