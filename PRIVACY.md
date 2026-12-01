# Privacy and data handling

Candidate disclosure for The Support Toolbox v1.0.0-rc.1.

The Toolbox is a static browser application. Utility inputs, outputs, imported file contents and Connected Workbench payloads are designed to be processed locally in the browser, without application-managed transmission to a remote processing service or automatic persistence. No account is required by the application. No third-party runtime analytics library is included. This is an implementation description, not independent verification or a guarantee of confidentiality.

| Data | Application behaviour |
|---|---|
| Utility inputs, outputs, imported file contents and transfer payloads | Ephemeral workbench processing; no deliberate automatic persistence or transmission by the application. |
| Theme, favourite/pinned/recent utility identifiers, collection names/membership, history preference | Browser localStorage, per origin; never use confidential collection names. |
| Offline-disabled preference | Browser localStorage, per origin. |
| Focus, layout and discard protection | Session-only controls; no workbench recovery. |
| Workspace backup | Explicit user export/import of preferences only; keep downloaded backups private. |
| Static offline cache | Fixed 35 application assets, versioned and scope-isolated; not a runtime cache of user content. |
| Clipboard and exports | Explicit user actions; the browser and operating system control subsequent handling. |

Hosting on GitHub Pages or Cloudflare Pages involves ordinary web requests; those providers and network intermediaries may process access information such as IP addresses, timestamps and request metadata under their own policies. The project does not control their retention or browser-managed caching, history, text assistance, extensions, clipboard, downloaded files, device memory or backups. Do not include secrets in URLs or search fields. External links leave the application.

Use Settings to clear recent history or disable recording, reset workspace preferences, export a preference backup or remove the offline cache. Reset retains the theme; removing the offline cache preserves workspace preferences. Clearing browser site data may erase both caches and preferences. These actions cannot guarantee secure erasure or remove copies elsewhere.

Independent security auditing is outstanding. Use synthetic or authorised non-sensitive data unless your organisation has approved the application. Never enter live credentials or access tokens. See [Security](SECURITY.md), [offline guide](docs/offline-guide.md), and [security guide](docs/security-guide.md). Report concerns without posting personal or sensitive information publicly.
