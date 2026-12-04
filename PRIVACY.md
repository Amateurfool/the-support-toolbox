# Privacy and data handling

Privacy information for The Support Toolbox v1.2.0-rc.1 release candidate, revised 4 December 2026. See the [website terms and privacy notice](legal/index.html).

The Toolbox is a static browser application. Utility inputs, outputs, imported file contents and Connected Workbench payloads are designed to be processed locally in the browser, without application-managed transmission to a remote processing service or automatic persistence. No account is required by the application. No third-party runtime analytics library is included. This is an implementation description, not independent verification or a guarantee of confidentiality.

| Data | Application behaviour |
|---|---|
| Utility inputs, outputs, imported file contents and transfer payloads | Ephemeral workbench processing; no deliberate automatic persistence or transmission by the application. |
| Theme, favourite/pinned/recent utility identifiers, collection names/membership, history preference | Browser localStorage, per origin; never use confidential collection names. |
| Offline-disabled preference | Browser localStorage, per origin. |
| Focus, layout and discard protection | Session-only controls; no workbench recovery. |
| Workspace backup | Explicit user export/import of preferences only; keep downloaded backups private. |
| Static offline cache | Fixed 47 application assets, versioned and scope-isolated; not a runtime cache of user content. |
| Clipboard and exports | Explicit user actions; the browser and operating system control subsequent handling. |

Hosting on GitHub Pages or Cloudflare Pages involves ordinary web requests; those providers and network intermediaries may process access information such as IP addresses, timestamps and request metadata under their own policies. The project does not control their retention or browser-managed caching, history, text assistance, extensions, clipboard, downloaded files, device memory or backups. Do not include secrets in URLs or search fields. External links leave the application.

Network investigation tools process authorised local HAR, selected packet exports and other supplied evidence. Minimised reports exclude selected identifiers and raw fields, but counts, timing data and other retained information may still be confidential. The Network Investigation Manager clears its session when left or reset; explicitly exported snapshots contain selected evidence and hypotheses, not private notes or target labels. Snapshots are not encrypted by the Toolbox and are not proof of authenticity. Copying, exporting, restoring or sharing a report is your responsibility. Browser and device retention limitations still apply. The external diagnostic directory contains fixed links to separate publisher sites. It does not execute commands or send diagnostic inputs to those providers. Following a link or using external software or a lookup service separately may disclose information to those providers; use approved software and authorised targets only.

Use Settings to clear recent history or disable recording, reset workspace preferences, export a preference backup or remove the offline cache. Reset retains the theme; removing the offline cache preserves workspace preferences. Clearing browser site data may erase both caches and preferences. These actions cannot guarantee secure erasure or remove copies elsewhere.

Independent security auditing is outstanding. Use synthetic or authorised non-sensitive data unless your organisation has approved the application. Never enter live credentials or access tokens. See [Security](SECURITY.md), [offline guide](docs/offline-guide.md), and [security guide](docs/security-guide.md). Report concerns without posting personal or sensitive information publicly.

Recent history and offline preparation are off until explicitly enabled in Settings. Legacy recent IDs are dormant until chosen or cleared. Users can object to persistent theme and workspace preferences; this removes saved copies and permits session-only operation. Existing automatically registered workers are unregistered where possible until a choice is made; prior caches can be removed in Settings. Local storage and service-worker caches are storage/access technologies, not automatically exempt from applicable consent requirements. See the [data handling audit](docs/data-handling-audit.md) for the storage assessment. No compliance claim is made.

## Contact and privacy enquiries
Email [the-support-toolbox@amateur-fools.co.uk](mailto:the-support-toolbox@amateur-fools.co.uk) for privacy enquiries or to arrange a secure reporting route. Information voluntarily provided by email, including your address and message, may be used to respond to enquiries, investigate issues and maintain the project. Avoid sensitive data and identity documents in initial messages. Mailbox delivery and access security are owner-confirmed. The maintainer has adopted rights-handling and incident procedures.

The controller for maintainer-controlled personal information is Paul Thompson (Amateurfool), an independent individual based in the United Kingdom operating this non-commercial project. Contact using the project email above. Provider recipients, transfer safeguards and retention arrangements are described below. See [data handling audit](docs/data-handling-audit.md) and [owner operating procedures](docs/privacy-security-operations.md).

## Email retention — approved policy v1.0

Routine general enquiries, suggestions, feedback and bug-report correspondence are normally deleted within 90 days after resolution, or sooner if no longer needed. Unresolved correspondence is reviewed every 90 days. Spam and unsolicited marketing are deleted promptly; unsolicited sensitive material is deleted as soon as safely practicable. Security reports, privacy requests and legal correspondence may be retained only as long as reasonably necessary for their purpose, applicable obligations or legal claims; exceptions are documented and reviewed. This schedule applies to project-controlled email copies, not independent provider retention, backups or public GitHub records. Personal details are removed from feedback before creating public issues wherever unnecessary.

See [Email Retention Policy v1.0](docs/email-retention-policy.md).

## Email providers

The project contact address uses IONOS for domain registration, incoming email forwarding and outgoing replies from the project address. A separate Google Gmail consumer mailbox receives and stores project correspondence, independently of everyday personal email. These services may process email addresses, message contents, attachments and routing metadata, including outside the UK. GitHub and Cloudflare publish retention criteria based on processing purposes and applicable legal requirements. Google retains account content until removed and may retain other data for security, legal and backup purposes. Google LLC participates in the UK Extension to the EU–US Data Privacy Framework for covered transfers. Cloudflare publishes a Data Processing Addendum including the UK Addendum to the Standard Contractual Clauses, where applicable. IONOS confirms that its UK email services and associated logs are processed in the United Kingdom and Germany. Where no local mailbox copy is enabled, forwarded messages are deleted following successful delivery. Email routing and delivery logs are retained for up to seven days for security and troubleshooting and then automatically deleted. IONOS states that ancillary processing outside the UK or EEA is subject to the UK International Data Transfer Addendum to the EU Standard Contractual Clauses. These retention arrangements are separate from Gmail and project-controlled correspondence. IONOS confirms forwarding and outbound SMTP coverage under its accepted Data Processing Agreement. Cloudflare states that it participates in the UK Extension; where applicable its contractual safeguards cover restricted transfers. International processing is not limited to the UK.  Contact the project for information about applicable safeguards and how to obtain copies. See [Google transfer framework](https://policies.google.com/privacy/frameworks?hl=en-GB), [Cloudflare DPA](https://www.cloudflare.com/cloudflare-customer-dpa/) and [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). See [IONOS privacy information](https://www.ionos.co.uk/terms-gtc/privacy-policy/) and [Google privacy policy](https://policies.google.com/privacy?hl=en-GB). For the account-specific review see [service provider register](docs/service-provider-register.md).

## Lawful bases

For project-controlled website delivery and correspondence, the basis is legitimate interests (UK GDPR Article 6(1)(f)), where necessary and balanced against your rights: delivering and protecting the public static website, responding to enquiries, maintaining and improving the free Toolbox, investigating defects and protecting users and the project. Necessary handling of statutory privacy requests and mandatory breach reporting relies on legal obligation (Article 6(1)(c)) where a specific duty applies. Necessary evidence for legal claims may be retained on legitimate interests or a specific legal obligation, as appropriate. These bases do not determine the lawful bases of independent providers or authorise device storage under PECR.

**Right to object:** You have the right to object to processing based on legitimate interests. Contact the project using the contact email above; the maintainer will assess your objection and stop the relevant processing unless compelling legitimate grounds that override your interests, rights and freedoms or the establishment, exercise or defence of legal claims justify continuing.

See the [lawful basis assessment](docs/lawful-basis-assessment.md). No legal compliance certification.

## Voluntary contact and decision-making

Contacting the project is voluntary; there is no account or contract requirement to supply personal information to use the utilities. Without a usable return address or enough relevant information, the maintainer may be unable to reply or investigate. The project does not use correspondence for automated decisions or profiling. If you choose to post on GitHub, your account name and submitted content may be visible publicly; use private reporting for sensitive concerns and avoid providing unnecessary personal information.

## Your rights
Where applicable, rights include access, correction, erasure, restriction, objection and portability, subject to conditions. Contact the project for project-controlled information, including processing by a provider on the project's behalf. For independently controlled provider data, consult the relevant provider's rights process. You may complain to the [ICO](https://ico.org.uk/make-a-complaint/) or applicable regulator.
