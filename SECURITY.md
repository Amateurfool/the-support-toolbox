# Security and privacy

The Support Toolbox is local-first and has not undergone independent security auditing. Formal accessibility assessment and real-device performance benchmarking are also outstanding. Automated regression and internal review are not independent certification.

Use synthetic or authorised non-sensitive data unless your organisation has approved the application. Never enter live credentials or access tokens. Review results before using generated SQL, shell commands, redacted data or security findings. Heuristics, password-strength estimates and unverified JWT decoding are not guarantees or authoritative validation.

The SQL simulator models only a limited structured subset on synthetic fixtures; no SQL is executed and no result establishes safety, target compatibility, permissions, actual execution plans, performance or actual database results. The evidence parsers and lexical checks are bounded review aids, not proof of validity. Verify in an authorised test database.

See [Privacy](PRIVACY.md) for storage, hosting and offline behaviour, and [security guide](docs/security-guide.md) for tool-specific limitations.

## Reporting a vulnerability

Do not submit customer data, credentials, confidential logs, exploit details or sensitive screenshots in public issues. Use GitHub's private vulnerability reporting for this repository if enabled: https://github.com/Amateurfool/the-support-toolbox/security. If it is unavailable, email [the-support-toolbox@amateur-fools.co.uk](mailto:the-support-toolbox@amateur-fools.co.uk) to arrange secure disclosure. Do not include sensitive details, credentials or customer data in your initial email or disclose them publicly. Include affected version, browser, synthetic reproduction steps, expected and actual behaviour, and potential impact. No response-time or support guarantee is made.

## Supported versions

The accepted published baseline is v1.7.1-rc.1 (5 December 2026). It remains a prerelease. No long-term security maintenance commitment is implied. Check the repository for current release status.

## Development safeguards

Keep processing local by default; external requests require explicit disclosure and review. No utility payload persistence or runtime caching. Maintain bounded inputs and outputs, scope-isolated static caches, explicit user actions and the existing security advisories. Use synthetic fixtures for tests. Browser-managed storage, clipboard, extensions, downloads and device memory are outside application control; secure erasure is not guaranteed.

## Accepted v1.7.1 hardening
The accepted release introduces restrictive document CSP, additional Cloudflare response headers, dedicated-worker connection denial where supported, fixed local worker scripts, exact hashes for the minimal 404 bootstrap and stylesheet, and no CSP reporting endpoint. GitHub Pages document policy cannot replace response controls for workers or frame protection. The service worker retains same-origin access only for its fixed application snapshot; 106 fixed assets include a derived maskable icon. A same-origin policy is origin-wide, not a repository or subpath isolation boundary. CSP is defence in depth, not arbitrary-code containment or independent assurance. Maintain the existing safety standards, input limits, privacy choices, no remote evidence processing or persistence and responsible publication requirements. See [approved design](docs/quality-hardening-security-design-v1.7.1.md); actual host responses and owner checks passed. See [release closure](docs/release-closure-v1.7.1-rc.1.md). Previous rollback v1.7.0-rc.1.

## Support Case Workbench v1.8 development candidate

The Support Case Workbench defaults to temporary processing. Users may separately opt in to an encrypted local workspace. Saving a case initially requires a deliberate action; subsequent applied edits to saved case fields are saved locally while unlocked. Private temporary notes, draft buffers, raw staging, unreviewed imports and diagnostic attachments are not saved. No case data is sent to the project, hosting providers or another processing service by this feature. The browser origin holds a dedicated choice marker and encrypted IndexedDB records; opaque identifiers, revisions, sizes, schema, salt, IVs, state and counters are stored as metadata. The passphrase and encryption key are not deliberately persisted. No account, sync or key recovery. Review resolved, closed or archived cases after the selected interval (30 days by default, 7/90 or manual alternatives); no automatic deletion or background review. Remove individual records or disable and remove the workspace in My Cases, with confirmation and retry on failure. This does not erase exports, OS/browser backups or device memory. Manual JSON packages and reports are plaintext. Browser storage may be lost or evicted; use approved backups if needed. GitHub Pages paths on the same origin are not independent security boundaries; Cloudflare Pages has a distinct origin. Encryption does not protect against compromised same-origin code, extensions, malware, weak passphrases or an unlocked workspace. Use fictional or authorised minimised non-sensitive information and follow your organisation’s policy. The project does not determine the lawful basis or retention needs of your actual cases. Independent legal, security and formal accessibility assessments remain outstanding.

Native WebCrypto AES-GCM authenticated encryption and PBKDF2-HMAC-SHA-256 with fixed profile, fresh random IVs and nonextractable in-memory key. No plaintext persistence fallback; temporary mode remains available. Local encryption is not an independent security audit or secure customer repository. No passphrase or real case data should be supplied in bug/security reports. See [storage design](docs/support-case-storage-design-v1.8.md). Earlier statements on no persistence describe previous releases and other utilities.
