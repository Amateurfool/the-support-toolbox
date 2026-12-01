# v1.0.0-rc.1 — release preparation

Status: unpublished development candidate; explicit approval required before production publication.

## Baseline and scope

Accepted main: `ceabfddb32efc9d36fd96966a0a51eb124d94b46`, v0.9.8 Sitewide Quality Audit. Recorded baseline: 236/236 automated tests and 124/124 user-reported browser checks on each host. Inventory: 63 utilities, eight categories, 126 help entries (including 40 glossary terms), 82 commands, 15 Connected Workbench routes and 35 static cached assets. Feature freeze applies. Release branch: `release/v1.0.0-rc.1`.

## Seven preparation stages

1. Align version in index.html, sw.js and offline-ui.js; update matching test fixtures and exact HTML marker. Preserve manifest ID, scope, cache allowlist, strict canonical fetch and lifecycle.
2. Public README, guide links, historical changelog and roadmap; document getting started, self-hosting and limitations.
3. Retain GPLv3 text without alteration; provide copyright and attribution notice. No new dependencies or branding. Maintainer to confirm asset provenance and rights before distribution.
4. Publish-ready privacy and security disclosures in repository, retain in-app advisories and unaudited status. Check private vulnerability reporting availability before public release.
5. Prepare release notes, candidate and final release gate, rollback instructions. No tag, release or production merge before approval.
6. Run all regression and syntax tests for exact candidate commit and record evidence. Browser testing requires real browser sessions, separate from automated harnesses.
7. Review diff, evidence, open risks and approval state. The candidate and final release require separate decisions.

## Draft GitHub prerelease notes (do not publish)

**The Support Toolbox v1.0.0-rc.1 — Release Candidate**

A feature-frozen release candidate of the local-first technical support workspace. Includes 63 operational utilities, searchable integrated help and glossary, workspace personalisation, Quick launch, Connected Workbench and optional offline/PWA operation. This candidate updates release metadata and public documentation without new processing features. Existing v0.9.5.1 offline maintenance fixes and v0.9.8 quality corrections are retained. Review the [README](../README.md), [privacy disclosure](../PRIVACY.md), [security policy](../SECURITY.md), [licence](../LICENSE) and [offline guide](offline-guide.md).

Use synthetic or authorised non-sensitive data unless approved by your organisation; never enter live credentials or access tokens. Independent security auditing, formal accessibility assessment and real-device performance benchmarking remain outstanding. No independent certification or WCAG conformance is claimed.

## Distribution gates

- Verify latest main and candidate ancestry; compare exact tree and inspect successful CI run for that candidate.
- Confirm licensing/branding provenance, release notes, vulnerability reporting route and hosting settings. Verify that no preview deployment is being mistaken for production.
- On explicit candidate publication approval only: merge approved candidate, verify production tree matches tested tree, use tag `v1.0.0-rc.1` for the approved commit and mark GitHub release as prerelease if authorised. GitHub generates source archives from tags; do not provide untested binary packages. Verify GitHub Pages and Cloudflare Pages.
- Run prior 124-check browser matrix on each production host plus candidate-specific checks (version, documentation, upgrade from v0.9.8, 35 assets, failure recovery, preferences, PWA). Record actual results, platform/browser and limitations.
- Only after acceptance and separate approval prepare final v1.0.0 with fresh version consistency and testing, then tag/release as stable. No certification claims.

## Recovery and rollback

If production deployment fails, stop further publication. Preserve the last accepted production commit and its records. Inspect both hosting deployments and identify affected version. A failed worker installation should leave the prior active cache untouched. Do not force worker activation or clear all site data. If a rollback is approved, restore accepted application content through the normal repository workflow with a new maintenance cache version and matching marker if needed to replace a bad active snapshot. Verify both hosts, preference preservation and offline recovery. Never force-push main or silently overwrite a release tag.

## Outstanding evidence and risks

- Fresh candidate automated checks and actual browser acceptance have not yet been recorded in this file.
- Independent security audit, formal accessibility assessment, real-device performance benchmarking outstanding.
- Confirm branding provenance and private reporting availability with maintainer; no new licence or asset rights are asserted.
- Hosting may have provider-managed preview builds; production publication remains prohibited until explicit approval.
- Browser APIs, extensions, storage eviction and mixed asset deployment risks remain as described in existing guides.
