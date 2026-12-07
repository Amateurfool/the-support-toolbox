# Contributing

Use feature branches and pull requests. Use synthetic test data only. Keep tools accessible, dependency-light and local-first. Document limitations and test cases. Production releases require explicit approval. Contributions are subject to the repository GPL v3 licence.

## Current development controls

Accepted production: **v1.8.1-rc.1** (6 December 2026, `b9df7e80372001a327d4990cbba183cc713f8010`); accepted rollback: **v1.8.0-rc.1** (`6ba1313958f13e309fe976d330e2968163cff96b`). The accepted corrective development baseline is v1.9.8-rc.1 (`2afb0507d92fc854aa9ce51010929fcfd623240c`, OT30). OT33 authorises preparation and verification of the unpublished final assurance candidate v1.9.9-rc.1; it is not approved for publication. Historical sections below describe their respective releases, not current status.

OT24 adopts the [Documentation & Consistency Standard](docs/documentation-consistency-standard-v1.0.md). Use isolated patches, synthetic fixtures, traceable evidence and explicit owner gates. Run `node --test tests/*.test.cjs`, syntax checks and `node scripts/generate-offline-digests.cjs --check` after regenerating digests for changed cached assets. Do not alter production, dependencies, CI or providers without applicable approval.

## Historical v1.0.0-rc.1 release freeze

For v1.0.0-rc.1, limit changes to release metadata, public documentation, disclosure, distribution preparation and tests. Keep existing utility engines, preferences, help, styling and v0.9.5.1 offline maintenance fixes unchanged. Run Node.js 22 regression and syntax checks; distinguish simulated tests from actual browser verification. Do not merge to main, create a release tag or publish without explicit owner approval. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
