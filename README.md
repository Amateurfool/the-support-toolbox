# The Support Toolbox

![The Support Toolbox](assets/images/branding/logo.webp)

Technical tools. One workspace.

An open-source, privacy-focused browser toolkit for IT support, system administration and development.

## Foundation v0.1 (historical)

Open index.html in a modern browser or serve the repository root as a static site. The dashboard supports search, category filters and dark/light themes. All 12 listed utilities are planned, not implemented. No backend or external dependencies are required. Only the theme preference is stored. Offline installation is not yet supported.

## Deployment

GitHub Pages: publish main from the repository root after approval. Cloudflare Pages: connect the repository, select main, use no framework or build command and publish the repository root. Both deployments require configuration and browser verification.

See [architecture](docs/architecture.md), [roadmap](docs/roadmap.md), [testing](docs/testing.md) and [security](SECURITY.md).

## Licence

GNU GPL v3; see LICENSE.

## Core Workbench v0.2.0 (historical)
Development release adds keyword search, favourites, recent utility previews, settings and a local text-processing demonstration. Run `node --test tests/*.test.cjs` from the repository root. Production utilities remain planned.

## Database & SQL v0.3.0 (release candidate)
Seven local utilities: IN Clause Generator, Formatter, Safety Checker, SELECT Query Builder, Comparison, Quick Reference and Snippet Library. The directory contains 16 entries, seven available and nine planned. Only theme, favourite and recent identifiers persist. SQL input and output are not automatically saved. No database execution or connections. Basic SQL syntax only; dialect-specific row limits and reference examples cover SQL Server, MySQL, PostgreSQL and SQLite. Safety warnings are heuristic, not permission to execute. See [SQL guide](docs/sql-guide.md).
