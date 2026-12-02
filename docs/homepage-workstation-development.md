# Homepage Workstation v1.1 development

Approved Option D visual design. Baseline: 28d033312448cd2eaba90f258123dc2cbe8427b7 (v1.0.0-rc.1). Development only; do not merge or deploy until explicit publication approval. The v1.0 release candidate remains frozen.

- Real responsive HTML and CSS, existing navigation and search, existing Quick Launch, Favourites, Recent tools and Help Centre, registry-generated category cards. No fabricated tool counts or example user history.
- Approved artwork cropped from the visual concept, optimised WebP 903 × 348, 58,942 bytes, Git blob 1d266fe596535f90fc7e513a6c75ef203b6533fa. Byte-for-byte verified via GitHub Base64 read-back. No external image requests.
- Development cache version 1.1.0-dev.1, 36 allowlisted assets. Preserve strict MIME/version validation, scope, cache activation, privacy and existing independent-assessment limitations.
- Browser acceptance scope: desktop/tablet/mobile, both themes, category cards/search, keyboard focus, dialog shortcuts, all utilities, preference preservation, offline artwork and PWA update. No claim of independent security audit.

Visual review of initial browser screenshots identified excessive introductory copy and late mobile mascot placement. Refined to a compact hero, moved full introductory copy below the category cards, matched card order to sidebar, and added a keyboard-operable collapsible mobile navigation menu. Desktop navigation remains unchanged.


Owner approved the refined visual result following 244/244 regression and 91/91 real Chrome browser checks at 4470160e1bfaf5d85575981e0db3027f5a7fdb31. Candidate version 1.1.0-rc.1 is prepared separately; no production merge, tag or deployment authorised. See [release preparation](release-v1.1.0-rc.1.md).

## Final candidate verification — 2 December 2026
Tested source commit: 5c71fd688c2bc3ada36050beb522b379e75f35ed. [Node and syntax validation](https://github.com/Amateurfool/the-support-toolbox/actions/runs/46968228052): 244/244 passed. [Real Chrome acceptance](https://github.com/Amateurfool/the-support-toolbox/actions/runs/46968228308): 93/93 passed, including actual upgrades from published v1.0.0-rc.1 on root and subdirectory scopes. The initial version-adjusted run had 91/93 passing; its two upgrade failures were corrected in the test harness by observing normal activation with all controlled pages closed before reopening. No application change or weakened assertion was needed. The new snapshot has 36 assets, previous cache cleanup and retained preferences verified. The isolated hosting layouts do not substitute for live host, cross-browser or installed-PWA acceptance. No independent assessment limitations are removed. Ready for an explicit publication decision, with v1.0 release sequencing to be confirmed. Production main remained 28d033312448cd2eaba90f258123dc2cbe8427b7 at verification.
