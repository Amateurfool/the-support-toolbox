# Integrated Help & Documentation v0.9.6

## Using help
The Help Centre button below the category navigation opens a local dialog without closing an active utility or modifying its data or recent-history preference. Search title, category, keywords, guide contents or glossary terms; select a documentation section to narrow results. All 123 entries are available through search or Show more entries (24 entries initially). Clear resets the search and filter. Close help returns to the current workspace. Ctrl/Command+K focuses help search while its dialog is open; the existing shortcut otherwise focuses utility search. Do not paste utility input, secrets or personal data into help search.

Each of the 63 registered utilities has a collapsed Help & instructions section after any independent-testing advisory and before its workbench. Expand for purpose, usage, synthetic example, expected result, limitations and applicable security warning. Find this guide in Help Centre opens a relevant documentation search. Help examples are not executed, automatically loaded or transferred; enter example values manually using the appropriate controls. Expected results can be descriptive rather than an exact output dump. Connected sources list supported destinations; the original transfer controls remain authoritative.

## Documentation inventory
63 individual guides (7 SQL, 8 data/file, 5 networking, 5 diagnostics, 8 service desk, 10 developer, 10 calculators, 10 security/privacy); 20 topics (8 category guides, 5 application features, 4 workflow guides, 3 troubleshooting topics); 40 glossary entries. The all-routes topic lists the 15 allowlisted connections; three workflow articles explain diagnostic escalation, SQL preparation and CSV preparation. Help content is authored locally from registry, utility source and docs/sql-guide.md, data-guide.md, network-guide.md, service-guide.md, developer-guide.md, calculators-guide.md, security-guide.md, connected-guide.md, workspace-guide.md and offline-guide.md. Examples use fictional/synthetic data; no claims of independent security testing.

## Offline and privacy
Three static JavaScript modules contain help data, topics/glossary and UI. The v0.9.6 service worker adds them to the fixed 34-asset snapshot. Help is local, rendered as literal text, with no external requests or persistence of search text. Existing advisories are separate and still visible. No utility processing engine changes. Standard service worker waiting lifecycle remains: close all Toolbox windows to activate a prepared update. The previously accepted v0.9.5 snapshot may be served until this completes. Offline help is available after caching and controlled reload; browser storage can be evicted.

## Maintenance
Update help when registry, controls, processing, limits or routes change. Review examples against code and existing guides. Update service-worker and UI version, release marker, and exact allowlist if files change. Run regression tests and browser acceptance on both hosts. Browser rendering, offline operation and accessibility remain subject to acceptance; independent security audit remains outstanding.

## v0.9.7 update
Three new application feature topics cover keyboard shortcuts, Quick launch/focus mode and discard protection (126 searchable entries total, 23 topics). The offline snapshot includes 35 assets. See productivity-guide.md for scope and limitations.

## v0.9.8 quality audit
Inventory remains 63 utility guides, 23 topics and 40 glossary entries. Updated CSV/response expansion and Unicode limits; clarified discard-protection exclusions. Reviewed examples and limitations against source; automated coverage and selected examples are checked, but an exhaustive browser replay of all documentation remains an acceptance task.
