# International transfer and provider assessment v1.1 — provisional
3 December 2026. Current assessment supersedes earlier draft; [prior revision](https://github.com/Amateurfool/the-support-toolbox/tree/06afc3b8b8294a5d970a5c50a1cb9e1c4e3b8d14/docs/international-transfer-assessment.md) preserves evidence chronology. Apply ICO three-step test: UK GDPR applies, project initiates disclosure to overseas separate legal entity. Provider-initiated onward transfers remain provider responsibility; maintainer diligence remains. UK Extension adequacy is restricted to active certified recipient and relevant data types, not a substitute for Article 28. No blanket compliance certification.

| Flow | Assessment | Safeguards / decision |
|---|---|---|
| Browser utility payloads | No intentional remote application transmission or automatic payload persistence in audited implementation. | No project restricted transfer identified for this flow; browser/device/network caveats remain. |
| GitHub Pages visitor access | Visitor directly requests static content; GitHub security logging for own purposes. No project-generated visitor data uploaded or customer log exports evidenced. | Treat own-purpose logging as independent provider activity, not a project-initiated disclosure of existing personal data on present facts. GitHub states UK Extension certification and transfer protections; independent registry entry could not be verified in this review. Do not rely on adequacy for any new project-initiated upload until verified; assess processor terms if processing on instructions. |
| GitHub issues/private vulnerability reports | Users submit directly to platform; maintainer independently uses report; avoid copying identifiable correspondence into repository or sending third-party personal data through GitHub. | No routine maintainer-initiated transfer identified under current minimisation approach. Direct collection on project's behalf or subsequent disclosure may change analysis; reassess before introducing such flow. |
| Cloudflare Pages | Cloudflare Inc. standard self-serve terms, static delivery, own-purpose logs and covered processor data distinguished. No utility payload flow. Conservatively treat any personal data collected on project behalf and sent to US processor as potential project-initiated restricted transfer. | SSA 6.1/DPA v6.4 clauses 6.2, 6.4: UK Extension for covered US transfers; UK Addendum to SCCs fallback/other non-adequate destinations. Cloudflare attests certification; official registry entry not successfully rendered during review. Do not label adequacy independently verified; verify active recipient/non-HR scope before relying, or record proportionate data protection test if Article 46 relied on. No project-specific residency promise. |
| IONOS | UK contracting entity owner-confirmed; account DPA v2.0 includes UK/EEA default and necessary lawful third-country processing. Inbound forwarding instruction potentially initiates transfer to Google LLC. | DPA clause 4.3 and section 10 address IONOS obligations and onward processors. UK/EEA adequacy as applicable; other destinations/mechanisms pending provider response. No exact log period. |
| Google consumer Gmail | Dedicated free UK account; working independent-controller recipient under consumer terms. Project instructs forwarding to Google, conservatively treat as project-initiated overseas disclosure of ordinary non-HR correspondence. | Google LLC official DPF participant 5780: active UK Extension; non-HR and HR scope; next certification 13 September 2027. Google privacy framework confirms coverage of LLC and covered US subsidiaries. Published terms identify Google LLC; UK account owner-confirmed, not direct inspection of signed-in terms. For ordinary non-HR disclosures to covered US recipient, UK adequacy supported, no Article 46 test necessary on this mechanism. Reassess if entity/scope differs, certification changes or sensitive data processing is proposed. No deliberate special-category/criminal-offence, HR or journalistic data transfers. No automatic forwarding of identifiable correspondence elsewhere. |
| Outbound email | Owner verified delivery from project sender through IONOS; actual contracted transport scope pending. | Assess IONOS answer, distinguish project-directed overseas disclosures from provider onward transfers; avoid sending unnecessary identifiable third-party material. |
| External links | User chooses navigation, no deliberate utility payload transmission by project. | No project-initiated transfer identified for normal links; revisit integrations. |

## Release conditions
1. IONOS ticket reply on scope, outbound service, retention and destinations/safeguards.
2. Verify Cloudflare active UK Extension non-HR listing for covered US flow, or document appropriate alternative/data protection test where applicable. GitHub registry verification is not a prerequisite for independent own-purpose processing, but mandatory before relying on that mechanism for any project-initiated transfer; do not add such flows.
3. Reconcile final notice with evidence; provide links/means of obtaining safeguards. Retain legitimate-interest minimisation and rights procedures; no new expenditure or subscription change.
4. Check DPF status at final release and periodically/on material change; if coverage lapses, stop affected transfers until appropriate lawful basis or safeguard established. No blanket waiver.

## Sources
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-brief-guide-to-international-transfers/
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/adequacy-regulations/how-does-the-uk-extension-to-the-eu-us-data-privacy-framework-work/
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/completing-a-transfer-risk-assessment/
- https://www.dataprivacyframework.gov/participant/5780-1
- https://policies.google.com/privacy/frameworks?hl=en-GB
- https://policies.google.com/terms?hl=en-GB
- https://www.cloudflare.com/terms/
- https://www.cloudflare.com/cloudflare-customer-dpa/
- https://www.cloudflare.com/privacypolicy/
- https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement
- https://github.com/customer-terms
- [provider register](service-provider-register.md)
