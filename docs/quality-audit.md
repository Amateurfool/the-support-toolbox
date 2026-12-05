# Sitewide Quality Audit v0.9.8

## Scope and baseline
Baseline: accepted v0.9.7 main c0acedbb4337de485f13d0802f6982658e3eb379, user-reported 78/78 checks per host; 226 automated tests. Branch development/sitewide-audit-v0.9.8. Review covers registry and all seven processing engine families (SQL, data, network/diagnostics, service, developer, calculators, security), their controller interfaces, shared workbench, preferences/connected routes, application shell, help content, productivity, offline worker, CSS, manifest/branding inventory, CI and repository documentation. No new product features or runtime dependencies. This is internal source review and automated regression, not independent certification.

## Findings and remediation
| ID | Priority | Finding | Disposition |
|---|---|---|---|
| QA-01 | High | CSV record-to-JSON output repeats header names per row; small source can amplify significantly. | Conservative 8-million UTF-16-unit estimate before creating expanded records. Viewer/comparison/conversion share the limit; split workloads. Regression covers valid keyed comparison and normal records. |
| QA-02 | High | Support response template can repeat a long replacement thousands of times. | Bound estimated output to 8 million units during literal substitution; cache normalised replacements. Regression for large and non-recursive substitutions. |
| QA-03 | Medium | JSON empty deepest container could evade intended nesting limit. | Check before opening container 101; regression for 100/101. |
| QA-04 | Medium | Base64/hex UTF-8 path could silently replace unpaired surrogates and lose leading BOM on decode. | Reject malformed input; preserve U+FEFF; round-trip regression. |
| QA-05 | Medium | File Inspector empty copy and stale clipboard focus/feedback; service/calculator copy status could appear after reset/edit. | Refuse empty inspector copy, revision-guard clipboard results across three controllers; actual-controller harness tests. Clipboard writes already initiated cannot be recalled. |
| QA-06 | Medium | Queued dialog close events could clear reopened search; palette status retained old query-derived result after close. | Ignore obsolete close, clear status, open before scroll positioning; simulated lifecycle regression. |
| QA-07 | Medium | Control border contrast below 3:1 in existing themes; intrinsic widths and narrow headers risk overflow. | Separate interactive border colours, narrower layout containment, focus outline inset in palette, descriptive search associations. Palette math regression; real reflow, keyboard and assistive tech verification still needed. |
| QA-08 | Low | Security/architecture docs reflected earlier preview; limits and guard exclusions needed clarification. | Correct preference and static cache inventory; update affected guides/help. Request autocomplete/spellcheck/autocapitalisation off for shared and service text inputs; browser/extension behaviour is not guaranteed. |
| QA-09 | Low | CI syntax loop omitted service worker. | Include sw.js; keep Node 22 and full regression suite. |

Severity reflects internal impact: high = substantial local resource/availability risk, medium = accuracy/usability/lifecycle defect, low = documentation or verification gap. No critical issue was identified in the scoped review; this is not proof of absence. New conservative limits intentionally reject pathological inputs rather than allowing unbounded processing.

## Coverage and evidence
- All 63 registered tools across eight categories: existing processor unit/regression suite plus actual UI controller mount/reset/destroy harness. Mount smoke tests do not establish every example produces correct output.
- Help: 63 guide records, 23 topics, 40 glossary entries (126 total). Review focused on matching purpose, examples, limits and changed paths; coverage tests and selected deterministic examples. No claim of independently executing every example in a browser.
- Accessibility: W3C WCAG 2.2 reference https://www.w3.org/TR/WCAG22/ (including non-text contrast 1.4.11, reflow 1.4.10, focus visible 2.4.7 and target size 2.5.8). Calculated border contrast on dark surface 4.77:1 (was 1.93), light surface 4.76:1 (was 2.56); against dark/light page backgrounds 5.80 and 4.34. These are colour-pair calculations, not a full WCAG AA assessment. Review keyboard and native dialogs, labels, status messages, skip link and semantic structure. Real contrast/layout for all states, screen-reader announcements, zoom/reflow at 320 CSS px, high contrast, keyboard focus and touch targets require browser acceptance.
- Performance: code-level bounds, no added runtime requests/dependencies, 35 assets unchanged in count. No measured real-device load/latency/memory benchmark. Large valid inputs can still stall a low-memory device.
- Privacy/security: existing 25 standalone advisories, no runtime payload caching, explicit copy/export/transfer, no new storage schema; fixed static app cache and controlled update retained. Heuristic SQL/security/network utilities are not authoritative. Browser storage, autofill, extensions, OS/clipboard and downloads outside application control. Independent security testing is outstanding; use approved alternatives for sensitive data.
- Deployment: relative manifest/asset references; canonical directory fetch, strict redirect rejection, scoped failure diagnostics, old-cache retention and normal waiting lifecycle retained from maintenance release. v0.9.8 changes worker version and release marker only; 35 assets. GitHub Actions source tests and actual hosting/browser verification are separate.
- Repository: GPLv3 license retained; no new dependencies; review README, SECURITY, architecture, roadmap, guide and testing records. 404 page uses host-aware home link; not in offline cache and no change in this release.

## Outstanding acceptance and risk register
1. Browser visual consistency on both hosts in dark/light, desktop/tablet/mobile and 200%/400% zoom; keyboard-only and screen-reader verification; verify actual contrast for interactive states.
2. Run the full utility acceptance matrix using synthetic examples, including browser-only XML parser, file input, clipboard, regex Worker and Web Crypto. Check invalid/large inputs and new limits. No exhaustive actual-device performance benchmark yet.
3. Test normal upgrade from v0.9.7, 35/35 cache, disconnected use and installed PWA, canonical URL handling, scoped diagnostics and failed update preserving prior cache; no forced reload.
4. Independent security review and formal accessibility evaluation remain outstanding before representing the Toolbox as audited or compliant. Public release decision must explicitly retain limitations and unaudited status.
5. Confirm final candidate still descends from latest accepted main and no intervening maintenance release before merge. No publication without explicit approval.

## Release gates
Source and automated regression evidence recorded in docs/testing.md and pull request. Browser acceptance follows approved publication; v1.0.0-rc.1 should not be prepared on an unaccepted baseline. Document unresolved findings rather than claiming comprehensive independent validation.

## v1.6 internal integration checkpoint
Initial integrated commit 0b14eec36c2847538c89c57d2c57d6c5a0d98f61: existing browser suites succeeded; three regression failures from old inventory assertions and incomplete help-route documentation. Corrected at bd2f3f81be2156d78a593fe3b7ffbea84db5060a with Workbench regression success 47501971292. Fresh exact-commit browser verification and new all-mode API suite required; no independent assessment or final readiness claim. See [API governance review](api-governance-review-v1.6.md).

Final candidate 6669b6cf47563f61165ca680ed02ffff401814d9: 861/861 checks, seven workflows passed. Added synthetic end-to-end API coverage, snapshot integrity fixes and Node capacity boundary checks. All earlier regression and governance limits preserved; see [readiness](release-readiness-v1.6.0-rc.1.md). OT04 owner acceptance pending.
