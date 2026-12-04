# Networking, DNS & Domain Workbench v1.2.0-rc.1 — release readiness
4 December 2026. Unpublished release candidate; feature freeze authorised, publication prohibited without separate explicit owner approval.

## Immutable starting baseline
Accepted production v1.1.1-rc.2, application commit 1925723b6de5951a6d4359fbe2a7d45a235c6a58, main documentation head 355426103bd35a2cce73ffb574353bb5627624b7. Development dev.10 exact commit 18b2ee8377e4e0960acc3a13a9cb95768ac2ad0e: 324/324 automated, 125/125 isolated Chrome, actual TShark CSV/JSON pass (47371233509, 47371233660, 47371233433). Preserve existing 63 utilities, maintenance fixes and approved governance.

## Frozen scope
77 utilities, eight categories, 140 help entries (77 utility guides, 23 topics, 40 glossary terms), 96 quick commands, 26 explicit routes, 47 static assets, ten investigation report types, 13 external references. Class A local analysis/calculation, Class C informational guidance only. Owner accepted deferrals for direct X.509 file parsing, detailed cross-capture resource matching, additional native/localised command formats; Class B remains disabled, native execution/raw capture excluded. No new application-managed diagnostic processing provider. No feature additions during Stage 9 except necessary corrective work.

## Release gates
| Gate | Status |
|---|---|
| Feature freeze and scope | Accepted |
| Development baseline tests | Passed |
| Exact candidate Node and syntax checks | Passed — 325/325 |
| Exact candidate isolated Chrome incl. historical and current accepted upgrade | Passed — 127/127 |
| Exact candidate TShark compatibility | Passed — CSV and JSON, TShark 4.2.2 saved fixture |
| Candidate security/privacy/accessibility and documentation reconciliation | Internal scoped review completed; independent assessments outstanding |
| Owner review revised About, Terms and Privacy Notice | Accepted — OT01 |
| Owner acceptance residual risks/independent assessment limitations | Accepted — OT01 |
| Explicit publication permission | Not given — OT02 required |
| Live GitHub Pages/Cloudflare Pages post-deployment checks | Not started; only after authorised publication |
| Formal owner release acceptance | Not started |

## Residual risk and scope
Local processing is not secure erasure, encryption of snapshots, authenticity or full redaction. Diagnostic reports are unverified supplied evidence, not causal diagnoses or independent security validation. Aggregate counts and timing can be confidential. Resource tests are bounded functional fixtures, not real-device performance benchmarks. Supported native English formats only; no Windows binary runtime testing. TShark 4.2.2 fabricated saved fixture, not all versions or real networks. ICANN Lookup script-rendered, companion official docs reviewed. External tools remain subject to organisational approval. No independent legal, security, formal accessibility, asset provenance, wider browser, installed PWA or real-device performance certification. Prior provider evidence limitations, ICO position and accepted transfer fallback retained; no new certification assertion. See governance review and external tool review.

## Publication preparation
Upon explicit approval only, verify clean candidate diff and exact-commit green tests, main head unchanged, prepare release notes and rollback reference, merge approved changes and create GitHub prerelease, verify both live hosts and all 47 assets; repeat functional/offline/privacy/regression verification. Owner review and formal acceptance required before roadmap production baseline changes. No release, tag, PR merge or deployment by this document.

## Verified candidate — 4 December 2026
Application/test evidence commit `0a93ee662d736a71d043d5b6a83fcc2b54907e9c`. Node and JS syntax checks: 325/325, [run 47373664022](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47373664022). Isolated Chrome: 127/127, [run 47373664193](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47373664193). Actual TShark CSV/JSON: [run 47373663737](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47373663737). 452 combined automated/browser checks, not unique cases or certification; TShark additional. Failed-upgrade diagnostics verified exact `INVALID_RESPONSE` for intentionally unavailable `assets/js/theme.js` (HTTP 503) under both root/subdirectory paths. Accepted 38-asset cache complete, incomplete candidate cache absent, no installing/waiting worker. Retry installed full 47 assets; waited for both controlled clients to close; removed old cache on activation, retained offline consent, theme, favourites and history, and worked offline. Earlier failures were premature async test observations; explicit resolved-state polling and exact failure-message gating corrected the test, not application cache behavior. Historical upgrade coverage retained. No live host verification yet. Main remains `355426103bd35a2cce73ffb574353bb5627624b7`.

## Owner acceptance before publication
Review [About](../about/index.html), [Terms/privacy/legal](../legal/index.html), [repository privacy](../PRIVACY.md), [internal governance review](networking-governance-review-v1.2.md), [external tool review](external-diagnostic-tools-review.md), and the frozen scope/limitations above. Record explicit acceptance of revised public notices; retained governance and residual independent assessment limitations; technical candidate and preserved functionality/maintenance; and readiness for publication preparation. These confirmations do not constitute publication authorisation. Explicit publication approval is a separate gate; final live-host owner verification and production acceptance follow deployment. Documentation-only reconciliation after verified commit must retain identical application assets and test source, and receive successful final CI before publication.

## OT01 owner acceptance — 4 December 2026
Owner explicitly confirmed 9/9: revised About page; Terms, Conditions and Legal Notices; revised Privacy Notice; networking governance review; External Diagnostic Tools suitability review; frozen scope and agreed deferrals; technical verification and preservation of existing functionality; residual risks and independent assessment limitations understood and accepted; candidate accepted for publication preparation. Owner instructed: 'Proceed with publication preparation only. Do not publish until explicitly approved.' OT01 complete. This is not certification, waiver of duties or publication permission.

Documentation reconciliation commit `79af55bb8bcb5eaef87387a2305ff9d646327156` passed 325/325 automated and syntax checks ([47374205539](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47374205539)), 127/127 isolated Chrome ([47374205384](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47374205384)), and actual TShark CSV/JSON compatibility ([47374205740](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47374205740)). Comparison against `0a93ee662d736a71d043d5b6a83fcc2b54907e9c` confirms only five docs files changed. OT01 record and publication preparation are documentation-only. Final CI on the preparation commit required before any release action. See [publication plan and draft release notes](publication-plan-v1.2.0-rc.1.md). OT02 explicit publication authorisation remains locked; OT03 live owner review and OT04 formal production acceptance follow verified deployment.

## Final disposition — 4 December 2026
OT01 complete, OT02 explicitly authorised. Final preparation CI passed (325/325, 127/127, TShark CSV/JSON). Read-only preflight 39/39 accepted baseline assets each host. PR #23 merged exactly approved tree, release tag published, final live verification 48/48 assets and 114/114 Chrome each host (47376648653). Owner reported 'Tested and accepted', treated as combined OT03 live review and OT04 formal acceptance; no individual manual checklist or device counts supplied. Release closed. Earlier pending-gate wording above is historical. See [closure](release-closure-v1.2.0-rc.1.md).
