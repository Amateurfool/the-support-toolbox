# Log Analysis Workbench v1.4.0-rc.1 — final acceptance and closure

**Accepted and closed: 4 December 2026.** OT08 explicitly received: formally accept the release as the new production baseline, close the release, retain all approved governance arrangements, privacy safeguards, maintenance fixes, SQL simulator warnings, log analysis limitations, conditional extended capacity targets and documented independent assessment limitations, and update the roadmap. OT05 final owner acceptance 8/8; OT06 publication approved; OT07 owner browser verification 12/12 on each host, no outstanding checks or reported issues. Prerelease status unchanged; no stable promotion or independent certification.

## Immutable accepted application

- [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.4.0-rc.1), commit `433c5ddb24c88d0329695b4215bc8811b6797866`, tree `4ee9ccae75eacb8fdf5d555a8ee2b63330d1763a`, [PR #25](https://github.com/Amateurfool/the-support-toolbox/pull/25). Published 4 December 2026 at 22:32:14 GMT.
- Verified candidate b636c198090b405cd558ceed17358dab6e26f271; approved preparation dd7d3398c057cdd616edb9a05418cdf9573482a2 differs only in repository documentation. Merge tree matches preparation tree.
- Prior accepted application / rollback v1.3.0-rc.1 d26670047330feb03f64625ddefedf284b9e4e16, prior closure main 49992a08bff7d3325792d7e417ca355dc5c44971. No rollback required.
- Main before closure f2e42fb27f0fc1be62a3acd00359b9696bd36451 differs from tag only in repository documentation. OT07 repeat regression 47441092453 passed; documentation-only Pages build 47441091921 last observed waiting. Earlier publication-record regression 47439357848 and Pages deployment 47439355299 succeeded. Closure changes documentation only; no application/test/cache version/tag/provider/runtime changes.

## Verification

| Gate | Result |
|---|---:|
| Candidate regression and syntax | 491/491 |
| Full isolated application browser | 155/155 |
| SQL interface browser | 39/39 |
| Isolated log worker browser | 14/14 |
| Integrated log UI browser | 12/12 |
| Candidate total | 711/711 |
| Accepted baseline preflight | 60/60 assets on each host |
| Post-merge regression | 47438810742 success |
| GitHub Pages publication | 47438808689 success |
| GitHub Pages live | 70/70 assets + 143/143 application browser + 12/12 log UI + 16/16 hosted worker = 241/241 |
| Cloudflare Pages live | 70/70 assets + 143/143 application browser + 12/12 log UI + 16/16 hosted worker = 241/241 |
| Owner browser | 12/12 each, 24/24 |
| Formal acceptance | OT08 confirmed; closed |

1,217/1,217 combined candidate, final live and owner checks; excludes repeats and preflight; not unique cases or independent certification. Evidence: [preflight](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47438643718), [live verification](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47439003713), [readiness and detailed candidate evidence](release-readiness-v1.4.0-rc.1.md). All five repeat preparation workflows succeeded. Full live verification included all 101 previous tool interfaces, all 19 new mode views, selected functional workflows, fresh cache/offline/withdrawal/re-enable, shared session, isolated regex timeout and synthetic capacity. Historical and previous-baseline upgrade/failure/retry passed isolated testing, not real installed-PWA upgrade verification. Not every operation of each utility individually live tested. No reported failures.

## Accepted scope and safeguards

120 utilities (101 preserved, 19 additional), eight categories, 183 help entries, 139 quick commands, 40 reviewed text transfers and two retained structured SQL transfers, 69 cached assets, 48 targeted advisories. Preserve existing utility IDs, functionality and maintenance fixes, consent/preference controls, local-only processing, explicit review, governance and safety standards. SQL simulator remains bounded synthetic model, no actual SQL execution, database engine or validation, persistent interface/export warnings. Log Analysis Workbench uses temporary shared local session, selected parser profiles, bounded disposable regex worker, descriptive analysis and explicit reviewed transfers. No native EVTX/archive/live collection, universal compatibility, forensic or causal guarantee, complete redaction, automatic recovery or secure erasure. Standard minimised snapshots omit raw logs and private notes. Total-operation watchdog, not separate inactivity watchdog; decoded chunks joined in memory. Initial 5 MiB/source, 15 MiB combined, five sources and 30,000 events exercised on both hosts using synthetic records; lower regex limits. Extended 20 MiB/source, 50 MiB combined, ten sources and 100,000 events conditional, unverified, not enabled by closure. Individual CI timing observations not guaranteed performance.

Retain Responsible Publication Standard, Safe Diagnostic Operation Standard, SQL and Log Analysis Safe Operation Standards, approved provider/transfer/lawful basis/risk/retention arrangements, confidential reporting and provider evidence qualifications. Direct live Google registry verification and account-level Cloudflare dashboard/contract verification remain unavailable; retain previously adopted limited contractual fallback where operative, not blanket adequacy. No new provider, data flow, runtime dependency, spending or legal assurance. Independent legal, security, formal accessibility, asset provenance, actual vendor log and database compatibility, wider browsers, installed-PWA and real-device performance assessments outstanding. Prior limitations remain. No stable promotion.

## Next priority

v1.5 Windows & System Administration Workbench, subject to separate scope approval; no development initiated by closure. v1.6 API & Integration, v1.7 Advanced Data Investigation, v1.8 Support Case, v1.9 reserved, v2.0 Integrated Support Environment unchanged. Separate stable v1.0.0 decision remains outstanding.
