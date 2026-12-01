# The Support Toolbox

![The Support Toolbox](assets/images/branding/logo.webp)

Technical tools. One workspace.

An open-source, privacy-focused browser toolkit for IT support, system administration and development.

## Foundation v0.1 (historical)

Open index.html in a modern browser or serve the repository root as a static site. The dashboard supports search, category filters and dark/light themes. All 12 listed utilities are planned, not implemented. No backend or external dependencies are required. Only the theme preference is stored. Offline installation is not yet supported.

## Deployment

GitHub Pages: publish main from the repository root after approval. Cloudflare Pages: connect the repository, select main, use no framework or build command and publish the repository root. Both deployments require configuration and browser verification.

See [architecture](docs/architecture.md), [roadmap](docs/roadmap.md), [testing](docs/testing.md) and [security](SECURITY.md).

## Licence

GNU GPL v3; see LICENSE.

## Core Workbench v0.2.0 (historical)
Development release adds keyword search, favourites, recent utility previews, settings and a local text-processing demonstration. Run `node --test tests/*.test.cjs` from the repository root. Production utilities remain planned.

## Database & SQL v0.3.0 (historical release)
Seven local utilities: IN Clause Generator, Formatter, Safety Checker, SELECT Query Builder, Comparison, Quick Reference and Snippet Library. The directory contains 16 entries, seven available and nine planned. Only theme, favourite and recent identifiers persist. SQL input and output are not automatically saved. No database execution or connections. Basic SQL syntax only; dialect-specific row limits and reference examples cover SQL Server, MySQL, PostgreSQL and SQLite. Safety warnings are heuristic, not permission to execute. See [SQL guide](docs/sql-guide.md).

## Data & File Tools v0.4.0 (historical release)
Eight local utilities for JSON, CSV, XML, data conversion, cleaning, file inspection and encoding. See [data guide](docs/data-guide.md).

## Networking & Diagnostics v0.5.0 (historical release)
Ten additional utilities, bringing the directory to 30 entries, 25 available and five planned. All diagnostic processing is local, using pasted or imported information; no active network probes or external diagnostic services. See [network guide](docs/network-guide.md). Automated tests and browser acceptance are tracked in [testing](docs/testing.md).

## Service Desk v0.6.0 (historical release)
Eight structured local service desk tools. Directory: 37 entries, 33 available and four planned. Editable drafts, synthetic examples, custom templates and session-only priority matrix. No ticket submission or automatic draft storage. See [Service Desk guide](docs/service-guide.md).

## Developer Tools v0.7.0 (historical release)
Ten local developer tools, 45 directory entries and 43 available. Includes line diff, worker-isolated regex, restricted source formatting, UUIDs, BigInt base conversion, text transformations and command references/builders. See [developer guide](docs/developer-guide.md).

## Calculators v0.8.0 (historical release)
Ten local calculators for time, storage, transfer, bandwidth, capacity, uptime, percentage, RAID and displays. Directory: 54 entries, 53 available. Explicit units, formulas, assumptions and bounded numeric inputs. See [Calculators guide](docs/calculators-guide.md).

## Security & Privacy v0.9.0 (release candidate)
Ten local security/privacy tools; all 63 directory entries available across eight categories. Native Web Crypto, document-local pseudonyms, unverified JWT decoding and security review checklists. No external processing. See [security guide](docs/security-guide.md) for limits and safe handling; not independently audited.

## Homepage & Navigation Refinement v0.9.2 (release candidate)
The default view is now a concise welcome page, with all 63 utilities available through search or the compact sidebar. Home and All tools search the complete registry; category, Favourites and Recent tools views search their own lists. Selecting a navigation item clears the previous search; clearing a Home search restores the welcome page. Workbench demonstration is in Settings. Existing utility engines, preference storage and security safeguards are unchanged. Browser acceptance pending.

## Connected Workbench v0.9.3 (release candidate)
15 curated directional transfers across 12 source utilities, with explicit confirmation, bounded destination input, no automatic processing and no payload persistence. See [Connected Workbench guide](docs/connected-guide.md). Homepage unchanged except release footer. Browser acceptance and independent security audit remain pending.

## Personal Workspace v0.9.4 (release candidate)
Pinned tools, ordered favourites, custom collections, optional recent history and versioned preference-only JSON backup import/export. See [Personal Workspace guide](docs/workspace-guide.md). Local per-origin preferences, no utility payload persistence. Home and Connected Workbench preserved. Browser acceptance pending.

## Offline Functionality v0.9.5 (release candidate)
Versioned application-only PWA cache with 31 static assets, offline readiness, optional installation and controlled updates/cache removal in Settings. See [Offline Functionality guide](docs/offline-guide.md). Browser acceptance and independent security testing pending.

## Offline Maintenance v0.9.5.1 (release candidate)
Canonical directory URL precaching fixes the Cloudflare Pages index.html redirect incompatibility without allowing redirects. The cache retains 31 static assets and scoped isolation. Settings and the developer console report safe application-only failure diagnostics. Existing utility engines and workspace preferences are unchanged. Browser acceptance on both hosts is pending. See [Offline guide](docs/offline-guide.md).

## Integrated Help & Documentation v0.9.6 (release candidate)
Local Help Centre with 63 individual guides, 20 application/category/workflow/troubleshooting topics and 40 glossary terms. Contextual help is collapsed by default; the Help Centre does not destroy active workbench sessions. All documentation is included in the versioned 34-file offline application cache. See [Help guide](docs/help-guide.md). Browser acceptance pending.

## Usability & Productivity v0.9.7 (release candidate)
Quick launch for all utilities and navigation, workbench keyboard shortcuts, session-only focus/layout controls, optional discard confirmation and consistent shared copy/export feedback. Three new help topics, 126 total entries and a 35-file offline snapshot. See [productivity guide](docs/productivity-guide.md). Existing workspace backup format and maintenance fixes retained.

## Sitewide Quality Audit v0.9.8 (release candidate)
Source review and focused corrective changes for bounded data/response expansion, Unicode fidelity, JSON depth, clipboard lifecycle, dialog lifecycle, accessible control boundaries and responsive containment, plus updated privacy and help documentation. All 63 utilities, 126 help entries, 82 commands and 35 cached assets retained. See [quality audit](docs/quality-audit.md) for classified findings, evidence and open verification. No independent audit or WCAG conformance claim.
