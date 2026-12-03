# The Support Toolbox v1.1.1-rc.1 — About, Legal & Transparency

## Baseline and scope
Published tag v1.1.0-rc.1 and main both resolve to ea55da4d6a9239bef57473275eff780bab31b8a8 at preparation. Isolated branch feature/about-legal-transparency-v1.1.1. No merge, tag, release or production deployment authorised. No new utilities, no changes to utility engines, preference schema or manifest identity. Retain 63 utilities, eight categories, 126 help entries, 82 quick commands and 15 transfer routes. Add About and legal pages, footer/context links, local CSS, documentation reconciliation and a 38-asset static cache with canonical navigation aliases.

## Owner decisions and release gates
- Confirm candidate wording and intended operator/controller identity. The owner supplied the public project contact email `the-support-toolbox@amateur-fools.co.uk`, now included in About, Legal, Privacy, Security and README. Confirm the mailbox receives messages and establish secure disclosure and privacy-request handling before publication. Public GitHub issues are not a safe personal-data channel. No personal name or postal address inferred or published; GitHub account is the existing project attribution only.
- Verify GitHub Pages and Cloudflare hosting settings (analytics, cookies, logs, access, recipients, retention, international transfers and respective controller/processor roles). Confirm actual contact data processing, lawful bases, retention criteria and rights handling; complete any required privacy disclosures before publication.
- Assess every localStorage and service-worker storage operation under current UK PECR/storage-access rules, including default recent history and automatic offline cache. The existing behaviour has been preserved; an opt-in or other corrective mechanism may be required if no exception applies. Do not assert blanket exemption, UK GDPR compliance or no cookies at hosting level. Obtain qualified UK legal review of terms, privacy information and applicability of consumer/business/site identification rules. A disclaimer does not remove mandatory liability or duties.
- Preserve independent security audit, formal accessibility assessment, independent asset-provenance/rights review, real-device performance benchmarking and cross-browser/installed-PWA limitations. No certification implied.
- Require green regression/syntax and browser CI, both actual prior-release upgrade scopes, review of rendered pages in dark/light and narrow layouts, and owner publication approval. Verify both live hosts after any later approved publication; no live acceptance implied by development checks.

## Reference sources for review (not legal advice)
- UK Consumer Rights Act 2015 s65: https://www.legislation.gov.uk/ukpga/2015/15/section/65
- ICO privacy notice guidance: https://ico.org.uk/for-organisations/advice-for-small-organisations/privacy-notices-and-cookies/how-to-write-a-privacy-notice-and-what-goes-in-it
- ICO storage/access exceptions: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/
- GitHub Pages IP logging: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Cloudflare privacy policy: https://www.cloudflare.com/privacypolicy/

## Evidence
Tests prepared; actual CI results must be checked against the final commit. No passed counts claimed before evidence. Browser tests use isolated local root and subdirectory layouts, not production hosts.
