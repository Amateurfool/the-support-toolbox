# Responsible Publication v1.1.1-rc.2 — release readiness review

## Final disposition — accepted and closed 4 December 2026

OT01–OT10 (including OT01a) complete. Published and accepted prerelease application baseline `1925723b6de5951a6d4359fbe2a7d45a235c6a58`. See [final release closure](release-closure-v1.1.1-rc.2.md) for current acceptance, verification and residual limitations. All preparation statuses below are historical, not outstanding release gates. The stable v1.0.0 decision remains separate. No application change or new development authorised by closure.

## OT06 governance adoption — 4 December 2026

4 December 2026 — OT06 completed 7/7 by owner: Service Provider Register v1.2, International Transfer Assessment v1.2, limited Cloudflare contractual fallback, Lawful Basis Assessment v1.1 (including necessary static delivery), Publication Risk Register v1.1, retained Responsible Publication Standard and documented independent assessment limitations accepted. Approval is scoped to reviewed facts and controls, not legal certification, risk waiver or deployment approval. Google LLC official DPF participant 5780-1 indexed official record retrieved again on 4 December (search index crawled last week, corroborating alternate official indexed record crawled last month): UK Extension active, HR/non-HR, next certification 13 September 2027, Google LLC and covered wholly owned US subsidiaries. Direct live page still requires JavaScript; distinguish recent indexed official evidence from live registry verification. This supports continued covered ordinary non-HR transfer under UK adequacy, with direct live status check if available before publication and reassessment on change. Cloudflare current registry listing not independently verified; owner adopts limited UK Addendum fallback assessment only where operative and appropriate; no blanket US adequacy. No new data flows, expenditure or deployment authorised.

4 December 2026. Prepared for owner review, not release approval.

## Scope and baseline
- Accepted production main SHA ea55da4d6a9239bef57473275eff780bab31b8a8 (checked through GitHub API). Branch feature/responsible-publication-v1.1.1-rc.2; preparation input 6bb300216dbcebf1a446b32ee9b2ee3d617e31fd.
- Compare input to accepted production: 37 changed paths, no utility engine changes, expected navigation/preferences/PWA and information pages plus docs/tests. No new utility functions, no backend, no automatic execution. This amendment changes governance/notice/test content only.
- Retain 63 utilities, eight categories, 126 help entries, 82 quick-launch commands, 15 connected routes, 38 static cache assets. Existing maintenance and opt-in/objection/migration controls retained.

## Mandatory checklist for this release
| Gate | Evidence / status |
|---|---|
| Baseline, scope, dependencies, storage and permissions | Comparison checked; prior technical audits preserved; final exact commit comparison required |
| PECR purposes/choices/withdrawal/migration | Implemented and previously tested; no independent legal determination |
| Hosting/mail/controller/retention/fee | Owner checks complete; IONOS provider evidence; ICO case-specific advice; scoped provider assessments accepted 4 December |
| Transfers | Google recent indexed official record rechecked 4 December; direct live registry unavailable; Cloudflare fallback test adopted 4 December; no current Cloudflare DPF verification claimed; no project-initiated GitHub identifiable uploads |
| Notices/licence/rights/provenance | Revised candidate and internal review; owner approval required; independent limitations retained |
| Regression/syntax/browser | Reviewed candidate f137c2f69e84c85f222cf867bc57cb4bf214413c: both workflows success; exact governance-record amendment evidence pending |
| Explicit owner approval | Not granted |
| Live verification | Not performed; only after authorised deployment |

## Rollback preparation
- Preserve immutable accepted production SHA and current prerelease tag; do not rewrite existing release history. Record main SHA and Cloudflare successful deployment ID before any authorised merge.
- If live release has a blocking defect, stop acceptance; identify affected host and failure. Prefer targeted corrective commit or revert through a normal forward commit after owner authorisation, rather than force push. GitHub Pages deploy verified commit; Cloudflare use verified deployment rollback or redeploy exact corrected commit. Avoid reverting to a version that silently enables offline/history persistence without evaluating privacy implications; suspend affected service if safe rollback unavailable. Do not claim rollback completed or automatic.
- Verify both hosts, fresh and upgraded browser storage, cache activation/version and all relevant functionality after any rollback; preserve preferences as applicable. No live action taken.

## Draft prerelease description
Responsible Publication v1.1.1-rc.2 adds About and Terms/Privacy/Legal notices, explicit optional history and offline choices, preference persistence objection, legacy migration and privacy-focused governance. Existing utility workflows and GPL v3 remain. Independent security, formal accessibility, asset provenance, professional legal, real-device performance, wider browser and installed-PWA verification remain outstanding. Internal assessments and tests are not certification. Do not publish until mandatory conditions and explicit approval.

## Owner review
Review [provider register](service-provider-register.md), [transfer assessment](international-transfer-assessment.md), [lawful basis](lawful-basis-assessment.md), [risk register](publication-risk-register.md), and the About/Legal pages. Confirm Cloudflare fallback adoption and static delivery lawful basis. Recheck Google certification or use another verified applicable mechanism before release. Record exact-commit test evidence and approval separately; no publication authorised.

OT06 completed 7/7. OT07 public notice and final candidate review remains, followed by explicit OT08 authorisation only after gates resolved. Prior exact candidate workflow evidence: [{"id":47305486759,"lines":["2026-12-04T09:19:47.9506104Z # tests 265","2026-12-04T09:19:47.9507037Z # pass 265","2026-12-04T09:19:47.9507470Z # fail 0","2026-12-04T09:19:47.9508075Z # cancelled 0","2026-12-04T09:19:47.9508526Z # skipped 0"]},{"id":47305486844,"lines":["2026-12-04T09:20:23.1451625Z BROWSER ACCEPTANCE: 99/99 passed"]}].
