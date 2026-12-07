# Database & SQL — Advanced SQL Workbench introduced in v1.3

The bounded review-only SQL capabilities are included in accepted v1.9.9-rc.1. The original scope and simulator limitations remain binding; see [current release status](v1.9.9-release-preparation.md).

The following seven legacy tools are retained for compatibility.

All processing is local. Use authorised data only. Copy and export are explicit actions; clipboard and downloaded files are outside the application's control. No query is executed. Inputs are cleared when leaving the tool; preferences contain only utility identifiers and theme.

| Utility | Usage |
|---|---|
| IN Clause Generator | Choose text or numeric values, newline/comma/tab delimiter and optional simple column name. Text apostrophes are doubled; duplicates and empty entries removed. Comma mode is not a CSV parser. |
| Formatter | Paste simple SQL and process. Keyword casing and clause breaks are heuristic. Comments, dollar quoting and backslashes are rejected; review output. |
| Safety Checker | Paste SQL and review warnings. Absence of warnings does not imply safety. Nested and dialect-specific constructs may evade detection. |
| Query Builder | Choose dialect, table, columns, optional equality filter, sort and row limit. SQL Server uses TOP; others LIMIT. Simple unquoted identifiers and text filter values only. |
| Comparison | Paste two statements in separate fields. Exact line-position comparison or trim each line; not semantic equivalence. |
| Quick Reference | Search a keyword or leave empty for all entries. |
| Snippet Library | Search read-only built-in templates. Replace placeholders and review before use. |

SQL text processors limit input to 500,000 UTF-16 code units per input. Shared text import permits up to 5 MiB; imported text may exceed the processor limit. No full dialect parser or database validation is provided. Generated SQL is for manual review, not a substitute for parameterised application queries. Database settings, reserved identifiers and encoding can affect correctness. Use least privilege and review target rows before any modification.

## Examples

Text IN: O'Brien becomes 'O''Brien'. Numeric IN: 1,2,2 becomes IN (1, 2) with comma delimiter. Query Builder: table Customers, columns *, row limit 10 produces SELECT TOP (10) * FROM Customers for SQL Server or SELECT * FROM Customers LIMIT 10 for other supported dialects.

## Verification

Run node --test tests/*.test.cjs and node --check for every assets/js/*.js file. See testing.md for browser acceptance.

## Advanced SQL Workbench (introduced in v1.3)
Choose Database & SQL, then filter by tool group. Original IDs are preserved. The advanced utilities have separate controls and contextual instructions. Select the matching dialect before generating or reviewing text. All output is review-only; placeholders and binding metadata are separate. Copy/export a review bundle when available to retain these together; plain SQL text transfers do not retain metadata or the source dialect automatically.

| Group | Advanced modes |
|---|---|
| Query construction | Advanced Query Builder, JOIN, WHERE, Date Expression |
| Query review | Advanced Formatter, Explainer, Safety Checker, Comparison, Modification Preview |
| Evidence | Execution Plan Viewer, Schema Comparison |
| Script generation | INSERT, UPDATE, IN List, Table Definition, Index, Stored Procedure, Transaction |
| Development workspace | Test Data Generator, SQL Scratchpad, SQL Query Simulator |
| Reference and conversion | Data Type Reference, Dialect Converter, combined Quick Reference and Snippets |

[Builder capability matrix](sql-builder-capabilities-v1.3.md), [interfaces](sql-interface-v1.3.md), [lexical analysis](sql-lexical-analysis-v1.3.md), [review](sql-review-engines-v1.3.md), [script generation](sql-script-generation-v1.3.md), [evidence](sql-evidence-v1.3.md), [workspace](sql-workspace-v1.3.md), [reference/conversion](sql-reference-conversion-v1.3.md) and [simulator](sql-query-simulator-v1.3.md) describe the supported subsets and historical development checkpoints. SQL Server is primary; secondary profiles are limited, not guaranteed engine compatibility. Nested groups, compound queries, multiple sorts and multi-column joins require structured JSON where not exposed visually. No actual database-engine compatibility tests or full parser. No automatic migration SQL, automatic query execution, or live connection. Schema catalogue capture template must be reviewed and run separately by the user in an authorised environment.

**SIMULATION ONLY:** use the supported visual/structured builder definition or seeded synthetic generator transfer, select a fixture, provide fictional typed bindings and explicitly select Simulate query. Results and logical stages describe the model, not a database. The simulator supports bounded single SELECT structures, INNER/LEFT joins, groups, comparisons, NULL logic, IN/BETWEEN, simple case-sensitive LIKE/NOT LIKE (% and _ only), aggregates, grouping/HAVING, distinct, sorting and pagination. No raw SQL, CTEs, UNION, subqueries, arbitrary expressions or actual execution. SQL dialect/collation/precision/NULL ordering can differ. The simulator cannot validate safety, syntax, compatibility, permissions, performance, plans or actual results. Use authorised test databases for independent validation. Reports retain caveats on-screen and in clipboard/download. No arbitrary records or simulator-to-SQL transfers.

Scratchpad tabs are session-only; explicitly export the JSON workspace before leaving if required. Reset and navigation discard in-memory work; browser/OS retention and saved exports remain outside the application's control.
