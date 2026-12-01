# Foundation acceptance checklist

- Load dashboard on both host paths; verify assets load.
- Confirm 12 planned tiles and eight categories.
- Search JSON; expect one result. Search nonexistent text; expect empty state.
- Select Networking; expect empty state. Return to All tools.
- Toggle theme and reload; verify preference persists where storage is permitted.
- Check keyboard focus and narrow viewport layout.
- Inspect network requests for unexpected external calls.

Browser execution and deployment verification pending.

- Verify skip link, clear search and description matching.
- Verify 404 return link on both hosts.

## Acceptance record — 2026-12-01

Repository owner reported all 12 browser checks passed across GitHub Pages and Cloudflare Pages: homepage, stylesheets, 12 tiles, category filtering, search and clear, theme switching, theme persistence, responsive layout, custom 404, return link, no visible JavaScript errors, and identical content. Stage 1 accepted. Results are user-reported, not independently browser-tested by the assistant. Offline installation and functional utilities remain out of scope.

## Stage 2 acceptance (pending)
Run Node regression tests and syntax checks via Actions. In browser verify favourites, reload persistence, recent order, search aliases, Ctrl+K, settings reset, demo processing, copy, import/export, reset, navigation cleanup, keyboard focus, responsive layout and both themes. Repeat foundation checks after deployment.

### Stage 2 acceptance — 2026-12-01
User-reported browser acceptance: all 25 checks passed on both GitHub Pages and Cloudflare Pages. Covers foundation regression, search, favourites, recent tools, settings, demonstration processing, clipboard, file import/export, reset, navigation cleanup and deployment consistency. CI run 46640638456 passed regression and syntax checks. Release merge a4c079be5d2278aa87f18d24bfa6da30fa48410b. Browser results are user-reported, not independently reproduced.

### Branding v0.2.1 acceptance — 2026-12-01
All 18 post-deployment checks passed, as reported by the user, covering branding, responsive layout, both themes, favicon, manifest icons, 404, workbench regression and README. Both hosting platforms accepted. CI run 46646910735 succeeded before merge e862079ae1445a6b1089304c85d75662edb18ebe. Browser checks were not independently reproduced.
