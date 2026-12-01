# Service Desk v0.6.0

Eight local, deterministic utilities for support documentation. No AI, ticket submission, external service connection or automatic persistence. Use authorised data; generated text is a draft, not independently verified. Review before copying, exporting or sending. Clipboard and downloads remain under user control. Reset or leave a utility to clear its inputs and output; changes to input invalidate the generated draft. Edit the output directly after generation, and copy/export explicitly.

| Utility | Workflow |
|---|---|
| Bug Report Builder | Enter summary, environment, reproduction steps, expected/actual behaviour, frequency, impact, evidence references and workaround. |
| Incident Report Builder | Record summary, reference, start time and zone, services, impact, status, investigation, resolution and outstanding actions. |
| Support Response Builder | Choose acknowledgement, information request, update, resolution or custom; edit the template and issue/next/sender fields. Known placeholders are substituted once; missing values marked [Not provided]. No email is sent. |
| Troubleshooting Checklist | Add/remove up to 100 steps, mark completion and record observations. Blank rows ignored; outstanding actions listed. |
| Incident Timeline Builder | Add/remove up to 100 events. Enter ISO date/time with explicit Z or numeric offset, e.g. 2026-01-01T11:00:00+01:00. Sorts chronologically in UTC; equal timestamps retain input order. No inference of missing dates or timezone. |
| Escalation & Handover Builder | Record issue, ticket, current and receiving teams, agreed priority, impact, findings, actions, next steps and agreed deadline. |
| Knowledge Base Article Builder | Record audience, symptoms, known cause, prerequisites, resolution, verification, fallback and references. |
| Incident Priority Calculator | Choose impact and urgency from high/medium/low. Edit any cell of the 3x3 matrix to P1–P5. Default rows are 1/2/3, 2/3/4, 3/4/5. Illustrative labels Critical, High, Medium, Low, Planning. This is not an SLA or universal priority policy. Follow local rules. |

Four report builders support plain text or Markdown headings. Empty fields are explicitly marked [Not provided]. Each text field is limited to 50,000 characters. Synthetic examples are fictional. Output is editable and exported as a text file, not uploaded. Avoid embedding secrets or personal information; no automatic redaction is promised. Do not paste unreviewed Markdown into systems that render raw markup. The matrix and templates are session-only and reset on navigation. The structured forms use dedicated controls rather than the text import Workbench because fields have distinct meanings; there is no file attachment or report import in this release.

Browser acceptance is required before closing the release.

## v0.9.8 quality safeguards
Support Response Builder bounds estimated expanded template output at 8 million UTF-16 code units, stopping during placeholder substitution if the budget is exceeded. Shorten repeated placeholders or replacement values. Literal, non-recursive substitution is unchanged.
