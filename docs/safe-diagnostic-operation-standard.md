# Safe Diagnostic Operation Standard v1.0
Owner-approved 4 December 2026. Applies to v1.2 and future diagnostic development; complements the Responsible Publication Standard. Browser-first, local-first and non-destructive by design, not a guarantee that requests have no effects.

## Classification
- A: local browser processing; no diagnostic data sent externally. Preferred.
- B: explicitly initiated active browser diagnostics, bounded and disclosed. Requires reviewed destination, data, purpose, limits, user authorisation and cancellation; no automatic/background diagnostics.
- C: external guidance for established tools, official publisher sources only, subject to organisational policy and authorisation. Commands are informational, never automatically executed.
- D: excluded: bundled native executables or downloadable diagnostic scripts (including Python); arbitrary script execution, privilege elevation, configuration or firewall/DNS changes, certificate-validation bypass, unauthorised scans, credential collection or circumvention of corporate restrictions.

## Implementation requirements
Prefer offline/local processing and session-only inputs. Do not transmit imported evidence or persist it without an explicit user-controlled local export. Treat evidence as untrusted data; render as text, bound size and work, minimise collected fields, support reset and guarded navigation. Do not include credentials, cookies, headers, bodies or sensitive URLs in aggregate exports. Explain residual sensitivity and require human review before sharing.
Class B: use explicit per-operation confirmation with actual destination(s), data, method, count and purpose. No automatic redirects, credential-bearing requests, state-changing methods or hidden fallback providers. Enforce limits, timeout and cancellation. GET/HEAD may still cause side effects; use authorised targets and respect browser/CORS/security policy. Never claim an opaque response is HTTP success or that browser timing isolates DNS/TCP/TLS. Do not send private/internal hostnames to public resolvers; syntax checks alone cannot guarantee a name is public.
Review new providers and material processing changes under the existing governance framework before enabling them publicly. Review external tools for official ownership, supported platform, privileges, installation, data sensitivity, effects, compatible export format, review date and limitations. No claim of independent certification or employer approval.
Release gate: test all classes, negative and malformed-input cases, cancellation, no unexpected egress/storage, accessibility, offline behaviour and baseline regression. Retain existing independent assessment limitations. Publication requires explicit owner approval.
