# The Support Toolbox

![The Support Toolbox](assets/images/branding/logo.webp)

**Technical tools. One workspace.**

A local-first, open-source browser toolkit for IT support, system administration and development. It brings together 201 utilities across ten categories without a backend or third-party runtime libraries.

## Release status

Accepted production: **v1.9.9-rc.1** (7 December 2026, OT48, `2d8047c2654e9ae09da7e45fa1d7ff73c7aa95c3`), published and verified on Cloudflare Pages and GitHub Pages; [GitHub prerelease](https://github.com/Amateurfool/the-support-toolbox/releases/tag/v1.9.9-rc.1) verified and accepted under OT51. The immediate predecessor and recovery candidate is v1.8.1-rc.1 (`b9df7e80372001a327d4990cbba183cc713f8010`); the previously accepted v1.8.0-rc.1 rollback (`6ba1313958f13e309fe976d330e2968163cff96b`) is preserved pending final designation. The v1.9.8 corrective baseline and OT33–OT40 preparation are historical. FA14 residual-risk acceptance and FA15 programme closure remain separate; no stable promotion or v2.0 development authorised. Historical sections below retain their original evidence scope.

**Historical accepted production baseline: v1.7.2-rc.1 — The Lighter Side of Support.** Published, verified and formally accepted 5 December 2026. OT01–OT05 and all twelve stages complete; 1,016/1,016 candidate, 446/446 actual host checks each, 24/24 owner checks; 1,932/1,932 combined. Previous rollback v1.7.1-rc.1. Prerelease only. See [release closure](docs/release-closure-v1.7.2-rc.1.md).

**Historical accepted release and its then rollback: v1.7.1-rc.1 — Security, Accessibility & Quality Hardening.** Published, verified and formally accepted 5 December 2026. OT01–OT05 complete; 1,010/1,010 candidate, 446/446 actual host checks each, 24/24 owner checks; 1,926/1,926 combined. Previous rollback v1.7.0-rc.1. Prerelease only. See [release closure](docs/release-closure-v1.7.1-rc.1.md).

**Historical accepted release: v1.7.0-rc.1 — Advanced Data Investigation Workbench.** Published, verified and formally accepted 5 December 2026. OT01–OT07 and all 14 development stages complete. 980/980 candidate, 419/419 automated live checks per host, 24/24 owner checks; 1,842/1,842 combined. Rollback v1.6.0-rc.1. Prerelease status retained; no stable promotion. See [release closure](docs/release-closure-v1.7.0-rc.1.md) and [publication record](docs/publication-plan-v1.7.0-rc.1.md).

**Historical accepted release: v1.6.0-rc.1 — API & Integration Workbench.** Published, verified and formally accepted 5 December 2026; OT01–OT07 complete. 861/861 candidate checks, 354/354 automated live checks per host and 12/12 owner checks per host, 1,593/1,593 combined. Rollback: v1.5.0-rc.1. Prerelease status retained; no stable promotion. See [release closure](docs/release-closure-v1.6.0-rc.1.md), [release readiness](docs/release-readiness-v1.6.0-rc.1.md), [publication and verification](docs/publication-plan-v1.6.0-rc.1.md), [API guide](docs/api-guide.md) and [governance review](docs/api-governance-review-v1.6.md).

**v1.5.0-rc.1 — Windows & System Administration Workbench** published 5 December 2026 and automated live verification passed on both hosts. Owner production browser verification passed 24/24 and formal acceptance and closure completed under OT07 on 5 December 2026. Historical accepted production baseline v1.5.0-rc.1; its previous rollback: [v1.4.0-rc.1](docs/release-closure-v1.4.0-rc.1.md). See [release closure](docs/release-closure-v1.5.0-rc.1.md), [release readiness](docs/release-readiness-v1.5.0-rc.1.md), [roadmap](docs/roadmap.md), [changelog](CHANGELOG.md) and [Windows safety standard](docs/windows-safe-operation-standard.md). Separate stable release decision and independent assessments remain outstanding.

- [Cloudflare Pages — canonical website](https://the-support-toolbox.pages.dev/)
- [GitHub Pages — supported mirror](https://amateurfool.github.io/the-support-toolbox/)

**Current inventory:** 201 utilities in ten categories; 266 help entries (201 utility guides, 25 topics, 40 glossary terms); 222 quick commands; 58 text and two structured routes; 129 advisories; 113 fixed cache assets. See [final assurance preparation](docs/v1.9.9-release-preparation.md).

## What is included

| Category | Guide |
|---|---|
| Database & SQL | [SQL guide](docs/sql-guide.md) |
| Data & File Tools | [Data guide](docs/data-guide.md) |
| Networking | [Network and diagnostics guide](docs/network-guide.md) |
| Diagnostics | [Network and diagnostics guide](docs/network-guide.md); [Log Analysis guide](docs/log-guide.md) |
| Windows & System Administration | [Windows guide](docs/windows-guide.md) |
| API & Integration | [API guide](docs/api-guide.md) |
| Service Desk | [Service Desk guide](docs/service-guide.md) |
| Developer Tools | [Developer guide](docs/developer-guide.md) |
| Calculators | [Calculators guide](docs/calculators-guide.md) |
| Security & Privacy | [Security guide](docs/security-guide.md) |

Find utilities by search, category or Quick launch (222 commands). Pin tools, order favourites, maintain personal collections and optionally record recent tools. The Connected Workbench offers 58 explicitly confirmed text routes and two structured simulator transfers; it does not run destination tools automatically. The integrated Help Centre has 201 utility guides, 25 topics and 40 glossary entries (266 total). Contextual help, dark/light themes, session-only focus/layout controls and optional discard confirmation are available.

## Getting started

1. Open either hosted site in a modern browser with JavaScript enabled. Search from Home, select a category card or use the sidebar. The workstation welcome area offers shortcuts to Quick Launch, all utilities, favourites, recent tools and Help Centre. On narrow screens, expand Toolbox navigation when needed.
2. Choose a utility, read its contextual help and any security notice, and try the synthetic example.
3. Review the result before copying, exporting or transferring it. No SQL execution, live network probing or automatic ticket submission is provided.
4. In Settings, manage workspace preferences, backups, recent history and offline access.

To self-host or develop, serve the repository root via a static web server (for example, `python -m http.server 8000` and open `http://localhost:8000/`). Opening a file directly is not equivalent to HTTP hosting; service workers need a supported secure context (HTTPS or localhost). No build step or runtime package install is required. Browser features such as Web Crypto, workers, clipboard and PWA installation vary.

## Offline operation

A complete, versioned snapshot of 113 application assets can be cached. Offline access is off by default; enable it explicitly in Settings, wait for readiness and reload as instructed. Once a complete snapshot controls the page, disconnect and use the cached application. Optional PWA installation depends on the browser. Initial caching and update checks require internet access; finish work and close all Toolbox tabs and installed windows to activate a waiting update. Unsaved utility work is not recovered after reload. Browser storage can be evicted. See [offline guide](docs/offline-guide.md), including recovery and the Cloudflare redirect fix.

## Privacy, safety and limitations

Utility processing is designed to be local. The accepted v1.8 release introduced the separately opted-in encrypted local case projection described below. No application-managed external utility processing. Other tools and transfer payloads remain temporary. Theme, shortcut identifiers, collection names/membership, history preference and offline-disabled flag are stored locally per origin; workspace backups contain preferences. Avoid sensitive names. Browser/OS storage, clipboard, downloads, extensions and hosting access logs are outside application control.

Use synthetic or authorised non-sensitive data unless your organisation has approved the application. Never enter live credentials or access tokens. Log evidence is session-only in a bounded local worker; selected parsers and correlation cannot establish cause, integrity or universal compatibility. Review exact outputs before export or handover. Security checks, redaction, SQL warnings and diagnostic interpretations are limited aids, not guarantees. Independent security auditing, formal accessibility assessment and real-device performance benchmarking remain outstanding. No independent certification, WCAG conformance or performance guarantee is claimed.

Read the [About page](about/index.html) and [Terms, privacy & legal notices](legal/index.html), as well as [Privacy](PRIVACY.md), [Security and vulnerability reporting](SECURITY.md), [security guide](docs/security-guide.md) and [quality audit](docs/quality-audit.md).

## Development and distribution

Run `node --test tests/*.test.cjs` with Node.js 22 and `for file in sw.js assets/js/*.js; do node --check "$file" || exit 1; done` in a POSIX shell. GitHub Actions runs the same checks. The workstation branch also runs Playwright against Chrome; its development-only dependency is not loaded by the hosted application. Actual hosting/browser acceptance is separate.

GitHub Pages uses main at the repository root. Cloudflare Pages uses main, no framework or build command, and the repository root. Keep production deployment, version tags and GitHub Releases behind explicit owner approval. See [contributing](CONTRIBUTING.md), [architecture](docs/architecture.md), [roadmap](docs/roadmap.md), [testing](docs/testing.md) and [release closure](docs/release-closure-v1.5.0-rc.1.md).

## Licence and credits

GNU General Public License version 3; see [LICENSE](LICENSE) and [NOTICE](NOTICE.md). The project is maintained under the Amateurfool GitHub account. No endorsement by any referenced platform, standards organisation or employer is implied.

## Contact
Project enquiries: [the-support-toolbox@amateur-fools.co.uk](mailto:the-support-toolbox@amateur-fools.co.uk). For vulnerability reports and privacy enquiries, follow the [security](SECURITY.md) and [privacy](PRIVACY.md) guidance; do not include sensitive data in initial messages.

## Responsible publication
Recent history and offline access are opt-in. Users can object to persistent appearance/workspace preferences in Settings. SQL Query Simulator is a bounded structured model on synthetic data, not a database engine. No SQL is executed. It cannot validate correctness, safety, compatibility, permissions, plans, performance or production results. All SQL is for review and independent testing in an authorised environment.

See the [Responsible Publication Standard](docs/responsible-publication-standard.md), [storage and data audit](docs/data-handling-audit.md) and [risk register](docs/publication-risk-register.md). No legal compliance certification is implied.

## v1.7 accepted prerelease
Advanced Data Investigation Workbench adds 27 native browser utility entry points and 18 guided scenarios, giving 200 utilities across ten categories in the published prerelease. Restricted XLSX/ODS inspection, comparison, validation, derived-data transformation and reviewed reports remain local. DuckDB is deferred to [FD01](docs/future-developments.md). Both hosts passed 419/419 automated live checks; OT06 owner verification passed 24/24; OT07 formal closure completed. That historical release was accepted at v1.7.0-rc.1 with v1.6.0-rc.1 as its rollback. See [v1.7 specification](docs/advanced-data-investigation-workbench-v1.7.md), [safe operation](docs/data-investigation-safe-operation-standard.md) and [governance review](docs/data-investigation-governance-review-v1.7.md).

## Accepted security, accessibility and quality hardening
CSP and Cloudflare response policies, exact-hash 404 fallback, static canonical metadata, forced-colour and reduced-motion media queries, immutable CI action pins, one authoritative Windows registry and a safe-zone maskable icon. Retain the browser-first architecture, all 200 tools and the accepted safeguards. No bundling, new runtime dependency, external reporting, remote processing, telemetry or stable promotion. Cloudflare and GitHub protections differ; independent assessments remain outstanding. See the [governance review](docs/quality-hardening-governance-v1.7.1.md).

The Lighter Side of Support v1.7.2-rc.1 adds a branded 404 with 24 local jokes, accessible progressive enhancement and exact-hash CSP. OT05 formally accepted 5 December 2026; all twelve stages closed, 1,932/1,932 counted checks. At that historical closure, v1.7.2-rc.1 was the accepted production baseline; v1.7.1-rc.1 was its rollback. All safeguards, governance, limitations and deferrals retained; FD01 DuckDB deferred. No stable promotion or v1.8 development authorised. Next planned: v1.8 Support Case Workbench, separate scope approval required.

## Historical v1.8 development candidate record (subsequently published and accepted)

OT01, OT02, OT03 and OT03P accepted. One new Service Desk workbench, twelve views and twelve scenarios, optional encrypted IndexedDB case workspace, reviewed plaintext case packages and nine new text transfers. Candidate inventory: 201 utilities, 10 categories, 266 help entries, 222 commands, 58 reviewed text plus 2 structured routes, 129 advisories and 113 fixed assets. No new runtime dependency or provider, backend, account, automatic transmission, raw attachment store or credential acquisition. The following describes the historical candidate; its subsequent acceptance is recorded in [v1.8 closure](docs/release-closure-v1.8.0-rc.1.md). The Support Case Workbench defaults to temporary processing. Users may separately opt in to an encrypted local workspace. Saving a case initially requires a deliberate action; subsequent applied edits to saved case fields are saved locally while unlocked. Private temporary notes, draft buffers, raw staging, unreviewed imports and diagnostic attachments are not saved. No case data is sent to the project, hosting providers or another processing service by this feature. The browser origin holds a dedicated choice marker and encrypted IndexedDB records; opaque identifiers, revisions, sizes, schema, salt, IVs, state and counters are stored as metadata. The passphrase and encryption key are not deliberately persisted. No account, sync or key recovery. Review resolved, closed or archived cases after the selected interval (30 days by default, 7/90 or manual alternatives); no automatic deletion or background review. Remove individual records or disable and remove the workspace in My Cases, with confirmation and retry on failure. This does not erase exports, OS/browser backups or device memory. Manual JSON packages and reports are plaintext. Browser storage may be lost or evicted; use approved backups if needed. GitHub Pages paths on the same origin are not independent security boundaries; Cloudflare Pages has a distinct origin. Encryption does not protect against compromised same-origin code, extensions, malware, weak passphrases or an unlocked workspace. Use fictional or authorised minimised non-sensitive information and follow your organisation’s policy. The project does not determine the lawful basis or retention needs of your actual cases. Independent legal, security and formal accessibility assessments remain outstanding. See [scope](docs/support-case-scope-v1.8.md), [architecture](docs/support-case-architecture-v1.8.md), [storage design](docs/support-case-storage-design-v1.8.md), [safe operation](docs/support-case-safe-operation-v1.8.md), [case guide](docs/support-case-guide.md). FD01 deferred; historical release records retained.
