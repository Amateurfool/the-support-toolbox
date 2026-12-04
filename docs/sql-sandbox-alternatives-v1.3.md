# OT01 supplement — Alternative SQL Sandbox architecture review
Date: 4 December 2026. Status: proposed; owner decision outstanding. Supplements, does not approve or supersede, sql-sandbox-technical-approval-v1.3.md. No runtime dependency acquisition, execution code, hosting changes or publication authorised by this review.
## Decision criteria
Local-only, optional offline, no install, same behaviour on GitHub Pages and Cloudflare Pages, no new service/provider, synthetic-only, bounded resources, fail-closed operation controls, reproducible provenance, maintenance proportional to support value. SQL Server-first analysis and generation remains unchanged; no browser alternative reviewed here is the SQL Server Database Engine.
## Engine options
A. Official SQLite WASM 3.54.1 (candidate, not acquired). Genuine SQLite; documented authorizer, preparation and runtime limits; official archive ~711.81 KiB compressed. Preferred.
B. sql.js (SQLite distribution with MIT wrapper). Convenient memory/worker support; exact authorizer, interrupt, preparation tail and memory interfaces not verified. Reserve only if all original and supplemental gates demonstrably pass; separate dependency selection approval.
C. PGlite. Actual PostgreSQL WASM, ephemeral option, advertised under 3 MB gzipped; extension, filesystem and security assessment additional burden. Future specialist option, not T-SQL.
D. DuckDB WASM. Strong analytical workload fit, explicit external-access risks/restrictions, better candidate for future data investigation; no selection now.
E. AlaSQL. JS engine with file/storage integrations; independent SQL semantics and restriction mechanisms need assessment. Not selected.
F. No arbitrary SQL: structured builder preview only, with known synthetic rows and explicitly supported operations. Lowest dependency burden but not a true SQL execution sandbox; cannot be labelled a substitute for actual engine validation. Scope amendment if used in place of sandbox.
G. Real SQL Server (authorised local developer instance, VM/container, or hosted service). Genuine T-SQL validation, not supported by browser-only static architecture. Local installation outside scope, server service would introduce data transit, credential and operating obligations; no connection from Toolbox. No hosted service or installation proposed.
## Isolation alternatives and revised recommendation
1. Main thread SQLite: reject. Blocking execution and shared application context.
2. Dedicated ordinary same-origin worker: feasible for responsiveness but not independent security isolation. Worker can possess origin storage/network APIs. Page CSP does not generally govern ordinary worker script. Cloudflare supports custom response headers; do not assume equivalent controls available on GitHub Pages. Reject any unsupported claim of network confinement.
3. Prefer constrained worker bootstrapping with explicit no-egress policy on both hosts. Prototype a dedicated sandbox document with restrictive CSP and locally preloaded, verified JS/WASM assets; investigate inherited policy for blob worker (no query input until initialization complete, no runtime fetch, connect-src none where demonstrably enforced; no relaxed global unsafe-eval). Consider opaque-origin sandbox iframe without allow-same-origin, narrow message protocol and disposable worker if offline/asset loading, CSP and lifecycle can be proven. Not all combinations necessarily work on both hosts. Confirm bootstrapping and CSP with positive/negative controls, no network including same-origin after input, no persistence and no parent DOM access; test failed/cancelled initialization, message validation, stale responses and termination. Do not weaken existing site CSP/host controls to make a build work. If required isolation fails, return to owner rather than silently relax or deploy on only one host.
4. Separate hosted origin/service: stronger separation possible but introduces governance, hosting and offline complications; not recommended for initial release.
## Memory and resource review
The 4 MiB database page budget is not a total process/heap bound. Official SQLite WASM documentation says initial memory and growth depend on build and arbitrary client-provided memory is not supported by their build. Prototype must inspect exact WASM memory limits, test exhaustion, apply SQLite hard heap limit if supported and verify it, and bound JS messaging/result encoding. SQLite heap limit is not a cap on total WASM or browser process memory. If the prebuilt artifact has an unsuitable maximum, seek separate approval for a reproducible minimal custom upstream build with a demonstrably capped memory, pinned compiler and build provenance, or defer. No assumption that heap or watchdog prevents all DoS. Maintain original SQL, column, row, result byte, page and deadline limits; account for initialization separately, bound queued requests, and test maliciously complex preparation as well as execution.
## Staged execution policy
A: fresh fixed synthetic database, read-only SELECT, one statement at a time, fail-closed authorizer, no DDL/PRAGMA/extension/host function/file/network/remote access, no automatic execution. Include negative tests on attempted writes, hidden write effects, disallowed functions/tables, multiple statements and resource exhaustion.
B: only after read-only gates pass, separately verify synthetic-only INSERT/UPDATE/DELETE; bounded affected rows/database size, explicit confirmation for mutation, reset to baseline, verified atomic rollback on interruption/error or discard worker/DB if state uncertain. No live DB, raw DB import/export, arbitrary schema, user-supplied transaction scripts or persisted data. Both stages prototype only. Final integration approval requires actual evidence for both modes. If B fails, seek approval to ship read-only or defer rather than silently reduce agreed scope.
No cross-host fallback to weaker controls, no CDN, no new persistent data, no arbitrary host code. Read-only first is a sequencing change, not a final scope amendment. Existing broader review-only tools remain available. Retain previous owner governance and independent assessment limits.
## References reviewed
https://www.sqlite.org/releaselog/3_54_1.html
https://sqlite.org/download.html
https://www.sqlite.org/security.html
https://www.sqlite.org/wasm/doc/trunk/api-c-style.md
https://www.sqlite.org/wasm/doc/tip/building.md (WASM Heap Memory)
https://www.sqlite.org/c3ref/hard_heap_limit64.html
https://www.sqlite.org/limits.html
https://www.sqlite.org/wasm/doc/trunk/persistence.md
https://sql.js.org/documentation/
https://pglite.dev/docs/about
https://duckdb.org/security
https://duckdb.org/docs/stable/clients/wasm/deploying_duckdb_wasm
https://alasql.org/
https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/install/windows/support-policy-sql-server
https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy (CSP in workers)
https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe
https://developers.cloudflare.com/pages/configuration/headers/
https://github.com/orgs/community/discussions/54257 (community evidence; actual host policy must be tested)
Documentation review only. No benchmark, dependency download, checksum verification, custom build, host configuration change or runtime prototype performed. Original release preparation gate remains.
