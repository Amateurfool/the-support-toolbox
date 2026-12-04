# Networking, DNS & Domain Workbench v1.2.0-rc.1 — final acceptance and closure
**Accepted and closed: 4 December 2026.** Owner reported "Tested and accepted" following authorised publication and live verification. This is interpreted as combined OT03 live owner review and OT04 final production acceptance; individual manual checklist counts, browser/device details were not supplied. Prerelease remains a prerelease, not stable-release promotion or independent certification.

## Immutable accepted application
- [v1.2.0-rc.1 prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.2.0-rc.1)
- Application commit `be29c4f5a3724f0f3376aae9da255bddf2248d2a`, tree `95798ff7f20566db5d971e4b1650d8cf9185399e`; [PR #23](https://github.com/Amateurfool/the-support-toolbox/pull/23).
- Approved preparation commit d1e64d01c315428f23770dfe95bd63ea9eb7143b has identical tree.
- Rollback reference: accepted Responsible Publication v1.1.1-rc.2 application 1925723b6de5951a6d4359fbe2a7d45a235c6a58, pre-publication main 355426103bd35a2cce73ffb574353bb5627624b7 and GitHub Pages deployment 8288393833. Cloudflare internal deployment ID not independently accessible; prior accepted content verified byte-for-byte. No rollback needed. Preserve privacy controls and follow approved rollback plan.
- Closure is documentation only; release tag, application assets, test source and service worker version remain unchanged.

## Acceptance evidence
| Gate | Result |
|---|---|
| OT01 | 9/9 owner confirmed |
| OT02 | Explicit publication approval received |
| Final candidate automated | 325/325; [47375141977](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47375141977) |
| Final candidate isolated Chrome | 127/127; [47375142153](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47375142153) |
| TShark 4.2.2 actual CSV/JSON saved-fixture compatibility | Pass; [47375142367](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47375142367) |
| Accepted baseline preflight | 39/39 per host; [47375777185](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47375777185) |
| PR and merged-main automated regression | Pass; 47375937445 and 47376068529 |
| GitHub Pages live | 48/48 assets, 114/114 Chrome |
| Cloudflare Pages live | 48/48 assets, 114/114 Chrome |
| Corrected live evidence | [47376648653](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47376648653) |
| OT03/OT04 | Owner "Tested and accepted"; accepted baseline and closure |

452/452 pre-publication candidate checks and 324/324 final live checks = 776/776 combined, not unique cases; TShark and prior preflight additional. Initial live browser runs 113/114 per host (47376232786): final security assertion accessed a page previously closed by cache-reenable test. Corrected operations-only harness b1a0bf715b22c278b517f13854bbebee88df1504 retains replacement page and monitors entire context. Repeat passed all checks; no app changes, retagging or rollback. Isolated accepted-baseline upgrade failure/retry tests passed; production not intentionally disrupted.

## Preserved scope and governance
77 utilities, 8 categories, 140 help entries, 96 quick commands, 26 connected routes, 47 offline assets, 13 reviewed external references, ten structured investigation formats. Class A local processing, Class C external guidance; Class B disabled, Class D excluded. Native execution/Python companions, live packet capture and raw PCAP not included; direct certificate parsing, detailed cross-capture matching and broader native/localised formats deferred by owner approval. Safe Diagnostic Operation Standard v1.0 and all previously adopted Responsible Publication arrangements retained, including provider, transfer, lawful-basis, risk and retention assessments, reporting routes, offline/history consent, maintenance, and provider evidence limitations. Aggregate reports may be sensitive; no authenticity, encryption, secure erasure or full redaction claim. Independent legal, security, formal accessibility, asset provenance, wider browser, installed PWA and real-device performance assessments remain outstanding, along with actual Windows runtime and wider TShark compatibility. ICO position remains provisional/fact-specific; reassess material changes. No new provider or expenditure authorised.

## Next priority
v1.3 Advanced SQL Workbench (full prior scope retained), subject to separate scope and implementation approval. No development initiated by closure. Separate stable v1.0.0 publication decision remains outstanding.
