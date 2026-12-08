# Architecture

Accepted production: **v1.9.9-rc.1** (7 December 2026, OT48, `2d8047c2654e9ae09da7e45fa1d7ff73c7aa95c3`), published and verified on Cloudflare Pages and GitHub Pages; [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.9.9-rc.1) verified and accepted under OT51. The immediate predecessor and recovery candidate is v1.8.1-rc.1 (`b9df7e80372001a327d4990cbba183cc713f8010`); the previously accepted v1.8.0-rc.1 rollback (`6ba1313958f13e309fe976d330e2968163cff96b`) is preserved pending final designation. The v1.9.8 corrective baseline and OT33–OT40 preparation are historical. FA14 residual-risk acceptance and FA15 programme closure remain separate; no stable promotion or v2.0 development authorised. Historical sections below retain their original evidence scope.

Current inventory: 201 utilities in ten categories; 266 help entries (201 utility guides, 25 topics, 40 glossary terms); 222 quick commands; 58 text and two structured routes; 129 advisories; 113 fixed cache assets.

Static HTML, CSS and JavaScript with relative asset paths for both hosting platforms. The registry provides catalogue metadata for 201 available utilities across ten categories. Render user text using textContent. Store preferences only, not tool inputs, except the separately opted-in encrypted Support Case Workbench projection introduced in v1.8. No third-party runtime libraries or remote processing services. Service worker fetches a fixed allowlist of static application assets and supports optional PWA installation on supported browsers.

## Historical architecture evolution

The following release-specific sections retain historical counts, gates and designs.

## Core Workbench
`preferences.js` validates and stores shortcut IDs, ordered collections and history preference; `workbench.js` mounts a text processor with ephemeral input/output and a destroy method. File imports are capped at 5 MiB. The demo is not a production utility. Browser origins maintain independent preferences.

## Current application
Help data, topics and UI provide 126 local help entries. `productivity.js` supplies session-only commands/layout/focus and opt-in discard protection. `connected.js` validates 15 explicit transfers without payload persistence. `sw.js` caches 36 assets per version and scope, including the regex worker. Canonical homepage precaching, strict redirect checks and scoped install diagnostics are retained from v0.9.5.1. No independent security or accessibility certification is claimed.

## Release candidate
No runtime engine, dependency, storage schema, service-worker policy, manifest identity or asset allowlist changes are planned in v1.0.0-rc.1. The footer, worker and offline interface version advance together. Repository-only documentation is not added to the offline snapshot. See [release preparation](release-v1.0.0-rc.1.md).

## Workstation candidate
The v1.1 homepage uses real HTML/CSS, local decorative artwork, registry-backed category buttons, and existing guarded navigation and dialogs. Mobile navigation state is transient; no storage schema or utility engine changes. A single WebP is added to the application cache. Browser acceptance is performed in development CI using Chrome and Playwright, which are not runtime dependencies.

## Responsible Publication v1.1.1-rc.2
Theme/workspace persistence can be refused through Settings. A local objection flag prevents reads/writes of those preferences; old saved copies are removed on refusal. History starts off, legacy history without explicit choice is not restored, and explicit confirmation is stored with workspace preferences. Offline registration is explicit; permission/refusal is stored locally. The 38-asset allowlist and normal service worker lifecycle remain intact. See data-handling-audit.md for storage scope and residual risks.

## v1.2 development extension
77 utilities, 140 help entries, 26 explicit routes and 47 fixed cached assets. New diagnostic modules have no remote processing backend or automatic network requests. Investigation evidence stays in the mounted controller; explicit minimised JSON snapshots can be restored after schema projection. Private notes are excluded. Static external reference links do not carry diagnostic payloads. Existing storage consent and cache isolation remain unchanged. See [stage 8 review](networking-governance-review-v1.2.md).

## v1.3 development extension
101 utilities, 164 help entries, 120 quick commands, 36 text routes and two structured simulator transfers, 59 fixed cached assets. Separate pure JS lexical, query/script generation, review, metadata/plan, reference, generator/scratchpad and structured simulation engines with mounted session controllers. No database engine, WASM, runtime dependency or arbitrary SQL execution. SQL group selection is session-only. Text output and binding metadata are separate; optional explicit review bundles and scratchpad exports are user files. The synthetic structured simulator models limited single-SELECT logic, not actual database behaviour. No provider/storage schema change. See [integration](sql-integration-v1.3.md), [safe operation](sql-safe-operation-standard.md) and [readiness](release-readiness-v1.3.0-rc.1.md).

## v1.4 candidate extension (unpublished)

19 Diagnostics modes share a mounted controller and revision-bound local worker. Chunk decoding is joined in memory before parsing. Source labels are generated session IDs; clearing, exit or timeout discards the session, not a secure-erasure guarantee. Regex uses a disposable nested worker and bounded full-line numbered capture mapping. Initial envelope 5 MiB/source, 15 MiB combined, five sources, 30,000 events; lower regex limits; conditional extended capacity not validated. Analysis outputs paged, timeline meter/table, exact IDs and confirmed two-source time-window candidates; no causal inference. Four reviewed text handovers to redaction or service desk tools; in-group modes share evidence without text transfer. 120 utilities, 183 help entries, 139 commands, 40 text routes and two SQL structured routes, 69 cache assets. No runtime library/backend/storage schema added. Worker uses total operation watchdog, not separate inactivity timeout. See [log guide](log-guide.md) and [governance review](log-governance-review-v1.4.md).

## Windows administration v1.5 development preview

The Windows registry metadata adds 27 modes in a ninth category. Dedicated local worker validates selected source formats, projects evidence and performs bounded comparisons and descriptive analysis. Shared mounted UI/session retains evidence between Windows modes; confirmed exit, reset and termination discard it. Exact reviewed report text can be copied, downloaded or sent through three explicit existing transfer routes. No runtime library, remote backend, live OS access, automatic evidence persistence or preference schema changes. Static cache increases to 79 files; worker version and offline interface remain coordinated. See [architecture](windows-architecture-v1.5.md), [safe operation](windows-safe-operation-standard.md) and [guide](windows-guide.md). Limits are not performance guarantees.

## v1.6 development implementation
12 API modules, one fixed same-origin worker, 26 registered modes in a tenth category, 173 tools/238 help entries/194 quick commands/46 text and two structured routes/91 precache assets. See [API architecture](api-architecture-v1.6.md), [safe operation](api-safe-operation-standard.md), [guide](api-guide.md). No live API or credential processing, external schema resolution, remote backend, runtime dependency or storage schema change. Worker termination discards temporary evidence; exact output review is revision-bound. Restricted validators withhold verdict outside supported profiles. All earlier architecture history and limits remain valid for their respective releases.

## Accepted v1.7 and v1.7.1 hardening
Accepted v1.7: 200 utilities, ten categories, 265 help entries, 221 quick commands, 49 reviewed text and two structured routes, 128 advisories, 105 fixed cache assets. See [Data Investigation architecture](data-investigation-architecture-v1.7.md) and [accepted closure](release-closure-v1.7.0-rc.1.md). The earlier inventory sections are historical. Accepted hardening release introduces document CSP, Cloudflare response policies, exact hashed 404 fallback, static canonical metadata and accessibility media queries; no engine, new runtime dependency, processing purpose, or preference schema change. The fixed allowlist increases by exactly one derived maskable icon (106 assets); version markers and all related cache assertions advance together. The Windows test preview uses production registry metadata instead of a duplicate. Candidate and both-host verification passed; GitHub Pages lacks custom worker response policies. See [approved design](quality-hardening-security-design-v1.7.1.md). No independent security or accessibility certification.

## Historical v1.8 Support Case Workbench development candidate

Seven native modules (case-model, case-package, case-crypto, case-storage, case-session, case-workflows, case-ui), no runtime library or new network permission. Shared mounted controller across twelve views; strict versioned projections and bounded parser; local reviewed drafts and packages. Temporary default, separate encrypted IndexedDB opt-in, explicit first case save, revision-fenced autosave of applied fields, unlock and lock/clear on exit. Private buffers and review state remain separate. Nine new reviewed text routes; 58 text and two structured, 201 utilities, 266 help, 222 commands, 129 advisories, 113 static cache assets. See approved design, scope and storage limitations; implementation verification and governance acceptance pending. No production change.


## Corrective architecture incorporated in published v1.9.9-rc.1

OT25 adds installation-time asset digests and fingerprinted cache identity; native cryptography, no new runtime dependency. Existing cache consent and normal worker activation remain. Fail-closed storage invalidation fences pending operations and requires fresh authentication; no encryption parameter or database schema change. Dormant legacy history is no longer restored in the accepted v1.9.9-rc.1 release. See [offline guide](offline-guide.md) and [refinement status](v1.9.8-refinement-status.md). Targeted storage/browser and actual-host verification passed; wider device, browser and independent assurance remain qualified.
