# Advanced SQL Workbench v1.3.0-rc.1 — final acceptance and closure

**Accepted and closed: 4 December 2026.** Owner explicitly authorised publication following eight candidate confirmations, reported 12/12 browser checks passed on each host with no outstanding or unconfirmed checks, and formally accepted v1.3.0-rc.1 as the new production baseline with all approved safeguards and limitations retained. Release remains a prerelease, not stable promotion or independent certification.

## Immutable accepted application
- [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.3.0-rc.1), application commit `d26670047330feb03f64625ddefedf284b9e4e16`, tree `2190bc2f3e4046b44533a1327d939a8ff38de62c`, [PR #24](https://github.com/Amateurfool/the-support-toolbox/pull/24). Tag and main verified at that commit immediately before documentation-only closure.
- Approved preparation head f9f66ad32be6bd35f6deadc295a1517a811824ea has identical tree.
- Accepted rollback: v1.2.0-rc.1 be29c4f5a3724f0f3376aae9da255bddf2248d2a; prior main 0cec980db07733a2b4ad979b2b69e69a71dd3aa5; prior GitHub Pages deployment 8291485271. Cloudflare dashboard/internal deployment identifier not independently accessible; exact public content verified. No rollback needed.
- Closure changes repository documentation only; no application, tests, service worker version, release tag, provider settings or runtime dependency changes.

## Verification evidence
| Gate | Result |
|---|---|
| Final owner candidate acceptance | 8/8 |
| Explicit publication approval | Received |
| Candidate regression | 428/428 |
| Candidate SQL browser | 39/39 |
| Candidate full isolated browser | 153/153 |
| Accepted baseline preflight | 48/48 assets per host; [47414641121](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47414641121) |
| PR and main regression | Passed; 47414768634, 47414875288 |
| GitHub Pages deployment | Successful; 47414869890 |
| GitHub Pages live | 60/60 assets, 142/142 browser |
| Cloudflare Pages live | 60/60 assets, 142/142 browser |
| Corrected final live verification | [47415242236](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47415242236), successful |
| Owner browser verification | 12/12 each host; [owner record](https://github.com/Amateurfool/the-support-toolbox/pull/24#issuecomment-7423420849) |
| Formal production acceptance | Explicitly received; release closed |

620 candidate + 404 final live automated + 24 owner checks = 1,048/1,048 combined checks, not unique cases or independent certification. Candidate evidence: 47405042395, 47405042391, 47405042240; repeat owner-reviewed evidence: 47405640890, 47405640872, 47405640877. Initial live run 47415071433 passed all functional checks but exited unsuccessfully because expected count was 138 instead of 142; operations-only correction f65b694217d1b26732e21d4289baa2385bc09f41 passed both hosts. No app change or retagging. Isolated historical upgrade and failed-update preservation/retry passed; production not intentionally disrupted.

## Accepted scope and governance
101 utilities (77 preserved, 24 added), eight categories, 164 help entries, 120 quick commands, 36 confirmed text routes and two structured simulator transfers, 59 cached application assets. Preserve the original utility IDs, maintenance fixes, local-first operation, privacy choices, explicit transfers and offline controls. SQL Server-first bounded review-only tools, secondary dialect templates, saved evidence, synthetic test data, session-only scratchpad. Owner-approved OT03 simulator replaces database sandbox: no database engine, actual SQL execution, live database connection, new runtime dependency, custom build or external processing. Persistent simulator warnings and report caveats required. Supported structured subset only; no validation of actual database syntax, compatibility, safety, permissions, performance, execution plans or results. No automatic migration SQL. Actual database-engine and catalogue-query compatibility unverified. Retain all approved Responsible Publication arrangements, Safe Diagnostic Operation Standard, SQL Safe Operation Standard, provider and transfer assessments, lawful basis, risk/retention records, confidential reporting and provider evidence limits. Direct Google registry and Cloudflare dashboard limitations remain; no material change to provider arrangements assumed. Independent legal, security, formal accessibility, asset provenance, wider browser, installed PWA and real-device performance assessments remain outstanding. Prior release limitations remain. No new expenditure, provider, stable release or certification authorised.

## Next priority
v1.4 Log Analysis Workbench, subject to separate scope approval. No further development initiated by closure. Separate stable v1.0.0 decision remains outstanding.
