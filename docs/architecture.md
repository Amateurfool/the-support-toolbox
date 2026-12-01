# Architecture

Static HTML, CSS and JavaScript with relative asset paths for both hosting platforms. The registry separates catalogue metadata from future tool implementations. Render user text using textContent. Store preferences only, not tool inputs. No external libraries or network calls in the dashboard. Offline caching and installability are deferred until tested.

## Core Workbench
`preferences.js` validates and stores utility IDs only; `workbench.js` mounts a text processor with ephemeral input/output and a destroy method. File imports are capped at 5 MiB. The demo is not a production utility. Browser origins maintain independent preferences.
