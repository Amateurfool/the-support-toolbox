# Networking, DNS & Domain Workbench v1.2 — approved development plan
Owner approved 4 December 2026: browser-focused scope, removal of Python/native companions, External Diagnostic Tools Directory, classification A–D, Safe Diagnostic Operation Standard v1.0 and ten-stage programme. No production publication until explicitly approved.
Accepted immutable application: 1925723b6de5951a6d4359fbe2a7d45a235c6a58 (v1.1.1-rc.2). Branch from main 355426103bd35a2cce73ffb574353bb5627624b7 to retain release closure/governance. All 63 existing utilities and maintenance/privacy safeguards preserved. No stable v1.0.0 promotion or expenditure.
## Stages
1. Baseline, scope and safety requirements — approved; branch and documentation established.
2. Website Connectivity Workbench integration — started: local HAR evidence foundation; no active requests enabled.
3. DNS & Domain Workbench — pending.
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
