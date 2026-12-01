# Foundation acceptance checklist

- Load dashboard on both host paths; verify assets load.
- Confirm 12 planned tiles and eight categories.
- Search JSON; expect one result. Search nonexistent text; expect empty state.
- Select Networking; expect empty state. Return to All tools.
- Toggle theme and reload; verify preference persists where storage is permitted.
- Check keyboard focus and narrow viewport layout.
- Inspect network requests for unexpected external calls.

Browser execution and deployment verification pending.

- Verify skip link, clear search and description matching.
- Verify 404 return link on both hosts.

## Acceptance record — 2026-12-01

Repository owner reported all 12 browser checks passed across GitHub Pages and Cloudflare Pages: homepage, stylesheets, 12 tiles, category filtering, search and clear, theme switching, theme persistence, responsive layout, custom 404, return link, no visible JavaScript errors, and identical content. Stage 1 accepted. Results are user-reported, not independently browser-tested by the assistant. Offline installation and functional utilities remain out of scope.

## Stage 2 acceptance (pending)
Run Node regression tests and syntax checks via Actions. In browser verify favourites, reload persistence, recent order, search aliases, Ctrl+K, settings reset, demo processing, copy, import/export, reset, navigation cleanup, keyboard focus, responsive layout and both themes. Repeat foundation checks after deployment.

### Stage 2 acceptance — 2026-12-01
User-reported browser acceptance: all 25 checks passed on both GitHub Pages and Cloudflare Pages. Covers foundation regression, search, favourites, recent tools, settings, demonstration processing, clipboard, file import/export, reset, navigation cleanup and deployment consistency. CI run 46640638456 passed regression and syntax checks. Release merge a4c079be5d2278aa87f18d24bfa6da30fa48410b. Browser results are user-reported, not independently reproduced.

### Branding v0.2.1 acceptance — 2026-12-01
All 18 post-deployment checks passed, as reported by the user, covering branding, responsive layout, both themes, favicon, manifest icons, 404, workbench regression and README. Both hosting platforms accepted. CI run 46646910735 succeeded before merge e862079ae1445a6b1089304c85d75662edb18ebe. Browser checks were not independently reproduced.

## Stage 3 acceptance — pending
CI: run all 28 regression tests and syntax checks. Run 46649690160 passed all 28 tests but failed app.js syntax validation; corrected on development branch. Fresh CI required.

Browser checks on both hosts after approved deployment (or preview before merge):
1. Dashboard loads with no console errors; 16 entries, seven available SQL tools.
2. SQL category, search, favourites, recent, planned previews and keyboard focus work.
3. IN generator text apostrophes, numeric validation, delimiters and optional column.
4. Formatter preserves quoted text and rejects unsupported syntax.
5. Safety checker warns on DELETE without WHERE, nested WHERE and tautology.
6. Builder generates TOP and LIMIT, rejects invalid identifiers, supports sort and filter.
7. Comparison exact and trim modes, independent input fields.
8. Reference and snippet searches, empty search and no matches.
9. Copy, import, export, reset, stale output invalidation and navigation cleanup.
10. Both themes, narrow layout, keyboard navigation and visible focus.
11. Network inspection confirms no external SQL requests; storage contains preferences only.
12. Branding, favicon, 404 return, demo, settings and version footer regressions.
13. Both deployments show equivalent release content.
Browser checks not yet performed.

### Stage 3 acceptance — 2026-12-01
Database & SQL v0.3.0 accepted. User reported 30/30 browser checks passed on GitHub Pages and 30/30 on Cloudflare Pages, including all seven SQL utilities, privacy, accessibility, themes and framework regression. Pre-release CI run 46650802368 passed 28 regression tests and syntax validation. Release merge ce9964e113d45ae2014fdb5cef5d8c2d45001ec9. Browser results are user-reported, not independently reproduced. Stage 3 closed.

## Stage 4 — pending browser acceptance
Check both hosts: v0.4.0 and 21 entries, eight data tools, JSON syntax and exact large integer formatting, CSV multiline/escaped values and malformed input, search/sort and reset/import clearing table, keyed comparison and missing/duplicate keys, XML validity/DTD rejection/optional indentation and mixed content, conversion and formula mitigation, list options/reset, known SHA-256 and file size rejection, Unicode encoding round trips and invalid input, copy/export, theme, keyboard focus, mobile layout, SQL regression, preferences and no network transmission or input persistence. Record user-confirmed results after deployment.

### Stage 4 acceptance — 2026-12-01
Data & File Tools v0.4.0 accepted. User confirmed 40/40 browser checks passed on GitHub Pages and 40/40 on Cloudflare Pages (80 total). Pre-release workflow 46654382990 passed 49 regression tests and syntax validation. Release merge 0bd58a50b64fb12d04afeabda5c4d312658ce5ac. Browser results are user-reported, not independently reproduced. Documented limitations remain applicable. Stage 4 closed.

## Stage 5 — pending browser acceptance
Verify both hosts: v0.5.0 footer, 30 directory entries, five Networking and five Diagnostics tools; IPv4 CIDR/netmask and /31,/32,/0 boundaries; invalid addresses and masks; IPv6 compression and classification; URL components, repeated parameters and credential omission; port and error references; dig and Windows nslookup records; log filtering and severity; Windows and Linux ping summaries, less-than values, traceroute timeout hops; HTTP duplicate headers, credential redaction and contextual warnings; system report fields; examples and commands; reset, navigation, import/export, copy, themes, responsive layout, keyboard focus, favourites/recent, SQL and data regressions, no active requests or input persistence. Record actual user-reported checks after deployment.

### Stage 5 acceptance — 2026-12-01
Networking & Diagnostics v0.5.0 accepted. User confirmed 50/50 browser checks passed on GitHub Pages and 50/50 on Cloudflare Pages (100 total). Pre-release workflow 46658093400 passed 70 regression tests and syntax validation. Release merge a8b8c7910750f4d98a3dfa143cd29b4eb3b0d3c1. Browser results are user-reported, not independently reproduced. Diagnostic and reference limitations remain applicable. Stage 5 closed.

## Stage 6 — pending browser acceptance
Verify both hosts: v0.6.0 footer, 37 directory entries and eight Service Desk tools; all four report builders including missing fields and plain/Markdown output; response templates and custom substitution; checklist add/remove/completion/observations; timeline chronological UTC sorting, equal-time order and invalid dates; priority default matrix, custom cells and reset; synthetic examples, output editing, copy/export, reset/navigation clearance, accessibility, responsive layout, themes, favourites/recent, existing utility regression and no external processing or automatic draft persistence. Record actual user-reported checks after deployment.

### Stage 6 acceptance — 2026-12-01
Service Desk v0.6.0 accepted. User confirmed 50/50 browser checks passed on GitHub Pages and 50/50 on Cloudflare Pages (100 total). Pre-release workflow 46660971366 passed 83 regression tests and syntax validation. Release merge 3c4b1e4489fb681a37ac912ea7814e8a9d50fba0. Browser results are user-reported, not independently reproduced. Documented Service Desk limitations remain applicable. Stage 6 closed.

## Stage 7 — pending browser acceptance
Verify both hosts: v0.7.0 footer, 45 directory entries and ten Developer Tools; line comparison additions/removals/modifications and trim option; regex captures, flags, replacement, invalid syntax, empty match, deadline and cancellation on input/navigation; HTML lexical inspection and no external resource loading, formatting and unsupported syntax; CSS restricted format/minify and malformed rejection; JS indentation and unsupported syntax; UUID version/variant and quantity; large exact base conversions and invalid digits; Unicode text counts and transformations; command reference and Git argument rejection; synthetic examples, reset, copy/export/import where applicable, themes, keyboard focus, responsive layout, previous utility regressions and no persistence. Initial CI failed due to regex worker syntax defect introduced by string replacement; worker source rewritten and additional amplification safeguards added. Verify corrected CI before publication.

### Stage 7 acceptance — 2026-12-01
Developer Tools v0.7.0 accepted. User confirmed 58/58 browser checks passed on GitHub Pages and 58/58 on Cloudflare Pages (116 total), including regex worker deadline and cancellation. Pre-release workflow 46663024257 passed 101 regression tests and syntax validation following correction of the initial regex worker syntax failure. Release merge 9607c562110810295407e5ea8029021857be029d. Browser results are user-reported, not independently reproduced. Restricted source formatting and other documented limitations remain applicable. Stage 7 closed.

## Stage 8 — pending browser acceptance
Verify both hosts: v0.8.0 footer, 54 directory entries, 53 operational tools and ten Calculators; timestamp seconds/milliseconds/ISO and invalid date rejection; SI/IEC storage units; transfer efficiency and zero-rate rejection; bandwidth active fraction and headroom; compound storage growth/retention; elapsed dates across offsets and add/subtract; SLA target and downtime boundaries including 100%; all percentage modes and zero denominators; RAID levels and invalid counts; screen aspect ratio/PPI/dimensions; numeric validation, examples, results, copy/export, reset/navigation clearance, responsive layout, keyboard focus, themes, existing utility regressions and no external processing or persistence. Record actual browser acceptance after deployment.

### Stage 8 acceptance — 2026-12-01
Calculators v0.8.0 accepted. User confirmed 58/58 browser checks passed on GitHub Pages and 58/58 on Cloudflare Pages (116 total). Pre-release workflow 46665175987 passed 123 regression tests and syntax validation. Release merge 9d1c1af1dc78c6d944da17266d54aa52e6e4af26. Browser results are user-reported, not independently reproduced. Documented floating-point, elapsed-time, RAID and SLA assumptions remain applicable. Stage 8 closed.

## Stage 9 — pending browser acceptance
Verify both hosts: v0.9.0 footer, all 63 directory entries available across eight categories, ten Security & Privacy tools; redaction selections and literal overlaps, pseudonym consistency within a document, explicit limits and warnings; password generation lengths/classes, no password file export, limited strength checks; SHA-256/384/512 known vectors, local file hashing and digest comparison; AES-GCM Unicode round trip, fresh salt/IV, wrong passphrase, altered ciphertext, invalid envelopes and bounds; JWT decoding and unverified claim warnings, invalid token rejection; header observations and no raw sensitive header values in output; checklist templates and completion; synthetic examples, async output invalidation on reset/navigation, explicit copy/export, theme, focus, responsiveness, regressions and no input transmission/persistence. Use synthetic values only. Record actual user-reported browser acceptance after deployment; independent security review not performed.

### Stage 9 advisory amendment
Check the directory-level unaudited-preview notice and all 25 tool-specific notices above inputs on both hosts, including light/dark readability, correct text per utility, hidden notices for unlisted utilities, and no stale warning after navigation. Three automated advisory tests verify registry coverage and source integration; live rendering remains a browser acceptance item. Independent security testing has not been conducted.

### v0.9.1 telephone amendment — pending browser acceptance
On both hosts, verify the UK telephone checkbox masks domestic 01/02 landlines, compact numbers, parenthesised area codes, +44/0044 and optional (0), and existing 07 mobile formats. Check deselection, anonymisation consistency for identical literals, non-phone examples, reset and advisory display. Four additional automated tests. Pattern detection is incomplete; manually inspect outputs. v0.9.0 acceptance remains pending.

### v0.9.1 telephone amendment acceptance — 2026-12-01
UK Telephone Redaction v0.9.1 accepted. User confirmed 20/20 browser checks passed on GitHub Pages and 20/20 on Cloudflare Pages (40 total). Pre-release workflow 46670168736 passed 154 regression tests and syntax validation. Release merge af0dc73d6d9d4d480c1f2931e1f1e70e38a190bd. Browser results are user-reported, not independently reproduced. Pattern detection limitations and independent security testing advisories remain applicable. The original Stage 9 acceptance checklist remains outstanding; this targeted amendment is accepted separately.

### Stage 9 final acceptance — 2026-12-01
Security & Privacy accepted on v0.9.1. User confirmed all original Stage 9 functional checks: GitHub Pages 72/72 and Cloudflare Pages 72/72 (144 total). The separately accepted telephone amendment adds 20/20 per host (40 checks), for 184 reported browser checks across the two acceptance sets. Final v0.9.1 pre-release workflow 46670168736 passed 154 regression tests and syntax validation; v0.9.0 amended workflow 46668868939 passed 150. Browser results are user-reported, not independently reproduced. All 63 utilities across eight core categories have completed functional acceptance. Independent security auditing remains outstanding; all 25 targeted notices, sitewide disclosure and documented security limitations remain applicable. Stage 9 closed for functional acceptance only.

## v0.9.2 homepage and navigation — pending browser acceptance
Verify both hosts: v0.9.2 footer, default Home welcome with no tiles, correct dynamic counts (63 utilities/8 categories), existing logo, compact desktop sidebar and header, visible active navigation state, all category groups with correct tiles, All tools with 63 entries, global Home search and clearing back to Home, scoped category search, no-match state, favourites/recent, search keyboard shortcut, opening and returning from tools with focus, controller cleanup and input clearance, 25 tool-specific advisories and sitewide disclosure, settings and demo relocation, theme persistence, desktop/mobile layouts and keyboard operation. DOM-harness tests cover routing and mount/destroy calls with stub controllers, not browser rendering or independent security testing. All utility engines unchanged. Record user-reported browser results after deployment.

### v0.9.2 homepage and navigation acceptance — 2026-12-01
User confirmed 42/42 browser checks passed on GitHub Pages and 42/42 on Cloudflare Pages (84 total), including homepage visual layout, compact navigation, search, favourites, recent tools, responsive layouts, theme, existing utility processing and security notices. Final pre-release workflow 46672597773 passed 164 regression tests and JavaScript syntax validation. Release merge f06df4b43c10336c515260e72d8dc417269d1e23. Browser results are user-reported, not independently reproduced. All 63 utilities and 25 targeted advisories retained. Independent security auditing remains outstanding. Homepage and Navigation Refinement v0.9.2 accepted and closed.

## v0.9.3 Connected Workbench — pending browser acceptance
Verify both hosts: footer, unchanged homepage, all 15 allowed routes, correct destination name/field, fresh destination defaults, literal output transfer, cancellation and empty/oversized rejection without source loss, no automatic processing, destination output blank, source cleanup and no retained payload after back/Home/reset, repeated explicit diagnostic-redaction-escalation and SQL workflows, CSV Viewer JSON to converter, no controls on unsupported sources including passwords/encryption/JWT/hashes, no persistent payload/network/clipboard writes, retained security notices, accessible confirmation/focus, responsive layout, existing utility and preference regression. Tests include simulated app controllers and real shared controller in a minimal DOM harness; actual browser operation remains pending. Independent security testing not performed.

### v0.9.3 Connected Workbench acceptance — 2026-12-01
User confirmed 58/58 browser checks passed on GitHub Pages and 58/58 on Cloudflare Pages (116 total), including all 15 allowed transfer routes, explicit confirmation, destination fields, cancellation and bounds, source clearance, manual destination processing, security exclusions and advisories, navigation, responsive layout and homepage preservation. Final pre-release workflow 46674508153 passed 176 regression tests and JavaScript syntax validation. Release merge 646795942925ae62c18a3048c45b8b904f7bdc82. Browser results are user-reported, not independently reproduced. Independent security testing remains outstanding. Transfer limitations documented in docs/connected-guide.md remain applicable. Connected Workbench v0.9.3 accepted and closed.

## v0.9.4 Personal Workspace — pending browser acceptance
On both hosts verify Home content unchanged, compact workspace grouping, pins/unpins/order/cap, favourites independent and ordered, migration of existing favourites/recent, collections create/rename/delete/member add/remove/order, duplicate/invalid names and limits, category and collection scoped search, recent opt-out/clear/re-enable, session-only fallback, theme and preference export/import round trip, invalid JSON/schema/unknown ID/oversize rejection, cancellation, reset confirmation and theme retained, no sensitive payload in backups, no new network transmission, mobile and keyboard focus, unchanged utility processing and connected transfer routes/advisories. Automated tests use preferences engine and simulated DOM navigation; actual file download/import and browser rendering remain acceptance items. Independent security testing outstanding.

### v0.9.4 Personal Workspace acceptance — 2026-12-01
User confirmed 63/63 browser checks passed on GitHub Pages and 63/63 on Cloudflare Pages (126 total), including preference migration, pins, ordered favourites, collection management, history controls, preference backup import/export and validation, reset, privacy safeguards, homepage preservation, Connected Workbench, accessibility and responsive layout. Final pre-release workflow 46677569016 passed 188 regression tests and JavaScript syntax validation. Release merge 8aee526c1b30bbd01bbb84f722ba4b3568174e37. Browser results are user-reported, not independently reproduced. Independent security testing remains outstanding; documented workspace privacy limitations remain applicable. Personal Workspace v0.9.4 accepted and closed.

## v0.9.5 Offline Functionality — pending browser acceptance
On both hosts verify correct version, scope and initial full cache, offline readiness after controlled reload, canonical homepage while disconnected, all utility families including separate Regex Tester worker, Connected Workbench, workspace preferences/import/export and theme, no application cache writes for utility inputs/outputs/transfer payloads or unknown/query/non-GET URLs, cache names isolated by scope, optional browser installation, waiting update without forced refresh, confirmed reload and removal, disabled preference retained and re-enable, recovery from incomplete cache, storage restrictions and unsupported browser fallback, responsive header, existing advisories. Use supported browsers and synthetic data; browser-dependent features may be marked N/A with reasons. Automated service-worker harness validates policy and cache behavior, not real browser lifecycle, actual hosting MIME headers or installation prompts. Independent security review remains outstanding.

### v0.9.5 Offline Functionality acceptance — 2026-12-01
User confirmed 55/55 browser checks passed on GitHub Pages (0 N/A) and 55/55 on Cloudflare Pages (0 N/A), 110 total, including initial application caching, offline utility operation, Regex Tester worker, Connected Workbench, Personal Workspace, PWA installation and offline standalone operation, update and cache controls, responsive layout and security notices. Final pre-release workflow 46680950713 passed 202 regression tests and JavaScript syntax validation. Release merge 2f9b545690224f8615e81e09cdaff5fe16390dda. Browser results are user-reported, not independently reproduced. Independent security testing remains outstanding; offline cache and browser limitations in docs/offline-guide.md remain applicable. Offline Functionality v0.9.5 accepted and closed.

## v0.9.5.1 Offline Maintenance — pending acceptance
Repeat the v0.9.5 acceptance suite on both hosts after deployment. Additional targeted checks: fresh clean Cloudflare installation from the trailing-slash URL; GitHub Pages repository directory scope; initial 31/31 snapshot; reload and disconnected navigation via both canonical root and index.html; verify explicit index.html redirect is not fetched during precache; upgrade from v0.9.5 with open tabs, then close all windows and reopen; validate incomplete install cleanup and diagnostic reason/path with a blocked static asset; confirm failed update leaves the existing active snapshot available; retry and verify recovery; retain preferences, favourites, pins and collections; confirm offline regex worker and PWA standalone launch. Do not block assets on a production session with unsaved work. Browser and host verification must be performed separately from the simulated regression suite; independent security review remains outstanding.

### v0.9.5.1 Offline Maintenance acceptance — 2026-12-01
User confirmed 18/18 browser acceptance checks passed on Cloudflare Pages and 18/18 on GitHub Pages (36 total), superseding the earlier unconfirmed submission. Fresh offline setup, 31/31 cached application files, cache migration, offline navigation and utility access, Regex Tester, Connected Workbench, PWA installation and offline launch, workspace preference preservation, cache removal/re-enable and console checks accepted. Pre-release workflow 46684461365 passed 204/204 regression tests and asset JavaScript syntax validation. Release merge 5dff8dba9580501c798039035f005f473baaa0fb. Browser results are user-reported and not independently reproduced. Independent security auditing remains outstanding. Offline Maintenance v0.9.5.1 accepted and closed for functional acceptance; v0.9.6 must incorporate this maintenance fix before its release.

## v0.9.6 Integrated Help & Documentation — pending browser acceptance
On both hosts verify v0.9.6 footer, unchanged welcome content, Help Centre navigation/dialog, keyboard focus, search/filter/clear/pagination, all 63 utility guides and their purpose/usage/example/result/limitations, 8 category guides, 20 topics, 40 glossary entries, all 15 connected routes and workflow guides, no-result handling, collapsed/reset context help, contextual Help Centre link, existing 25 standalone advisories, preservation of active utility inputs/outputs and recent history while help is open, no help query persistence/transmission, dark/light/mobile layout, offline v0.9.6 update activation and 34-file cache, help while disconnected, installed PWA operation, existing utility/workspace/transfer regression. Automated tests cover data/search/source integration and simulated DOM; browser visual/lifecycle acceptance remains required. Independent security review outstanding.

Reconciliation acceptance: retain v0.9.5.1 canonical directory precaching, strict redirect rejection, exact release marker, scoped diagnostics, prior-cache preservation on failed installation and all maintenance tests. Verify upgrade from accepted v0.9.5.1 with multiple tabs and installed windows, and 34/34 assets after activation on both hosts.

### v0.9.6 Integrated Help & Documentation acceptance — 2026-12-01
User confirmed 68/68 browser acceptance checks passed on GitHub Pages and 68/68 on Cloudflare Pages (136 total), including all integrated help features, preservation of active workbenches, v0.9.5.1 maintenance fixes, offline help, 34-file application cache, PWA updates and existing functionality. Combined pre-release workflow 46686115847 passed 215/215 regression tests and asset JavaScript syntax validation. Reconciliation commit a1429d8c7bf53e9d7beaa6a1705a2bc0c0f664b6; release merge 6e885eb00bb287b7290adf3edddd8ec356244e09. Production and tested candidate trees were identical. Browser results are user-reported, not independently reproduced. Independent security auditing remains outstanding. Integrated Help & Documentation v0.9.6 accepted and closed. Subsequent releases must incorporate the latest accepted production baseline and any intervening maintenance fixes before publication.

## v0.9.7 Usability & Productivity — pending browser acceptance
On both hosts verify correct version, all 63 utilities and 126 help entries, 82 quick commands, search/arrow/Enter/Escape, visible keyboard controls, modal shortcut isolation, active workbench preservation for non-destructive actions, focus mode and restoring sidebar, stacked/wide layouts with narrow-screen fallback and specialised exclusions, opt-in guard (default off) cancellation/confirmation for navigation, search, reset, examples and checklist removal, connected transfers with one confirmation and guarded destination, no persistence of workbench data or session productivity preferences, shared empty copy/export feedback, existing workspace backup compatibility, privacy advisories, responsive/light/dark styling and keyboard focus. Verify upgrade from accepted v0.9.6, 35/35 static assets, offline productivity/help/PWA, canonical URL precache, failure diagnostics and old-cache protection. Browser layout, OS/browser shortcut conflicts, native capture behaviour and independent security testing remain outstanding.

### v0.9.7 Usability & Productivity acceptance — 2026-12-01
User confirmed 78/78 browser acceptance checks passed on GitHub Pages and 78/78 on Cloudflare Pages (156 total), including quick launch, keyboard productivity, layout/focus modes, optional discard protection, help updates, maintenance preservation, offline operation and PWA updates. Final pre-release workflow 46698011298 passed 226/226 regression tests and asset JavaScript syntax validation. Release merge cf2b029f6717d50e49875ea40fc39f0cfc42405b. Production and tested candidate trees were identical. Browser results are user-reported, not independently reproduced. Independent security testing remains outstanding. Usability & Productivity v0.9.7 accepted and closed. The next quality-audit branch must use the latest accepted production baseline and preserve all intervening maintenance fixes.

## v0.9.8 Sitewide Quality Audit — pending acceptance
See docs/quality-audit.md for classified findings, source review scope, corrective changes and remaining gates. On both hosts verify all existing v0.9.7 behaviour and all 63 utility workflows; test new CSV and template expansion limits, 100/101 JSON nesting, BOM roundtrip and invalid surrogate handling, clipboard reset/close feedback, rapid dialog reopening, narrow responsive layouts and control contrast. Verify keyboard navigation, screen reader, zoom/reflow, 126 help entries, privacy notices, preferences/backup and 15 transfers. Test v0.9.7 → v0.9.8 normal waiting update, 35/35 cached assets, canonical fetch/redirect fix and failure diagnostics, offline utilities/help/productivity and installed PWA. Automated DOM harness and colour calculations do not certify browser accessibility or actual-device performance. Independent security testing outstanding.
