# Responsible Publication v1.1.1-rc.2 — release readiness review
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
| Hosting/mail/controller/retention/fee | Owner checks complete; IONOS provider evidence; ICO case-specific advice; conditional provider assessments, review before approval |
| Transfers | Google prior official check, recheck before approval; Cloudflare fallback test prepared for owner adoption; no current Cloudflare DPF verification claimed; no project-initiated GitHub identifiable uploads |
| Notices/licence/rights/provenance | Revised candidate and internal review; owner approval required; independent limitations retained |
| Regression/syntax/browser | Previous commit 6bb300216dbcebf1a446b32ee9b2ee3d617e31fd: both workflows success; see release record; exact final candidate evidence pending |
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
