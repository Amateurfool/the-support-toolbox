# Responsible Publication v1.1.1-rc.2 — final acceptance and closure

**Accepted and closed: 4 December 2026.** Owner expressly accepted the published release as the new production application baseline (OT10). The release remains a GitHub prerelease, not a stable v1.0.0 release or independent certification.

## Immutable accepted application baseline
- Tag: [v1.1.1-rc.2](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.1.1-rc.2)
- Application commit: `1925723b6de5951a6d4359fbe2a7d45a235c6a58`; tree `99040a403307b5cb4d3df9efaa86b6e82cfcfa33`.
- Release evidence: [PR #22](https://github.com/Amateurfool/the-support-toolbox/pull/22). Prior rollback baseline: ea55da4d6a9239bef57473275eff780bab31b8a8; GitHub deployment 8238141591; Cloudflare deployment 871be5b4-787e-4d3c-9ff2-a50c66b77365. Do not automatically roll back privacy controls; follow the approved rollback procedure.
- Closure changes documentation only. The release tag and published application assets remain unchanged. Subsequent documentation commits on main do not change the accepted application version.

## Acceptance evidence
| Gate | Result |
|---|---|
| OT01, OT01a, OT02–OT05 | Completed on owner/provider evidence, including IONOS accepted account-specific DPA and written response; ICO case-specific advice and private correspondence retention |
| OT06 | Owner governance approval 7/7 |
| OT07 | Owner candidate acceptance 8/8 |
| OT08 | Explicit publication approval and successful publication |
| OT09 | Owner reported "Checked, all looks good"; no issues reported; individual checklist counts and device/browser specifics not supplied |
| OT10 | Explicit final acceptance received 4 December 2026 |
| Development regression | 265/265; 0 failed/skipped/cancelled; [workflow 47306446989](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47306446989) |
| Isolated Chrome | 99/99; [workflow 47306448089](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47306448089) |
| GitHub Pages production | 39/39 asset integrity, 94/94 live Chrome |
| Cloudflare Pages production | 39/39 asset integrity, 94/94 live Chrome |
| Live production evidence | [workflow 47311715428](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47311715428); 266/266 host checks, 630/630 combined development and host checks, not unique test cases or certification |

Initial Cloudflare asset verification returned HTTP 308 redirects for the two information-page index URLs. The operations-only verifier was corrected to validate exact same-origin canonical destinations and byte equality; both hosts then passed. No application fix or retagging was needed.

## Preserved governance and limitations
- Responsible Publication Standard v1.0, Service Provider Register v1.2, International Transfer Assessment v1.2 (including scoped Cloudflare contractual fallback), Lawful Basis Assessment v1.1, Publication Risk Register v1.1, Email Retention Policy v1.0 and owner privacy/security operating procedures remain adopted.
- Local-first processing, no automatic execution, explicit recent-history/offline opt-in, preference persistence objection, legacy migration, scope-isolated cache, safe-use guidance, GPL and statutory rights remain unchanged.
- 63 utilities, 8 categories, 126 help entries (including 40 glossary terms), 82 quick-launch commands, 15 connected routes and 38 cached application assets retained.
- ICO fee position is provisional and fact-specific. Google consumer Gmail suitability is supported by ICO advice for limited intended use; UK Extension status supported by recently indexed official record, direct live registry retrieval limitation retained. Cloudflare current certification not independently verified; scoped UK Addendum fallback assessment adopted, conditional on applicability and adequate safeguards. GitHub Free commercial DPA not assumed. IONOS evidence is owner/provider confirmation, not an independent audit.
- Independent professional legal review, security audit, formal accessibility assessment, asset provenance review, real-device performance benchmarking, wider cross-browser and installed-PWA testing remain outstanding. Internal tests and owner acceptance do not waive duties or certify compliance. Reassess on material change; preserve private evidence, retention reviews, rights and incident procedures.
- No additional subscriptions or expenditure authorised.

## Next development
v1.2 Advanced SQL Workbench is the next roadmap priority, subject to separate scope and implementation approval. Do not start development or expand processing as part of release closure. Use the accepted application baseline plus current governance documentation; preserve existing capabilities and controls. The separate stable v1.0.0 release decision remains outstanding.
