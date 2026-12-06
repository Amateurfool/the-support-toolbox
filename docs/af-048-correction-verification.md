# AF-048 — Statutory traceability, verification and gated implementation plan
6 December 2026 | OT10 | Candidate documentation ready for owner decision, not adopted or published. AF-048 open High. v1.8.0-rc.1 accepted production, v1.7.2-rc.1 rollback. No v1.9.4 commencement.

## 1. Evidence and statutory interpretation
Primary text DPA 2018 s164A(1)–(5), inserted by DUAA 2025 s103; commencement S.I. 2026/82 regs 3(a), 7: duties in (3)/(4) apply to complaints received on or after 19 June 2026. Scope is alleged infringement concerning subject's own personal data under UK GDPR or DPA Part 3; this project has no law-enforcement processing identified. Relevant wider privacy concerns accepted appropriately. s164B empowers regulations for reporting complaint counts; targeted public search did not identify an applicable implementing requirement; verify again before adoption/on change, not a legal conclusion of absence. UK GDPR Arts 5,6,9,10,12–22,24,25,28,30,32–35,44–49 and DPA Schedule 1 as relevant; DUAA Schedule 10 adds controller complaint right alongside regulator in transparency/rights notices; regulator complaint under DPA s165. No blanket small/non-commercial exemption. Legal duty to handle complaints applies now and is not dependent on internal gates.
ICO operational guidance: receive via any channel, support accessible submission, acknowledge within 30 days (next day start, next working day where deadline falls on weekend/public holiday), enquire and keep informed without undue delay, explain result promptly. No universal outcome deadline. Combined acknowledgement/outcome may suffice where timely. Rights requests have separate time rules and complaint process does not suspend them. No compulsory exhaustion of internal review before ICO. No routine identification documents. Written procedure and records are proportionate accountability measures. Proposed 7-day acknowledgement and ordinarily 14-day progress targets/daily checks are internal design decisions, not legal deadlines or assurances of real operation. 
Sources reviewed 6 Dec (public, not independent professional opinion):
- https://www.legislation.gov.uk/ukpga/2018/12/section/164A/2026-09-30/data.htm
- https://www.legislation.gov.uk/ukpga/2025/18/section/103
- https://www.legislation.gov.uk/uksi/2026/82/regulation/7/made
- https://www.legislation.gov.uk/ukpga/2025/18/schedule/10/enacted
- https://www.legislation.gov.uk/ukpga/2018/12/section/164B
- https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/
- https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/what-are-data-protection-complaints/
- https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/how-do-we-prepare-to-handle-data-protection-complaints/
- https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/what-do-we-do-when-we-receive-a-complaint/
- https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/what-do-we-do-after-we-ve-finished-our-investigation/
- https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/how-does-the-ico-deal-with-complaints/
- https://ico.org.uk/for-the-public/how-to-make-a-data-protection-complaint/
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/right-of-access/what-should-we-consider-when-responding-to-a-request/
- https://ico.org.uk/make-a-complaint/
- https://www.gov.uk/bank-holidays

## 2. Statutory requirements traceability
P = [policy](af-048-complaints-policy-v1.0.md); O = [operations](af-048-complaints-operations.md); N = [notice amendments](af-048-proposed-notice-amendments.md). D = documentary design coverage only; S = simulated reasoning/calculation; owner/runtime acceptance not yet obtained.
| ID | Requirement / authority | Candidate evidence | Verification |
|---|---|---|---|
| R01 | DPA s164A(1),(2), accessible complaint facility, any channel | P submission/optional prompts, O1/O3, N A/B | D; scenarios S01–04/09/10/11; live route pending |
| R02 | s164A(3) receipt acknowledgement within 30 days | O1/2 and template A/G, register dates | D; 12 calculations, S05/06/12/15; actual delivery pending |
| R03 | s164A(4)(a),(5)(a) appropriate enquiries without undue delay | O2/4 | D; S01/05/07/13/16 |
| R04 | s164A(4)(a),(5)(b) progress communication | P/O2, template C | D; S05/06/13 |
| R05 | s164A(4)(b) outcome without undue delay | O4/D and register | D; S01/03/07/15/16 |
| R06 | UK GDPR Art 13(2)(ca),14(2)(da),15(1)(ea),12(4), DUAA Sch10, DPA s165 | N A–C, O template H/D, P outcome | D; S03/07/16; published notice/rights templates pending |
| R07 | Art 80 and DPA representation, Arts 5/12 proportionate verification | O3 B, optional prompts | D; S09/10/11 |
| R08 | Art 6(1)(c) necessary complaint processing, other bases separately assessed | P, O4/5, N C, LIA proposal | D; S08/13/14 |
| R09 | Arts 5,24,30 storage limitation/accountability, record of handling | O5/6, retention addendum | D; S12/14/16; private mechanism pending |
| R10 | Arts 9/10, DPA Sch1 and Arts 25/32 safe handling | O3–5, P initial contact warning | D; S02/08/09/10/14 |
| R11 | Arts 12–22 rights independently timely | O2, D/H | D; S03/07/09; actual timing verification pending |
| R12 | Arts 33/34 incident track | O2 and existing adopted procedure | D; S02/08; no real breach exercise |
| R13 | Art 28/44–49 provider roles and transfers | O4/5, N C | D; S13/14; actual safeguards revalidation pending |
| R14 | ICO escalation and accessible outcome, no compulsory internal review | P, O4/D, N A/B | D; S03/16 |
| R15 | s164B monitor possible reporting regulations, optional anonymised counts | O5 | D; S14; recheck before approval |
| R16 | Governance: isolated changes, no new processing service, approvals preserved | N C, below publication plan | D; branch comparison and final readback required |

## 3. Reconciliation against approved governance
Read accepted planning-branch source for PRIVACY.md, legal/index.html, SECURITY.md, privacy-security-operations.md, email-retention-policy.md, lawful-basis-assessment.md, service-provider-register.md, international-transfer-assessment.md, responsible-publication-standard.md and OT09 registers/roadmap. D = actual document review; owner evidence is historical, not new. 
| Existing control | Reconciliation / boundary |
|---|---|
| Responsible Publication Standard | No new runtime code/backend/data flow proposed; exact-baseline review and tests, both hosts, rollback and owner gates remain mandatory. No publication with unresolved mandatory/high risk. |
| LIA v1.1 | Add explicit necessary statutory complaint processing to legal obligation row, not broad legitimate interests; separate Art9/10 conditions as applicable. Other adopted purposes untouched. |
| Email Retention v1.0 | Add complaint category within privacy-related records, no fixed statutory retention or blanket indefinite keep. Existing resolved monthly review, ordinary 90-day limit, unresolved/exception 90-day review and hold preserved. |
| Privacy/security operations | Extend explicit complaint workflow, not replace rights/incident/vulnerability handling. Existing normal one-month rights and breach 72h thresholds distinct. |
| Service Provider Register / transfer assessment v1.2 | Existing IONOS DPA/forwarding/SMTP and consumer Gmail ordinary correspondence role/limited transfer assessment; no fresh signed-in evidence, no new recipients. Sensitive evidence not within assumed ordinary scope. Verify actual roles/contract and applicable transfer before any necessary disclosure; retain AF-054. |
| SECURITY.md | Private vulnerability route and no raw credentials/logs; no SLA statement overrides statutory obligations. Existing warning about independent review preserved. |
| Public privacy/legal | Existing email and ICO route retained; add controller right, optional template, process/time and legal basis/retention; no click-through or new form service. Other stale-version/cache/help findings retained separately. |
| ICO fee/ROPA/DPIA | No change to provisional fee conclusion, re-evaluate actual complaint purposes and original evidence under AF-051. Document purpose/recipient/retention/risk in current processing record, screen for DPIA, retain AF-050. |
| FD01/DA register | No product addition, no DuckDB, no new storage/backends/scanner/secure portal or paid tool. If lawful safe route/coverage cannot be established, separate owner decision before use, not an assumed new feature. |

## 4. Verification — 12 date calculations (executed)
Executed isolated JavaScript date arithmetic in review environment, UTC midnight date-only arithmetic (input local receipt date; no actual message, time zone conversion, production calculator or browser). Fixture England/Wales holidays checked against GOV.UK; compute receipt +30, advance weekends/fixture holidays, compare to independently stated expected dates, plus receipt +7 internal target. Holiday set: 2026-08-31, 12-25, 12-28; 2027-01-01, 03-26, 03-29, 05-03, 05-31. Not a complete calendar for all future dates or regions; recheck actual deadlines. All 12 expected statutory-guidance dates matched. No date calculator added to application.
| Receipt | Target +7 | Day 30 raw | Expected adjusted | Calculated | Result |
|---|---|---|---|---|---|
| 2026-06-19 | 2026-06-26 | 2026-07-19 | 2026-07-20 | 2026-07-20 | Pass |
| 2026-07-01 | 2026-07-08 | 2026-07-31 | 2026-07-31 | 2026-07-31 | Pass |
| 2026-08-01 | 2026-08-08 | 2026-08-31 | 2026-09-01 | 2026-09-01 | Pass |
| 2026-11-25 | 2026-12-02 | 2026-12-25 | 2026-12-29 | 2026-12-29 | Pass |
| 2026-11-26 | 2026-12-03 | 2026-12-26 | 2026-12-29 | 2026-12-29 | Pass |
| 2026-11-28 | 2026-12-05 | 2026-12-28 | 2026-12-29 | 2026-12-29 | Pass |
| 2026-12-02 | 2026-12-09 | 2027-01-01 | 2027-01-04 | 2027-01-04 | Pass |
| 2026-12-06 | 2026-12-13 | 2027-01-05 | 2027-01-05 | 2027-01-05 | Pass |
| 2027-01-31 | 2027-02-07 | 2027-03-02 | 2027-03-02 | 2027-03-02 | Pass |
| 2027-02-24 | 2027-03-03 | 2027-03-26 | 2027-03-30 | 2027-03-30 | Pass |
| 2027-04-03 | 2027-04-10 | 2027-05-03 | 2027-05-04 | 2027-05-04 | Pass |
| 2027-05-01 | 2027-05-08 | 2027-05-31 | 2027-06-01 | 2027-06-01 | Pass |

## 5. Fictional scenario tabletop verification
Manual documentary walkthrough (not actual mail/incident testing): for each case applied candidate instructions to stated fictional input; expected safe handling below compared to resulting route and documented outcome. No actual people, mailbox, credentials, complaints or regulator submissions. "Covered" means the draft contains a route, not operational compliance.
| ID | Fictional case and expected response | Walkthrough outcome |
|---|---|---|
| S01 | Plain email alleging unnecessary retention, no legal words; accept | O1 classifies complaint; ack A; investigate purpose/retention; D explains delete or justified retention; record review. Covered. |
| S02 | Public issue contains personal information alleging leak; no further exposure | O1 neutral E, private route, assess removal/incident O2, 72h awareness if threshold; no raw public copy. Covered; actual platform controls pending. |
| S03 | Bug report plus erasure request and complaint | O1/2 separate bug, rights and complaint; do not wait for fix, D/H rights routes; evaluate right-specific deadline. Covered. |
| S04 | Ambiguous dissatisfaction without clear complaint intent | O1 clarify promptly, preserve earliest plausible date, investigate known facts. Covered. |
| S05 | 25 Nov receipt, complex enquiries over holidays | Deadline 29 Dec, target 2 Dec; e.g. acknowledge 27 Nov, meaningful update by 11 Dec or sooner, no wait till deadline, update reasons/next steps. Covered. |
| S06 | Maintainer absent for 3 weeks, complaint 2 Dec | Target 9 Dec, statutory-guidance 4 Jan; O1 requires actual lawful coverage before absence, no credential sharing or automatic extension. Conditional: owner continuity arrangements required; no assumed cover. |
| S07 | Complaint about denied SAR also requests access again | O2 rights track calendar-month rule separately, identity/clarification only if lawful, no automatic complaint pause; H and refusal remedy, outcome promptly. Covered. |
| S08 | Suspected exposure, received complaint with unnecessary health attachment | O2/4 restrict access, minimise, Art9/10 assess, incident awareness/risk/notification separate; no forwarding; safe response. Conditional: approved safe sensitive evidence route and legal condition as needed. |
| S09 | Representative without proof seeks another person's data | O3 acknowledge, verify scoped authority and identity proportionately, investigate non-identifying facts, no disclosure. Covered. |
| S10 | Child/vulnerable complainant asks for safe communication | O3 prioritise safeguarding, plain language, safe contact, no automatic parent disclosure, no unnecessary medical details. Conditional: actual accessible alternative and safeguarding capability must be confirmed. |
| S11 | Anonymous complaint, no reply route | O1 investigate as possible, neutral acknowledgement only if feasible, record inability/delivery truthfully. Covered. |
| S12 | Mail in spam received 19 Jun discovered after deadline | O1 original receipt retained, immediate acknowledgement G and reasons, no backdating, urgent enquiries and private record. Covered; actual retrospective mailbox review pending. |
| S13 | Provider controls some data, project controls some | O4/F distinguish role per activity, minimal lawful provider enquiry with applicable transfer, do not redirect whole complaint or promise provider erasure, progress separately. Conditional: verify actual provider scope. |
| S14 | Request to retain complaint record indefinitely for statistics | O5 only necessary identifiable record, review 90 days/monthly, anonymise counts, documented hold if justified; no new reporting assumed; no public repo record. Conditional: private storage/access and retention mechanism owner-confirmation required. |
| S15 | Final outcome ready day 2 but email bounces | O2 permits combined prompt acknowledgement/outcome, O4 retry safe channel and record failed delivery not success. Covered; live delivery not tested. |
| S16 | Complainant disagrees with owner decision and wants ICO | O4/D fresh reconsideration if desired, disclose same-maintainer conflict/no independent internal reviewer, ICO at any point, separate remedy follow-up. Covered. |

Results: 11/16 documentary scenario paths covered without additional scenario-specific owner dependency; 5/16 conditional (S06,08,10,13,14) with explicit owner-only/appropriate expert evidence. All 16 reviewed; not 16 operational passes. 12/12 simulated date calculations. 16/16 statutory/governance requirements mapped, not certified. No new issue requiring separate AF ID identified; remaining evidence requirements within AF-048, AF-024/047/050/051/054 and existing limitations. No new optional product addition. Retain 54/68 registers and FD01.
## 6. Owner decision and implementation/publication plan
OT11 proposed, not granted: approve or amend policy/operations/templates and specifically authorise operational adoption and corrective implementation on isolated branch from accepted production tag. Before adoption confirm (privately, no real records in repo): 
1. Mailbox control/MFA, actual inbound/outbound public sender identity and spam/notification access (previous 7/7 historic, not fresh); channels to monitor including GitHub issue/private notification. 
2. Daily monitoring and absence arrangements that can meet statutory deadlines without credential sharing or new recipient; practical 7/14 targets or approved alternative, no reduction of legal duty.
3. Private record location, access restrictions and deadline mechanism; monthly resolved and 90-day review practice, safe deletion and holds. No case contents in public repository or test fixtures.
4. Retrospective review since 19 June 2026; report only anonymous aggregate status, act on actual unresolved/overdue items under existing legal duties, not wait for release; no confirmation of absence unless owner actually checked. 
5. Safe contact/accessible format/representative and sensitive-data handling arrangements; no ordinary email request for raw ID/customer/health records. If no suitable lawful route, seek appropriate advice and separate approval; do not promise unavailable means.
6. Reconcile actual provider roles, transfer safeguards/DPF and fee scope, document sensitive-case risk/ROPA/DPIA screening, check s164B regulations. Preserve other findings. If mandatory issue/high risk remains unresolved, no publication; no waiver of law. Independent professional assessment outstanding.
7. Owner approves policy, templates, amendments and release/cache strategy; propose narrowly scoped compliance patch version to be decided separately, no stable promotion or v1.9.4. Adopt operational procedure promptly separately from site deployment; legal duties already in force.
Implementation (separate authority): exact accepted tag baseline, scoped patch only, approved notice/policy and governance changes; no merge of entire v1.9 planning branch, no utility functionality, storage choice or provider changes; no new cache asset if inline notice, but ensure release/cache version and update behaviour coherent. Verify source diff, CSP/HTML semantics, link and plain-language notice, exact commit syntax/regression and fresh/upgrade browser checks, privacy choices unchanged, both host/preview configurations, offline update/cache rollback. Use synthetic scenarios and no real complaint submission. Record all results and failures, independent assessment limits and owner sign-off. No publication unless mandatory/high risk conditions appropriately resolved and separate OT12 authority. 
OT12 proposed: explicit publication after exact-commit checks; verify GitHub Pages/Cloudflare Pages live version/notice/contact/keyboard/zoom/offline cache update, no new telemetry or data flow, rollout/rollback. Preserve adopted complaints operations during any software rollback; reverting site does not remove legal obligations, restore required notice promptly. No stable promotion.
OT13 proposed: owner verifies actual arrangements and both host checks, private anonymised evidence only; do not submit actual complaint to ICO or send customer data. OT14 proposed: separate AF-048 formal disposition after verified implemented and operating correction; evidence and unresolved limitations reviewed, not a general compliance certificate. OT15 proposed: distinct v1.9.4 commencement only after owner decision. Gate numbers proposed; no subsequent authority granted.
## 7. Evidence limitations and readiness
Documentary and tabletop design review performed; actual mail, private record, absence, provider settings, prior complaints, public notice, browser, accessibility, real safeguarding, rights/breach response and independent legal/compliance assessment not verified here. Historic owner evidence retained from v1.9.3, no new owner verification. No genuine complaint/notification sent. No operational adoption, source implementation, provider/account change, production publication or further programme commencement. Candidate package ready for specific OT11 decision with conditional checks; AF-048 remains open High until separately approved, implemented, verified and formally accepted.


## OT10 — Owner operational verification received — 6 December 2026
Owner confirmed all six checklist items: continued mailbox access/MFA/forwarding/sender identity/notifications; daily monitoring and suitable absence arrangements; restricted private record location and deadline management; retrospective correspondence review from 19 June 2026; accessible communication/representative checks/safer sensitive-information handling; retention/deletion/exception reviews. No limitation or concern reported; owner requested proposed mailbox autoresponse. This is 6/6 owner-confirmed evidence, not independent inspection or live testing. Retrospective review completion confirmed; no separate count or case-level outcome supplied, so do not assert no complaints or overdue cases. No personal records requested or committed. S06 and S14 owner arrangement checks supported; S08/S10 owner capability confirmed subject to case-specific lawful handling; S13 actual provider/transfer applicability, fee and professional review remain outstanding as applicable. No actual email sent, policy adopted, mailbox settings changed or publication authorised. Autoresponse proposed as supporting template for separate approval; ICO permits automatic acknowledgement that confirms receipt and investigation (https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/what-do-we-do-when-we-receive-a-complaint/). AF-048 remains open High; OT11 separate approval and implementation authority required.


## OT10 — Owner-approved mailbox autoresponse — 6 December 2026
Owner approved the wording of [Mailbox autoresponse v1.0](af-048-mailbox-autoresponse-v1.0.md) and requested standalone storage for easy retrieval. The owner intends to add it to the existing mailbox at earliest opportunity, provisionally 7 December 2026. Activation and delivery verification pending; no claim of completed configuration. Approval is limited to autoresponse wording and intended owner activation, not OT11 approval of the wider framework, corrective application implementation or publication. Check sender identity, external delivery, link validity, no quotation/attachments, suppression/loop handling and continued manual acknowledgement, triage and deadline management. No private mailbox address, genuine complaint or sensitive information in test evidence. Six owner operational checks already confirmed; provider/transfer, fee, case-specific sensitive handling and independent assessment limitations remain. AF-048 open High. Next owner decision: OT11 framework adoption and isolated corrective implementation, subject to documented mandatory risk gates. Autoresponse activation evidence to be recorded when available; not a prerequisite for preparing the OT11 proposal.


## OT11 — owner acceptance and adoption
6 December 2026: OT11 approved corrective framework, operational adoption and scoped corrective implementation. Historical OT10 pending wording superseded. Publication and disposition remain separate; AF-048 open High. Autoresponse activation pending. Owner confirmations remain owner evidence. See implementation checkpoint on planning branch.


## OT14 — Formal closure — 6 December 2026
Owner explicitly accepted v1.8.1-rc.1 as production baseline and closed AF-048 as corrected and operationally verified at the documented evidence level. Residual autoresponse limitations and mitigation accepted; no further IONOS assurance prerequisite. Original 8/9 and subsequent 7/7 evidence retained; full v1.0 preferred longer term. Provider-side loop suppression remains unverified; monitor both routes and disable automation if uncontrolled looping occurs, preserving manual statutory handling. All continuing duties and independent assessment limitations remain binding. AF-003 and wider AF-049 remain open; all 54 AF and 68 DA records retained. Previous accepted rollback v1.8.0-rc.1; FD01 deferred. No stable promotion, further implementation or v2.0; separate OT15 required for v1.9.4. [Formal release closure](https://github.com/Amateurfool/the-support-toolbox/blob/main/docs/release-closure-v1.8.1-rc.1.md).
