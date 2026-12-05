# API & Integration Workbench v1.6.0-rc.1 — final acceptance and closure

**Accepted and closed: 5 December 2026.** Explicit OT07 received. OT01–OT03 direction, scope and architecture accepted; OT04 8/8 final owner requirements including documented limitations and deferrals; OT05 publication approved and completed; OT06 owner verification 12/12 per host, no outstanding or unconfirmed checks, no reported issues. Stage 14 complete. Prerelease status retained; no stable promotion.

## Immutable accepted application

- [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.6.0-rc.1), commit `5296c58d9a3bcde692b2628cd78746b24cfac64d`, tree `465192647afcd462fd6c5c4c3853e2648a0d773f`, [PR #27](https://github.com/Amateurfool/the-support-toolbox/pull/27), published 5 December 2026 at 09:22:29 GMT.
- Frozen candidate `6669b6cf47563f61165ca680ed02ffff401814d9`; preparation `9b9fd2643ab2728cc028c597d0e04b904a9aa657` differs only in documentation; approved merge tree identical.
- Prior accepted application and rollback [v1.5.0-rc.1](release-closure-v1.5.0-rc.1.md), `26a0e9a22560bcaa8aee3eb11d3fd39aa7c5b117`; previous closure main `f0a2fee3c748cb953cfcc5b0fb4e2667886c06de`. Both tags verified unchanged. No rollback required.
- Pre-closure main `148cf8aaec30fb4cf1c4532328f76659bd2d2dc4` differs from published tag only in eight repository documentation files. OT06 repeat regression [47504461272](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47504461272) and Pages deployment [47504460373](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47504460373) successful. Closure changes documentation only; no application, tests, cache, tag, provider or runtime changes.

## Verification

| Gate | Result |
|---|---:|
| Candidate Node regression | 553/553 |
| Workstation browser | 157/157 |
| SQL interface | 39/39 |
| Log parser browser | 14/14 |
| Log integrated browser | 12/12 |
| Windows isolated browser | 12/12 |
| Windows integrated browser | 14/14 |
| API integrated browser | 60/60 |
| Candidate total | 861/861 |
| Repeat preparation CI | 7/7 workflows |
| Baseline preflight | 80/80 assets per host |
| Post-merge regression | 47503821524 success |
| GitHub Pages deployment | 47503820597 success |
| GitHub Pages live | 92 assets + 143 retained browser + 12 log UI + 16 log worker + 16 Windows + 60 API browser + 15 API worker = 354/354 |
| Cloudflare Pages live | same suite, 354/354 |
| Owner browser | 12/12 each host; 24/24 |
| Formal acceptance | OT07 confirmed; closed |

1593/1593 counted candidate, final live and owner checks. Excludes repeat CI and preflight, not unique cases or independent certification. Evidence: [readiness](release-readiness-v1.6.0-rc.1.md), [preflight](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47503719987), [final dual-host verification](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47503978662), [publication record](publication-plan-v1.6.0-rc.1.md). Initial operations verification used old expected v1.5 bytes; corrected on operations branch only, final exact-release asset comparison and all suites passed on both hosts. No application defect established by that harness mismatch. Synthetic headless Chrome and owner browser checks are not universal coverage, independent audit or native compatibility proof.

## Accepted scope and safeguards

173 utilities (147 retained, 26 new), ten categories, 238 help entries (173 guides, 25 topics, 40 glossary), 194 quick commands, 46 reviewed text routes and two structured SQL transfers, 101 advisories, 91 fixed cache assets. All previous utility IDs and maintenance fixes retained. Local request previews, selected response inspection, exact bounded numeric JSON, restricted Draft 2020-12 and XSD sequence profiles, selected OpenAPI JSON 3.0/3.1 metadata, literal mapping, 13 guided scenarios, synthetic mock/webhook fixtures and temporary investigation notes. No live API requests, credentials, authentication, delivery, remote refs, execution, automatic retry, backend or new provider/dependency. Existing JWT Inspector decode only. No full schema conformance, definitive contract compatibility, actual server measurement, mock server or operational guarantee.

Preserve accepted API boundaries: POSIX cURL review-only, controlled shell-argument tests rather than live execution; native Windows curl.exe and PowerShell 5.1/7.x fixed fictional templates, no supplied endpoint/body interpolation. Whole bounded Blob read, source-level provenance rather than general record-level locators/encoding/count aggregation, no general page/detail worker operation or detailed issue-category/count reporting, endpoint catalogue offset paging. Notes link to source IDs; snapshots project selected notes and source summaries, private/unselected notes and raw evidence excluded by default; restored orphan references remain unresolved and do not rebind. No secure erasure or raw recovery; secret detection incomplete. Three reviewed report text routes only. Destructive worker cancellation and best-effort ten-second watchdog; no cooperative cancellation or progress counters. Hosted worker synthetic four 2 MiB manual Blob imports, 8 MiB aggregate, over-limit and ninth-source rejection tested on both hosts; parsed document lower 1 MiB limits, other documented bounds and real-device performance limitations remain. All 26 API modes exercised at desktop/narrow widths, all three reviewed transfers, fresh opted-in offline worker, snapshot and cancellation/watchdog checks; no observed fixture marker egress/persistence, not a guarantee.

Retain approved Responsible Publication, Safe Diagnostic Operation, SQL, Log, Windows and [API safe operation](api-safe-operation-standard.md) standards. No SQL execution; simulator is bounded synthetic model not database engine or validation. All log limitations, initial synthetic 5 MiB/source, 15 MiB combined, five sources, 30,000 events and lower regex limits retained; conditional extended 20 MiB/source, 50 MiB combined, ten sources, 100,000 events unverified and not enabled. Retain Windows selected evidence, review-only templates, mapped Group Policy summaries, no live OS access/execution/effective ACL/GPO guarantee, accepted deferrals and limits. Preserve provider, transfer, lawful-basis, risk, retention, confidential reporting, storage consent and account-level evidence arrangements; Google indexed UK Extension evidence not direct live registry verification; Cloudflare DPA fallback limited to adopted scope where operative, not blanket adequacy. Independent legal, security, formal accessibility, provenance, native/vendor/DB compatibility, wider browsers, installed-PWA and real-device performance assessments remain outstanding. No new provider, data flow, spending or legal assurance.

## Next priority

v1.7 Advanced Data Investigation Workbench, subject to separate scope approval. v1.8 Support Case Workbench; v1.9 reserved; v2.0 Integrated Support Environment unchanged. Closure does not commence development, authorise expenditure or new publication. Separate stable decision outstanding.
