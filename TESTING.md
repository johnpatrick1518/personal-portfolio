# Testing and acceptance

Record actual command, environment, date, result, screenshot/evidence and outstanding issue. Never report a pass without execution.

- `npm ci`, `npm run check`, `npm run build`, `npm run test:e2e` (after scripts are implemented); inspect build output and warnings. Test production build using `npm run preview`.
- Route smoke tests for all specified routes, deep links, 404 status, nav and anchor links, external GitHub/LinkedIn hrefs and résumé file. If asset is missing, verify graceful fallback.
- Test 360, 390, 768, 1024, 1440px widths; no horizontal overflow, text clipping, inaccessible controls or layout jumps. Check Chrome/Edge and Firefox; Safari/WebKit if available, plus actual mobile manual check.
- Theme: initial system dark/light, manual override persistence after navigation/reload, keyboard activation, no flash; storage unavailable fallback. Project filtering: counts, multiple categories, clear/reset, no-JS visibility. Galleries: keyboard, Escape, focus restoration; charts: accessible summary/table; progress and back-to-top work.
- Accessibility: WCAG AA contrast, logical headings, landmarks, visible focus, skip link, meaningful labels, screen-reader checks, reduced motion. Use automated axe if approved plus manual checks.
- Performance: optimize image sizes and lazy loading, avoid unnecessary scripts; aim for Lighthouse performance/accessibility >=90 on representative mobile build, report measured values not promises.
- Privacy: inspect tracked files and built dist for phone/email/student ID, secrets, local paths, private documents, photo metadata; verify public PDF text, links and metadata before approval. Confirm research claims and data source licenses; check placeholders are clearly marked.
- Vercel: test approved preview URL separately, production deep links, HTTPS, résumé response, mobile layout, browser console and network errors. Verify canonical URL and sitemap after confirmed domain. Obtain user approval before production deployment.

## Local browser suite

Build with `npm.cmd run build` before running the tests. On Windows, set `$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $PWD.Path '.astro/stage-9/browsers'` to use the workspace-local Firefox installed for this kit. Run `npm.cmd run test:e2e` to test the default build in installed Edge and Playwright Firefox. The axe checks run in Edge; the route and interaction suite runs in both. The preview is loopback-only and the tests block external page requests.

Run `npm.cmd run test:lighthouse` for mobile-emulated Lighthouse checks of the homepage, catalog, and Signal. JSON reports are written under `.astro/lighthouse/`. The script uses installed Edge on Windows, or the executable designated by `LIGHTHOUSE_BROWSER_PATH`. Neither command publishes anything. Ask before downloading missing browsers.
