# Structured SELECT builder — initial capability matrix
Development-only module assets/js/sql-builder.js. No UI integration or engine execution. Generates parameter placeholders with ordinal and declared logical type; it does not bind, store, interpolate or execute parameter values. Caller supplies values separately using target client binding rules. Identifiers are deliberately restricted to simple ASCII segments (1–63 characters) and quoted per dialect. Database-specific length, semantics, object existence, grouping and type correctness require external manual review; this is not a full SQL grammar.
| Capability | T-SQL | MySQL | PostgreSQL | SQLite |
|---|---|---|---|---|
| SELECT, DISTINCT, aliases, basic aggregates, grouping, ordering | yes | yes | yes | yes |
| Row limit | TOP | LIMIT | LIMIT | LIMIT |
| Parameters | @p1 | ? ordinal | $1 | ?1 |
| INNER, LEFT, CROSS | yes | yes | yes | yes |
| RIGHT | yes | yes | yes | not enabled |
| FULL | yes | no | yes | not enabled |
| Equality join predicates | yes | yes | yes | yes |
| Nested AND/OR, comparison, IN, BETWEEN, NULL | yes | yes | yes | yes |
| HAVING, subqueries, CTE, UNION, OFFSET, expressions and date builder | outstanding | outstanding | outstanding | outstanding |
SQLite right/full intentionally not enabled pending version-specific compatibility review. Unrestricted SELECT or CROSS JOIN may be expensive; a row limit does not guarantee bounded database work. No claim that emitted SQL has been verified by actual database engines. Current tests verify deterministic text, invalid options and limits. Existing utilities remain unchanged.
