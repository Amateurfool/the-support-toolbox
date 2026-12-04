# Internal publication audit — v1.1.1-rc.2

## Final preparation status — 4 December 2026

4 December 2026: OT01–OT05 and OT01a completed on owner/provider evidence; IONOS accepted DPA v2.0, support reply covers forwarding/SMTP, retention and UK/Germany processing; ancillary UK Addendum provider-confirmed. Google ordinary non-HR UK Extension previously verified 3 December; fresh official page requires JS, recheck before publication. Cloudflare official current participant page requires JS; historical entry not sufficient to establish current status. Contractual UK Addendum fallback data protection test prepared under ICO US government-analysis method; owner review/adoption required. GitHub own-purpose processing assessed, no free commercial DPA claimed, no project-initiated identifiable uploads. Provider review prepared; no account changes or costs. Public-facing candidate notices revised to factual wording, preserving statutory rights, GPL, storage choices and assessment limitations. Exact-commit CI and final owner review remain; no merge, tag, deployment or publication authorised.

Earlier chronological entries are historical; current [provider register](service-provider-register.md), [transfer assessment](international-transfer-assessment.md) and [release readiness review](release-readiness-v1.1.1-rc.2.md) control current disposition.

## OT01a acceptance confirmed — 4 December 2026

4 December 2026: owner confirms account-specific IONOS DPA was previously accepted. Combined with supplied v2.0 March 2026 agreement and written provider confirmation, this resolves the acceptance condition and closes OT01a at owner/provider evidence level. Inbound forwarding and outbound SMTP coverage, temporary forwarding copies deleted after successful delivery without local mailbox copy, routing/delivery logs up to seven days, UK/Germany processing and stated UK Addendum safeguards for ancillary processing are recorded. No independent account/transport audit or direct inspection of ancillary transfer instrument. Provider onward transfers remain distinct from project-directed Gmail forwarding. Reassess on material change; retain correspondence privately. Cloudflare certification or appropriate fallback assessment, final governance/notices and exact-commit testing and explicit owner approval remain open. No additional expenditure, account change or publication authorised.

Earlier pending acceptance entries are superseded.

## IONOS written clarification — 4 December 2026

4 December 2026: owner supplied written IONOS Customer Support response to OT01a. IONOS confirms standard DPA covers inbound forwarding and outbound SMTP for domain, including non-commercial open-source use, once accepted in Control Panel (My Account > Data Protection / Privacy). Account-specific v2.0 March 2026 previously supplied and owner reported included; confirm actual acceptance status if not already evidenced. No local mailbox copy reported: forwarded messages held temporarily and deleted after successful delivery; routing/delivery logs up to seven days for security/troubleshooting, automatically deleted. Provider states UK and German certified data centres for UK email and logs; ancillary access/processing outside UK/EEA covered by UK International Data Transfer Addendum to EU SCCs. These are provider confirmations, not an independent infrastructure audit or direct inspection of the ancillary transfer instrument. IONOS-originated onward transfers remain provider responsibility, distinct from project-directed forwarding to Gmail. Support response expressly does not recommend upgrade. OT01a response received; service scope, retention and locations clarified, DPA acceptance condition remains to confirm if not already accepted. Retain full correspondence privately; no adviser name, ticket reference or raw email committed. No new expenditure, account changes or publication authorised.

Earlier pending-response entries are historical; see current [provider register](service-provider-register.md) and [transfer assessment](international-transfer-assessment.md).

## Current consolidated status

Current assessment, 3 December 2026: all immediate owner tasks submitted; account-specific IONOS DPA v2.0 and support enquiry recorded. Consolidated provider register v1.1 and transfer assessment v1.1 supersede earlier inconsistent historical notes; public hosting and Google terms reviewed, ordinary Google LLC non-HR UK Extension coverage verified on official register. Cloudflare DPA supported by SSA; registry listing could not be rendered, adequacy verification or appropriate fallback assessment remains. GitHub independent-purpose logging distinguished from project-directed processing; no commercial DPA assumed. IONOS written clarification received on scope, retention, locations and outbound SMTP; DPA acceptance condition to confirm. Fee provisionally resolved, Gmail suitability supported by direct ICO advice, dedicated mailbox verified 7/7. No new expenditure, no publication. Candidate notices updated with supported recipient/retention/transfer information; final review remains open.

Earlier dated entries are historical. See [provider register](service-provider-register.md) and [transfer assessment](international-transfer-assessment.md).
3 December 2026. Owner approved internal review only. Not legal advice, independent assessment or authorisation to release.

## Evidence and scope
Audited branch input ee402084edee7f5f5f0898007dbd5c684c29ed7f; technical candidate 9a95866d5a8e8286d65228bbf19caaf8ec4d42fc; accepted production ea55da4d6a9239bef57473275eff780bab31b8a8.
- Git tree comparison to technical candidate: only PRIVACY.md, seven supporting docs (including new retention, provider and lawful basis records), legal/index.html and tests/legal.test.cjs changed (10 files total). No runtime JS, CSS, service worker, utility engine, branding, manifest or browser harness changes.
- Compared with production: changes confined to approved About/Legal, storage/consent controls, documentation, associated UI and tests; no utility engine modifications.
- [Regression and syntax](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47094799079): 259/259 tests, 0 failures/skips; syntax passed.
- [Isolated Chrome](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47094799091): 99/99 checks; includes existing utility interface/navigation, root/subdirectory, storage and baseline upgrades. Not a full independent security audit or live-host test.

## Findings and disposition
| Area | Finding / action | Status |
|---|---|---|
| Public notice completeness | Clarify voluntary contact, consequences of not supplying details, public GitHub visibility and no project automated decision-making/profiling. | Corrected; fresh tests required |
| Rights | Explicit objection wording aligned to compelling legitimate grounds overriding individual rights/interests/freedoms; correct repository contact direction. | Corrected; fresh tests required |
| Retention | Monthly resolved correspondence review was recorded in approval but policy operating rule still stated quarterly; align both procedures. | Corrected |
| Controller and contact | Authorised identity and project address in both notices, no unnecessary residential details. | Owner-confirmed |
| Terms / licence / provenance | Statutory rights exceptions, GPL v3, independent assessment caveats retained. | Internal review only; professional and rights review outstanding |
| Device storage | History and offline opt-in, objection to preferences, legacy migration, withdrawal and scoped static cache. | Technical checks pass on audited input; PECR purpose-specific assessment remains internal |
| Accessibility / presentation | Static information pages, skip links, landmarks, heading structure, relative assets, browser harness evidence. | Internal checks only; no formal accessibility or real-device certification |
| Utilities / maintenance | All 63 interfaces covered by prior and current browser suite; utility engines unchanged, prior maintenance and 38-asset cache preserved. | Technical checks pass on audited input; not all real-world workflows independently validated |
| Service providers | Account facts recorded; IONOS included DPA; consumer Gmail lacks DPA; hosting roles, retention, contracts and applicable transfer safeguards not fully resolved. | Open gate |
| ICO | Direct ICO advice received; fee provisionally not required, consumer Gmail supported for limited use; dedicated mailbox and retention confirmed. | Provisionally resolved, reassess on change |
| Site identification | Non-commercial facts support provisional assessment; no home address added. | Provisional, reassess on material change |

## Final release gate
Do not merge, tag, publish or deploy until unresolved mandatory obligations and serious risks are resolved and owner explicitly approves. Confirm applicable provider roles/contract coverage, restricted-transfer assessment and safeguards, retention details, email suitability and ICO fee outcome; finalise privacy notice to actual facts. Check exact final commit regression/syntax and isolated Chrome workflows, preserve accepted baseline/rollback reference, record any failures; repeat browser verification on both live hosts only after approved publication. Independent security, formal accessibility, asset provenance, cross-browser/installed PWA and real-device performance limitations remain. Do not claim legal certification.

ICO references: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/ ; https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-object/ ; https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-brief-guide-to-international-transfers/ .

## Corrective amendment evidence
Commit 066c971c7429e047571f254ba9f058400374a3e3 passed 261/261 regression tests and syntax (47095247819) and 99/99 isolated Chrome checks (47095247885). Corrective findings technically verified; mandatory provider/ICO and final approval gates remain open.
