# Windows & System Administration Workbench v1.5.0-rc.1 — final acceptance and closure

**Accepted and closed: 5 December 2026.** Explicit OT07 received. OT04 final owner acceptance 8/8 including explicit deferrals; OT05 publication approved and completed; OT06 owner browser verification 12/12 on each host, none outstanding, no reported issues. Stage 14 complete. Prerelease remains a prerelease; no stable promotion or independent certification.

## Immutable accepted application

- [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.5.0-rc.1), commit `26a0e9a22560bcaa8aee3eb11d3fd39aa7c5b117`, tree `5893bd7d36eb12add4bf6b3c64db26321456e141`, [PR #26](https://github.com/Amateurfool/the-support-toolbox/pull/26), published 5 December 2026 at 07:42:24 GMT.
- Frozen candidate `4ff9a529a7ff0b432d429a0e00107b852d342060`; preparation `9656c179671faafd9eb6c34e09471a4374c675a4` differs only in reviewed documentation; merge tree matches preparation tree.
- Prior accepted application and rollback [v1.4.0-rc.1](release-closure-v1.4.0-rc.1.md), `433c5ddb24c88d0329695b4215bc8811b6797866`; prior closure main `4a03a93dd384e4a245982fe4d7001e656582b043`. No rollback required.
- Pre-closure main `9d0149cc854e11d512c9f0959d424e60edfa01ed` differs from published tag in seven documentation files only. OT06 repeat regression 47496405921 and Pages deployment 47496404885 successful; prior documentation checkpoint regression 47495627971 and deployment 47495627509 successful. Closure updates documentation only (including correcting stale README inventory counts); no changes to application, tests, cache version, tags, providers or runtime.

## Verification

| Gate | Result |
|---|---:|
| Candidate regression and syntax | 516/516 |
| Workstation browser | 155/155 |
| SQL interface | 39/39 |
| Log parser browser | 14/14 |
| Log integrated browser | 12/12 |
| Windows isolated browser | 12/12 |
| Windows integrated browser | 14/14 |
| Candidate total | 762/762 |
| Repeat preparation CI | 6/6 workflows |
| Baseline preflight | 70/70 assets per host |
| Post-merge regression | 47495283145 success |
| GitHub Pages deployment | 47495280991 success |
| GitHub Pages live | 80/80 assets + 143/143 application browser + 12/12 log UI + 16/16 hosted log worker + 16/16 Windows integrated = 267/267 |
| Cloudflare Pages live | same suite, 267/267 |
| Owner browser | 12/12 per host, 24/24 |
| Formal acceptance | OT07 confirmed; closed |

1320/1320 combined candidate, final live and owner checks; excludes repeats and baseline preflight; not unique cases or independent certification. Evidence: [readiness](release-readiness-v1.5.0-rc.1.md), [preflight](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47495198197), [dual-host live verification](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47495382409). All 101 retained non-log/non-Windows interfaces, 19 log modes and 27 Windows modes mounted; representative functions verified, not every operation individually tested. Fresh offline operation and consent/withdrawal/re-enable verified on actual hosts. Prior-baseline upgrade/failure/retry and stalled-worker cancellation/watchdog in isolated candidate tests, not real installed-PWA upgrade verification. Synthetic evidence, not actual vendor interoperability or real-device performance benchmarks.

## Accepted scope and safeguards

147 utilities (120 retained, 27 new), nine categories, 211 help entries, 167 quick commands, 43 reviewed text routes and two structured SQL transfers, 79 cached assets, 75 targeted advisories. Preserve existing utility IDs, maintenance fixes, local-only processing, explicit review, consent/preferences, and all approved governance and safe operation standards. No SQL execution; simulator bounded synthetic model, no database engine or validation. Retain all log limitations, selected profiles, bounded disposable regex worker, temporary shared session, no native EVTX/archive/live collection, universal compatibility, causal/forensic guarantee, full redaction or secure erasure. Log initial 5 MiB/source, 15 MiB combined, five sources and 30,000 synthetic events exercised on both hosts; lower regex limits; conditional extended 20 MiB/source, 50 MiB combined, ten sources, 100,000 events unverified and not enabled.

Windows uses temporary local evidence, selected mapped CSV/TSV/JSON, English systeminfo, Registry Editor text, narrow Task Scheduler XML, nine fixed review-only commands, nine external reference entries, six workflows, seven fictional evidence profiles and minimised reports. No live OS access, execution, remote collection, elevation, configuration change, effective ACL/GPO assessment or lexical script safety guarantee. Environment concealment not encryption, comparison identity restricted to names. No secure erasure or raw recovery. Both hosts passed synthetic 2 MiB/source, 8 MiB combined, 20,000 records across four sources with excess rejection and 200-row page; eight-source design bound, other documented limits not blanket performance assurance. Ten-second total-operation watchdog best effort; destructive worker termination. Owner accepted mapped Group Policy summary only, advanced filtering/sample preview/reparse deferred, note editing and detailed record-level references deferred, cooperative cancellation and detailed progress deferred, no additional Networking/Log transfer routes. Retain three reviewed text report destinations and all approved data handling safeguards.

Retain Responsible Publication, Safe Diagnostic Operation, SQL, Log Analysis and Windows Administration Safe Operation standards; provider/transfer/lawful-basis/risk/retention arrangements, confidential reporting and prior evidence limitations. Google indexed UK Extension evidence is not direct live registry verification; Cloudflare published DPA fallback only within previously adopted limited scope where operative, not blanket adequacy; account-level evidence limitations retained. No new provider, data flow, dependency, spending or legal assurance. Independent legal, security, formal accessibility, asset provenance, native Windows/vendor/DB compatibility, wider browsers, installed-PWA and real-device performance assessments remain outstanding. No stable promotion.

## Next priority

v1.6 API & Integration Workbench, subject to separate scope approval; closure does not initiate development or authorise further expenditure or publication. v1.7 Advanced Data Investigation, v1.8 Support Case, v1.9 reserved, v2.0 Integrated Support Environment unchanged. Separate stable v1.0.0 decision remains outstanding.
