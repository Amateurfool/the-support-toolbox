# Support Case Workbench — introduced in v1.8

Accepted production: **v1.8.1-rc.1** (6 December 2026, `b9df7e80372001a327d4990cbba183cc713f8010`); accepted rollback: **v1.8.0-rc.1** (`6ba1313958f13e309fe976d330e2968163cff96b`). The accepted corrective development baseline is v1.9.8-rc.1 (`2afb0507d92fc854aa9ce51010929fcfd623240c`, OT30). OT33 authorises preparation and verification of the unpublished final assurance candidate v1.9.9-rc.1; it is not approved for publication. Historical sections below describe their respective releases, not current status.

Temporary by default. Open Service Desk > Support Case Workbench. Create a fictional or authorised minimised case; avoid customer contact details, live credentials and raw attachments. Apply form changes explicitly; only applied case fields are eligible for later local autosave. Unapplied changes, temporary notes/drafts/staging, and unsaved cases can be lost on navigation, reload or crash. No automatic diagnosis, ticket submission, execution, SLA or evidence authenticity.

| View | Use |
|---|---|
| Overview & My Cases | Create temporary case, apply intake fields, change manual status, archive, retention review, optional first save |
| Triage | Choose impact/urgency, review illustrative 3x3 matrix, set agreed priority and rationale |
| Investigation planner | Add/edit/reorder checks, separate observations/hypotheses/findings/decisions, link evidence, private notes stay temporary |
| Evidence register | Enter classified minimised summary, source, locator, explicit time and limits; reviewed incoming text stays temporary until manual addition |
| Timeline | Add/edit explicit ISO times with offset or undated event; sort UTC, not tamperproof |
| Troubleshooting pathways | Choose SC01–SC12, preview, explicitly append checklist; authorised existing tools open separately and leaving clears temporary state |
| Actions & follow-up | Manual actions, states, roles and optional target times; overdue uses device time while open |
| Communication drafts | Select facts, generate/edit and review a draft; no send |
| Escalation & handover | Apply receiving role/question, select facts and optionally enter an explicitly agreed ISO deadline with offset for the temporary handover draft |
| Resolution & verification | Separate proposed and actual actions, outcomes, residual issues, verification checks |
| Closure & knowledge capture | Record supported/unknown cause, lessons, outstanding actions and closure checks; confirm closure; draft KB article |
| Review & case package | Select sections, prepare exact text or JSON, review before copy/download; paste or choose local JSON, validate and preview, explicitly import new or replace current |

Encrypted mode is optional, distinct from preferences and offline consent. Enable on an authorised device with a separate unique passphrase, minimum 16 characters. Existing temporary case is not silently saved. Select Save current case to encrypted workspace, review what is retained and confirm. Applied edits to a saved case autosave while unlocked; Save now available. Dashboard shows encrypted records only after unlock, search/status/priority/archive filters and outstanding actions. Lock before leaving; navigation locks and clears temporary state. Reopen using passphrase. No recovery if forgotten, no in-place rotation; export reviewed cases before deleting/recreating. Manual case packages are plaintext, not guaranteed backups. Review resolved/closed/archived cases after configured 7/30/90 days or manually, no automatic expiry; delete individually, clear all, or disable and remove workspace. Failed removal requires retry, not assumed erasure.

Limits 50 cases, 256 KiB canonical case, 8 MiB aggregate, 512 KiB single-case package, 100,000 report chars, 50,000 incoming transfer chars, 100 steps/evidence/timeline/actions each, 50 notes and checks each, max eight evidence refs/item and 500 aggregate, 25 rows/page. Stricter cap wins, no silent truncation. No new runtime libraries or external processing. See privacy notice, safe operation and storage design for residual risks, shared GitHub origin and separate Cloudflare store. Historical v1.8 verification is recorded in [release closure](release-closure-v1.8.0-rc.1.md); new corrective integrated and independent verification remain outstanding.


### Refinement candidate guidance — OT24 Batch 02 (not published)
Apply the fields in one form before changing another. Operations that would rebuild the workspace with other tracked unapplied edits ask for explicit discard; cancel keeps the edits. Draft generation does not apply case facts. Changing draft type or replacing an existing temporary draft requires confirmation. Mandatory lock, removal and clear operations still discard temporary data as documented. The case title is always included in generated drafts, reports and packages; reports also include status and agreed priority, escalation handovers include agreed priority, and JSON packages retain structural and triage metadata. Select optional facts and review the exact output before copying, downloading or transferring. JSON packages are plaintext.

### Keyboard focus during corrective development

When a case operation rebuilds the view while keyboard focus is inside it, focus returns to the current view heading. This includes removed or reordered items and pagination; use Tab to continue from the heading. Cancelled operations that do not rebuild the view retain focus. Locking still clears temporary work, and a background lock does not deliberately move focus from unrelated controls. This corrective behaviour is retained in the unpublished v1.9.9-rc.1 candidate. OT30 targeted integrated evidence is retained; exact final candidate and wider assistive-technology verification remain required. It does not describe the accepted production release.
