# Log Analysis Workbench — introduced in v1.4

This guide retains the approved capability boundaries of its originating release. Those capabilities are included in accepted v1.9.9-rc.1; see [current release status](v1.9.9-release-preparation.md). Historical references and wider compatibility limitations remain applicable.

This is a local, session-only diagnostic aid, not a universal parser, forensic tool or root-cause engine. Use synthetic or authorised non-sensitive material. Do not enter live credentials or tokens. Never use analysis alone to make production changes.

## Start an investigation

Open Diagnostics or search for Advanced Log Explorer. Choose an explicit parsing profile and paste or import text. Review coverage, malformed/unknown records, clock assumptions and limits. Use the Log analysis mode selector to move within the shared session. Mode-specific draft fields can be cleared after confirmation; leaving the workbench, reset or worker timeout discards the session. No automatic evidence recovery or secure-erasure promise.

## Supported scope

- General text, mapped delimited/structured data, selected timestamp formats and explicit regex full-line numbered captures.
- Selected Apache/Nginx common/combined access and error records, IIS W3C, textual SQL Server error logs, selected RFC5424 and legacy syslog, journal text/JSON, and bounded Windows Event XML subset. XML does not accept DTD, CDATA, comments, custom entities, prefixed or unsupported structures; mapped CSV is generic. Native binary logs, EVTX and archives are not supported. Supply year/offset where required; review unknown times. Only selected fields are interpreted.
- Search and filter, error groups, pattern/stack heuristics, explicit duration statistics, timeline, exact identifier matching or confirmed two-source time-window candidates, exact-message trace boundaries, source-set comparison and selected specialist aggregates. Matches and timing do not establish cause. Unknown or malformed data may remain.
- Bookmark events, record observations and hypotheses, prepare minimised snapshot, restore unresolved references, apply selected masking or generate deterministic fictional logs. Review the exact output; no guarantee redaction is complete. Standard snapshots omit raw log text and private notes.

## Capacity and processing

5 MiB/source, 15 MiB combined, five sources and 30,000 events. Decoded chunks are joined in memory. Regex has a lower 1m subject-unit budget, 512 pattern units, 32 captures, 50k subject units and 2,000 lines per batch, 20 batches/10 seconds total, 2 seconds per batch; reject on limits. Timeline 2,000 bins; time correlation two sources and 20,000 candidate pairs. Worker total deadlines: 5s startup, 60s import/reparse, 30s other operations; no separate inactivity watchdog. Extended targets 20 MiB/source, 50 MiB combined, 10 sources, 100,000 events are conditional and unverified. Actual performance depends on device/browser and input; no benchmark promise.

## Share deliberately

Use minimised reviewed output and confirm transfer or copy/download. Four new text routes: investigation manager to log redaction, incident report or escalation; redaction to escalation. Destination processing is manual and external transfer clears the source session. In-group navigation shares evidence; it is not an automatic text handover. Review exact exported data and destination. The browser/OS, extensions, clipboard and saved files are outside application control.

Offline access remains opt-in. A complete cache and controlled reload are needed; installed-PWA and wider-browser/device assessments remain outstanding.

See [safe operation](safe-diagnostic-operation-standard.md), [governance review](log-governance-review-v1.4.md), [development record](log-analysis-workbench-v1.4.md) and [legal notices](../legal/index.html).
