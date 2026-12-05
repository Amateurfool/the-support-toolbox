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
