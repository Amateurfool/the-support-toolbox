# Database & SQL v0.3.0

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
