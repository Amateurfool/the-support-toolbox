# Advanced SQL Workbench v1.3.0-rc.1 — release readiness
4 December 2026. Candidate prepared on development branch. No publication authorised. Owner acceptance required before publication preparation.

## Baseline and frozen candidate
Accepted v1.2.0-rc.1 application be29c4f5a3724f0f3376aae9da255bddf2248d2a; main closure 0cec980db07733a2b4ad979b2b69e69a71dd3aa5 unchanged at verification. 101 utilities across eight categories (31 SQL including seven original tools and 24 advanced modes), 164 help entries, 120 commands, 36 confirmed text routes and two structured transfers, 59 fixed offline assets. No new runtime dependency or database engine. Feature freeze proposed on verified code; documentation reconciliation only pending owner acceptance. Keep original IDs to preserve preferences/workflows.

## Verification
Exact application/test commit `12fe1738484cdb159b336590419634afdf6ed952`: [428/428 Node and syntax verification](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47405042395), [39/39 isolated SQL Chrome checks](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47405042391), [153/153 full isolated Chrome checks](https://github.com/Amateurfool/the-support-toolbox/actions/runs/47405042240). 620 combined checks, not unique test cases or independent certification. Both simulated deployment scopes pass fresh 59-asset caching, offline simulator and transfer, retained networking workflows, legal/About offline, no unexpected third-party requests or uncaught errors, historical upgrade from v1.1.0-rc.1 and failed-update preservation/retry from v1.2.0-rc.1. Actual public deployment verification remains prohibited until explicit publication approval.

## Scope and limitations requiring owner review
- SQL Server primary; MySQL/PostgreSQL/SQLite supported through deliberately limited review-only dialect profiles. No full parser, engine compatibility validation, semantic comparison, safety guarantee or actual SQL execution.
- Visual builder covers common single SELECT controls; advanced nested conditions, multiple sorts/joins and compound features use supported structured JSON; not every operation has a dedicated visual editor. CTE/UNION/subquery templates are review-only. SQL converter regenerates supported structured SELECT and limited isolated timestamp expressions; no arbitrary conversion. Stored procedure template SQL Server only; table/index/transaction templates restricted. Mixed index key order and advanced schema definitions limited.
- Saved SQL Server Showplan XML subset and bounded visual operator hierarchy; no actual optimizer, complete SSMS rendering, measured improvement or performance guarantee. Schema v1 text and v2 typed snapshots with limited SQL Server column-catalogue JSON adapter; keys/indexes/constraints can be supplied as structured metadata. No full database schema discovery, automatic migration SQL or execution; review checklist provided. Catalogue capture template not tested on actual SQL Server.
- Approved OT03 replacement simulator uses fixed/seeded synthetic data and bounded single SELECT structure (INNER/LEFT, filters, simple LIKE, groups/aggregates, order, distinct and pagination). No pasted SQL, arbitrary dataset records, CTEs, UNION, subqueries or arbitrary expressions. Model comparisons, type/NULL/collation/precision/ordering differ from target engines; not an engine validator or execution plan. Persistent warnings and report caveats retained; fictional binding values cannot be independently verified. Separate parameter review bundles, explicit transfer and manual processing. Scratchpad session only; no automatic recovery.
- Independent legal, security, formal accessibility, asset provenance, wider browser, installed PWA, real-device performance and provider evidence limitations remain. No stable-release promotion.

## Readiness gates
| Gate | Disposition |
|---|---|
| Scope approved, simulator replacement approved | Yes; bounded implementation limitations above for final review |
| Regression, SQL and complete isolated browser suites | Passed at exact application/test commit |
| Local governance and documentation review | Prepared; owner review required |
| Revised About, Terms and Privacy Notice | Owner acceptance pending |
| Final owner candidate acceptance | Required |
| Explicit prerelease publication approval | Not given |
| Live GitHub Pages/Cloudflare Pages verification | Not started |
| Owner production release acceptance | Not started |

## Required owner input — final candidate review
Review [About](../about/index.html), [Terms/privacy/legal](../legal/index.html), [repository privacy](../PRIVACY.md), [SQL guide](sql-guide.md), [governance](sql-governance-review-v1.3.md), and the bounded scope/limitations above. Confirm revised About, Terms/legal, Privacy Notice, governance/risk review, implemented scope and documented limitations, verified technical candidate/preservation of existing functionality, residual independent assessment limitations and candidate acceptance for publication preparation. This is not permission to publish. A separate explicit publication authorisation and final pre-publication checks are mandatory. Actual two-host verification and owner acceptance follow authorised publication only.
