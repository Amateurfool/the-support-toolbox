# Windows & System Administration Workbench — introduced in v1.5

This guide retains the approved capability boundaries of its originating release. Those capabilities are included in accepted v1.9.9-rc.1; see [current release status](v1.9.9-release-preparation.md). Historical references and wider compatibility limitations remain applicable.

Open the Windows & System Administration category. The 27 modes share a temporary investigation session. Use fictional examples or authorised, minimised evidence. Never enter live credentials, access tokens or confidential customer data without appropriate authorisation. No command/script execution, remote collection, device connection, privilege escalation or configuration changes are implemented.

## Evidence
Select a supported profile, paste text or import a supported file, confirm mappings and inspect source coverage. Selected English systeminfo, mapped CSV/TSV/JSON, Registry Editor 5.00 text and restricted Task Scheduler XML are supported. Other exports require explicit field mapping where feasible; binary formats, arbitrary XML, native event logs, native registry hives and automatic machine interrogation are not supported. Policy evidence is a mapped summary, not a gpresult XML parser. Use explicit units, date order and fixed UTC offset; ambiguous or invalid dates remain unresolved. Exact byte units are distinguished from reported native display units. Evidence summaries are partial. Unsupported fields or incomplete inputs do not establish absence of a problem.

## Investigation groups
- System & hardware: system, hardware, resource and driver evidence; descriptive measurements, not live performance or definitive installed-driver inventory.
- Services & processes: service, dependency, process and startup evidence; small dependency diagram plus edge/node tables. No claim of effective running state beyond supplied evidence.
- Storage & access: volume, path, ACL and inventory evidence; no effective permission or filesystem guarantee.
- Configuration: registry, registry comparison, update, policy, environment and error-code references. Concealed values are not encrypted; deliberately revealing values may expose secrets. Registry comparison is selected text evidence only.
- Reference: fixed command and PowerShell references, command builder, lexical script review, external tool directory. Commands are not executed; lexical checks do not establish safety. Review independently and only use separately authorised tools. Documentation links are external.
- Investigation: six guided workflows, source comparison, investigation manager and fictional evidence. Private notes remain session-only. Review exact text before export or transfer; report projection is not forensic proof or raw-source recovery. Unavailable source references remain unresolved on restore.

## Initial bounds
2 MiB per source, 8 MiB total, eight sources, 20,000 records; 1 MiB JSON/XML, 128 columns, depth 32, 64 KiB fields/lines, 200 rows per page, 1,000 graph nodes and 5,000 edges; 128 KiB script and 512 KiB report. 200 observations and 200 hypotheses, 500 source references; ten-second worker watchdog. These are bounded design targets, not throughput, native compatibility or device guarantees. Reset, exit, reload and worker termination may lose the session. No secure erasure or automatic recovery.

Use the [safe operation standard](windows-safe-operation-standard.md) and [architecture](windows-architecture-v1.5.md). Existing privacy choices and all previous release safeguards remain applicable. Native Windows/vendor fixtures, wider browsers, installed PWA and real-device performance and independent assessments remain outstanding.
