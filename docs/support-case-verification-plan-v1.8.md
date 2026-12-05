# v1.8 candidate verification plan and stage evidence
5 December 2026. OT01–OT03 and OT03P accepted; frozen scope preserved. No publication.

| Area | Required verification |
|---|---|
| Model/package | Strict schema, duplicate/unsafe keys, Unicode, cap and cap+1, dates/offsets/undated, evidence links, selected projection, invalid import no mutation |
| Native crypto | Fixed profile, nonextractable key, fresh IV, ciphertext only, wrong passphrase, modified metadata/ciphertext rejection, no plaintext fallback |
| IndexedDB lifecycle | Default no case write/open, explicit enable, no silent first save, reopen/lock, revision conflict, quota/denied storage, corrupted/unsupported schema, blocked withdrawal and retry, clear all, retention, capacity/latency, independent origin |
| Interface | Twelve views, all guided scenarios, case navigation and discard warning, form/review invalidation, private buffer exclusion, dashboard/filter/archive, review/export/import, failure status, no silent retention |
| Transfer | All nine approved routes, exact reviewed type, unsupported/oversize/cancel, source clear, destination manual staging, no auto save or processing |
| Integration | Registry/guide/advisory/commands and fixed cache counts, existing tests, old controller suites, both host path layouts, cache fresh/upgrade/opt-in, restrictive CSP, 404 and headers |
| Accessibility and governance | Keyboard labels/focus, narrow/zoom/reflow, forced colours and reduced motion, no new network/data flow, storage choice and privacy notices, residual risks and provider fact review |

Record exact commit and CI runs, no aggregation of superseded failures or repeat checks. Synthetic data only. Initial Node and 11/11 storage browser fixture passed on earlier development commits, test-only fixture error corrected. Integrated application browser checks in progress. Final candidate readiness, independent legal/security/formal accessibility, device performance and installed PWA limitations, OT04, OT05, actual host and owner verification remain outstanding.


## Implementation and verification checkpoint — 5 December 2026
Runtime/test candidate `311e7ab265b6857bffdc4a26f550687fd6f6b1f3` on `development/v1.8-support-case`. OT03 and OT03P separately accepted 8/8 each. Candidate inventory: 201 utilities, 10 categories, 266 help entries, 222 commands, 60 connected routes (58 text and 2 structured), 129 advisories, 113 fixed assets. All twelve views and guided pathways integrated. Native encrypted IndexedDB, temporary default, explicit opt-in and first save, revision fences, reviewed packages, scoped withdrawal and candidate privacy/legal/About updates implemented. No new runtime dependencies/providers or application external transmission intended; FD01 retained. Previous browser fixture scope and accessible-name errors corrected; prior count/version assertions updated to approved new inventory without deleting retained checks.

Exact runtime/test commit workflow observations:
- Workstation browser acceptance: [47566669910](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47566669910) — in_progress.
- Data investigation browser checks: [47566669972](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47566669972) — in_progress.
- Workbench tests: [47566669913](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47566669913) — success.
- Support case storage browser checks: [47566669939](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47566669939) — success.
- Lighter Side 404 and hardening browser checks: [47566670008](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47566670008) — success.
Node 635/635, storage browser 15/15 and integrated case browser 32/32 at successful candidate runs. No combined release total yet; repeat runs and superseded failures are not aggregate evidence. Before OT04, resolve remaining retained regressions, expand all-nine-route browser transfer and aggregate quota/failure/unknown schema/latency coverage, complete accessibility, offline upgrade and final scope/governance audit. Independent assessments, device-specific performance, actual host and owner testing remain limitations or later gates. Stage 3 closed; Stages 4–10 implemented but not formally closed; Stage 11 in progress; Stage 12 final readiness pending. OT04 not requested; no waiver or owner decision needed merely for routine verification. Main remains accepted v1.7.2-rc.1; no publication, merge, release tag, deployment or stable promotion authorised.
