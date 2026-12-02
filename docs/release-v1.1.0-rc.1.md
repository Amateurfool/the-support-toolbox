# The Support Toolbox v1.1.0-rc.1 — Homepage Workstation

## Scope and release gates
Owner-approved visual design and refined browser preview. Accepted production source: 28d033312448cd2eaba90f258123dc2cbe8427b7 (published v1.0.0-rc.1). Development branch: feature/homepage-workstation-v1.1. Visual acceptance commit: 4470160e1bfaf5d85575981e0db3027f5a7fdb31. No production changes or publication are authorised by visual approval. Coordinate the separate v1.0 final release decision before publishing this candidate.

## Release notes
Prominent support engineer mascot, compact greeting and search, eight dynamic category cards, five existing productivity shortcuts, collapsible mobile navigation and dark/light themes. No utility processing changes. Inventory retained: 63 tools, eight categories, 126 help entries (40 glossary), 82 quick commands, 15 Connected Workbench routes. Cache increases from 35 to 36 static assets, with no policy or PWA identity changes.

## Evidence
Accepted development build: 244/244 automated checks and 91/91 Chrome browser checks, no failures. [Regression](https://github.com/Amateurfool/the-support-toolbox/actions/runs/46967150893) and [browser evidence](https://github.com/Amateurfool/the-support-toolbox/actions/runs/46967150972). Version-adjusted candidate reruns and actual service-worker upgrade testing on both local scope layouts have passed; see final candidate verification below. No independent or production-host acceptance is implied.

## Publication checklist
- Confirm passing candidate CI and owner approval to publish, including release sequencing.
- Verify the production main baseline and intended merge, compare the tested tree to the merged tree, then tag and mark a GitHub release as prerelease only if explicitly authorised.
- Verify GitHub Pages and Cloudflare Pages: footer, artwork, search/category navigation, favourites/recent tools, keyboard controls, mobile and themes; all 63 utility workflows; existing help, privacy notices, workspace retention, all cache assets, waiting update and old cache cleanup, offline operation, optional PWA installation and existing maintenance fixes.
- Preserve independent security audit, formal accessibility assessment, independent asset-provenance review and real-device performance benchmarking limitations. Cross-browser and actual installed PWA testing remain outstanding. No certification or production-secret suitability claims.
- Record actual deployment and browser evidence; do not declare final acceptance prematurely.

## Final candidate verification — 2 December 2026
Tested source commit: 5c71fd688c2bc3ada36050beb522b379e75f35ed. [Node and syntax validation](https://github.com/Amateurfool/the-support-toolbox/actions/runs/46968228052): 244/244 passed. [Real Chrome acceptance](https://github.com/Amateurfool/the-support-toolbox/actions/runs/46968228308): 93/93 passed, including actual upgrades from published v1.0.0-rc.1 on root and subdirectory scopes. The initial version-adjusted run had 91/93 passing; its two upgrade failures were corrected in the test harness by observing normal activation with all controlled pages closed before reopening. No application change or weakened assertion was needed. The new snapshot has 36 assets, previous cache cleanup and retained preferences verified. The isolated hosting layouts do not substitute for live host, cross-browser or installed-PWA acceptance. No independent assessment limitations are removed. Ready for an explicit publication decision, with v1.0 release sequencing to be confirmed. Production main remained 28d033312448cd2eaba90f258123dc2cbe8427b7 at verification.
