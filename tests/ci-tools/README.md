# CI-only browser test dependency (preparation)

OT26 authorises the existing Playwright 1.56.1 and its necessary transitive test dependencies solely for lockfile preparation and verification. This directory is not an application dependency or runtime asset. No additional browser acquisition is authorised.

The isolated preparation environment could not resolve registry.npmjs.org (EAI_AGAIN). A verified lockfile has not yet been generated. The 13 existing CI install commands are intentionally unchanged; do not switch them to npm ci until a real lockfile has been generated and reviewed, and a clean installation verified.

In an authorised network-capable environment, run `npm install --prefix tests/ci-tools --package-lock-only --ignore-scripts --no-audit --no-fund` using the official npm registry. Review the exact versions, registry URLs, integrity metadata and dependency/licence scope. Then run `npm ci --prefix tests/ci-tools --ignore-scripts --no-audit --no-fund`. Browser fixtures use CommonJS and must resolve the isolated installation (e.g. `NODE_PATH` set to the absolute tests/ci-tools/node_modules directory). Verify resolution and all browser jobs before replacing the existing commands. Do not download additional browsers; use runner-provided Chrome. Do not publish node_modules or add any dependency to the offline manifest.
