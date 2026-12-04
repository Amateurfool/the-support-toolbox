# Networking, DNS & Domain Workbench v1.2 — approved development plan
Owner approved 4 December 2026: browser-focused scope, removal of Python/native companions, External Diagnostic Tools Directory, classification A–D, Safe Diagnostic Operation Standard v1.0 and ten-stage programme. No production publication until explicitly approved.
Accepted immutable application: 1925723b6de5951a6d4359fbe2a7d45a235c6a58 (v1.1.1-rc.2). Branch from main 355426103bd35a2cce73ffb574353bb5627624b7 to retain release closure/governance. All 63 existing utilities and maintenance/privacy safeguards preserved. No stable v1.0.0 promotion or expenditure.
## Stages
1. Baseline, scope and safety requirements — approved; branch and documentation established.
2. Website Connectivity Workbench integration — local foundation complete; active requests not enabled.
3. DNS & Domain Workbench — Class A foundation implemented; active lookups remain gated.
4. Advanced browser-based networking utilities — pending.
5. HAR and diagnostic evidence analysis — foundation started; expanded comparisons, visualisation and external export formats pending.
6. External Diagnostic Tools Directory — pending suitability review (Wireshark, browser DevTools, Microsoft networking commands, cURL, ICANN Lookup).
7. Integrated investigation and reporting — pending.
8. Security, governance, documentation and integration — pending.
9. Quality assurance and release preparation — pending.
10. Publication and final acceptance — blocked pending explicit approval.

## Source adaptation
Morning source: website_connectivity_workbench_v1.1.html (standalone v1.1.0). Reviewed relevant request and HAR analysis functions. Reuse the design of affected/working/VPN comparison, local HAR timing, timeout counts, cache/service-worker indicators, observation and escalation workflows. Do not copy standalone unchanged: Python imports/rendering are excluded, redirect-following browser probes and DoH response/target handling need safety review, pathname heuristics do not guarantee redaction. First foundation uses aggregate numeric/enum fields only; no paths, hostnames, raw error strings, URLs or payloads returned. Browser evidence cannot establish underlying cause alone.
No Python tool or Python session import is included. Generic external evidence imports must use reviewed schemas, not run or download native code.
## Gates
Preserve current navigation, workspace, help, local preference controls, connected transfers, offline/PWA and all existing governance and residual limitations. Active network providers remain disabled until reviewed. Add fixture and negative tests; full automated and browser regression before release candidate review. New assets must be explicitly added to reviewed offline manifest only when integrated.

## Development increment 1 — connectivity UI
Development preview 1.2.0-dev.1; one new registered Networking utility (64 total), one new help guide, two explicit cached scripts (40 assets). Three fixed connection roles with observed outcomes and optional seconds; one bounded local HAR import per role, aggregate-only reports, reset and stale-read suppression. No target URL, provider label or free-text notes collected in this first increment; richer evidence comparison and report review are pending. No active requests, native execution or Python imports. New snapshot marker/version prevents mixing cached accepted assets and preview assets. Internal test and isolated browser regression required; no production deployment.

## Development increment 2 — structured comparison
Prior increment verified 272/272 automated and 102/102 isolated Chrome checks (runs 47362145034 and 47362144946). Development preview 1.2.0-dev.2: optional local-only target/device/provider/notes, excluded from aggregate output; strict comparability confirmation reset on any evidence or context change, descriptive median differences and valid-entry rates, accessible native median timing meters and explicitly marked synthetic example. No network egress or native execution. One capture per role retained for now; multi-capture timelines, waterfall and external export analysis remain Stage 5. External guidance subject to Stage 6 review. Aggregate values may still be sensitive. Reset and destroy clear private fields and suppress stale imports. Review and test before publication.

## Development increment 3 — DNS and domain evidence
Prior preview verified 274/274 automated and 102/102 browser checks (47362830952, 47362831563). v1.2.0-dev.3 adds four local utilities, preserving the original DNS Record Inspector: resolver comparison, email DNS inspection, parent/child delegation comparison, RDAP registration evidence. 68 utilities, 131 help entries, 87 commands, 41 fixed cached assets. All use shared text workbench; no external data transmission, native scripts or automated queries. Bounded dig-style evidence and RDAP JSON; not universal DNS parsers, not DNSSEC/ownership/mail validation. TXT contents and RDAP contact entities omitted by design; names/addresses remain sensitive. Current DMARC policy reference RFC 9989 (May 2026) supersedes RFC 7489, missing p in otherwise valid record defaults to none. References: https://www.rfc-editor.org/rfc/rfc7208.html (SPF), https://www.rfc-editor.org/rfc/rfc9989.html (DMARC), https://www.rfc-editor.org/rfc/rfc6376.html (DKIM), https://www.rfc-editor.org/rfc/rfc7505.html (null MX), https://www.rfc-editor.org/rfc/rfc4035.html (DNSSEC), https://www.rfc-editor.org/rfc/rfc9083.html (RDAP). Active provider review, extended DNS input formats and external guidance pending. No production publication.
