# Contributing

Use feature branches and pull requests. Use synthetic test data only. Keep tools accessible, dependency-light and local-first. Document limitations and test cases. Production releases require explicit approval. Contributions are subject to the repository GPL v3 licence.

## Current development controls

Accepted production: **v1.9.9-rc.1** (7 December 2026, OT48, `2d8047c2654e9ae09da7e45fa1d7ff73c7aa95c3`), published and verified on Cloudflare Pages and GitHub Pages; [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.9.9-rc.1) verified and accepted under OT51. The immediate predecessor and recovery candidate is v1.8.1-rc.1 (`b9df7e80372001a327d4990cbba183cc713f8010`); the previously accepted v1.8.0-rc.1 rollback (`6ba1313958f13e309fe976d330e2968163cff96b`) is preserved pending final designation. The v1.9.8 corrective baseline and OT33–OT40 preparation are historical. FA14 residual-risk acceptance and FA15 programme closure remain separate; no stable promotion or v2.0 development authorised. Historical sections below retain their original evidence scope.

OT24 adopts the [Documentation & Consistency Standard](docs/documentation-consistency-standard-v1.0.md). Use isolated patches, synthetic fixtures, traceable evidence and explicit owner gates. Run `node --test tests/*.test.cjs`, syntax checks and `node scripts/generate-offline-digests.cjs --check` after regenerating digests for changed cached assets. Do not alter production, dependencies, CI or providers without applicable approval.

## Historical v1.0.0-rc.1 release freeze

For v1.0.0-rc.1, limit changes to release metadata, public documentation, disclosure, distribution preparation and tests. Keep existing utility engines, preferences, help, styling and v0.9.5.1 offline maintenance fixes unchanged. Run Node.js 22 regression and syntax checks; distinguish simulated tests from actual browser verification. Do not merge to main, create a release tag or publish without explicit owner approval. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
