# Data & File Tools v0.4.0

All processing is local. Input and output are not persisted by the application. Use only authorised data; copy and export are explicit actions. Hosting access logs are separate from tool processing.

- JSON: validate syntax, format or minify without changing number or string tokens, or collapsing duplicate keys. Duplicate keys are not flagged. Maximum indentation depth 100 and formatted output 8 million characters.
- CSV Viewer: header row with unique nonempty names; consistent row width; comma, tab or semicolon separators; quoted multiline values. Search is case-insensitive; sort is ascending text order by exact header name. Preview limited to 200 rows and 10,000 cells; full matching output is JSON.
- CSV Comparison: comma-separated datasets with a single nonempty unique key column in each; exact value comparison, added/removed/changed records in JSON. No fuzzy comparison.
- XML: well-formedness validation and serialisation, not XSD validation. DTDs and custom entities rejected. Optional indentation adds whitespace only in element-only subtrees; do not enable if whitespace is significant. Serialisation is not byte-preserving.
- Converter: JSON arrays of objects or header-based CSV/TSV. Tabular export rejects nested values, fills missing/null cells with empty text, and prefixes potentially formula-like cells with an apostrophe. This intentionally changes data and is not a guarantee against every spreadsheet interpretation. Native JSON conversion may collapse duplicate keys or round decimal values; unsafe integer values and non-finite numbers are rejected. Use strings for exact numeric identifiers.
- Cleaner: trim, deduplicate, remove blank lines, optionally sort in JavaScript text order; output uses LF.
- File Inspector: up to 20 MiB, SHA-256 via Web Crypto on secure origins, browser MIME type, encoding indicators and first 32 bytes in hex. Not a malware scanner or definitive format detector.
- Encoding: UTF-8 text to/from Base64, hex, URL component encoding; invalid UTF-8 rejected on binary decoding.

Text processors accept up to one million UTF-16 code units; shared import allows up to 5 MiB, so some imported inputs exceed the processor limit. CSV accepts up to 50,000 rows including header and 1,000 columns. Conversion to tabular data is capped at 200,000 cells. Large inputs may still cause browser delays. Shared text exports use a .txt filename. File inspector has copy/reset rather than text import/export.

Browser acceptance remains required before closing the release.

## v0.9.8 quality safeguards
CSV records use a conservative 8-million UTF-16 code-unit estimated pretty-JSON expansion budget, including repeated header names. This applies to viewer, comparison and CSV/TSV conversions; split oversized datasets into smaller batches. Each comparison input is bounded separately. Base64/hex UTF-8 round-trips now preserve a leading U+FEFF and reject unpaired surrogates. JSON nesting is capped at 100 containers, including empty ones.
