# Deployment — Vercel

Suggested GitHub repo: `personal-portfolio` (separate from profile repo). Proposed Vercel URL: `johnpatrick1518.vercel.app` (not reserved; choose available name). Start local; optionally use private repository while reviewing sensitive assets. Never assume previews are private. Confirm Vercel plan eligibility and limits before connecting.

## Owner review before publishing

From this folder in Windows PowerShell:

```powershell
Remove-Item Env:KENNY_LOCAL_DRAFT, Env:PORTFOLIO_PUBLIC_URL -ErrorAction SilentlyContinue
npm.cmd run check
npm.cmd run build
npm.cmd run preview
```

Open the loopback URL printed by Astro. Check the homepage and mobile menu in both themes, project filtering, the Signal gallery, and the résumé download. The default build is non-indexable and shows a disclosure placeholder on `/research/kenny`. `noindex` is not access control; don't expose a private draft through a preview. Try the default site's keyboard flow and consult `TESTING.md` for local tests. A screen-reader check and a real-phone check remain owner review items; Antigravity was waived.

After reviewing, use a **dedicated portfolio repository**, not the parent Git repository detected during setup. Before your first push or deployment, inspect what will be uploaded. Keep `private-research/`, `research-data/`, `KENNY_CASE_STUDY.md`, `dist-local-draft/`, the original résumé and Kenny’s prototype photo out. Keep the three reviewed WebPs under `public/images/` and the sanitized PDF under `src/public-approved/documents/`; the build needs them.

Leave `PORTFOLIO_PUBLIC_URL` unset for external previews. Once you have confirmed your actual HTTPS production origin and approved the content, set it **in Vercel’s Production environment only**, with no path (for example, `https://your-confirmed-domain.example`). That enables canonical URLs and generates `sitemap.xml` and `robots.txt`; the Kenny disclosure page and 404 remain out of the sitemap and non-indexable. Never set `KENNY_LOCAL_DRAFT` on Vercel.

## Local and CI
Use supported Node/npm; `npm ci`, `npm run check`, `npm run build`, `npm run test:e2e`. CI on PR/push performs checks; Vercel Git integration handles deployment, so do not add redundant GitHub Pages deployment.

## Approval gates
1. Owner approves repository creation, visibility and first push. Check no private files or secrets are tracked. Establish `develop` for work and `main` for approved production; choose branch protection where supported.
2. Owner approves external preview and connects GitHub to Vercel, granting access only to the portfolio repository where possible. Vercel import may immediately deploy; use a sanitized approved initial baseline or configure production safeguards before linking. Do not import unfinished private content. Vercel preview access protection depends on configuration/plan; verify before relying on it.
3. In Vercel project settings, choose Astro preset, root directory containing package.json, build `npm run build`, output `dist`, npm installation/default detection, compatible Node version. Static site needs no adapter or env vars. Let framework defaults apply unless a specific override is required. Check production branch main.
4. Open PR from approved development branch; review generated preview, CI and access controls. Push to connected branches can trigger deployment. Obtain explicit owner production approval before merging into main or promoting a preview. Verify production URL, HTTPS, deep links, PDF and sitemap/canonical after confirmed domain.
5. If broken, use Vercel deployment rollback where available or revert approved commit; never rewrite history. Record deployment/commit and issue in changelog. Separately approve updating external profile links.

Official references: https://vercel.com/docs/frameworks/frontend/astro ; https://docs.astro.build/en/guides/deploy/vercel/ ; https://vercel.com/docs/git ; https://vercel.com/docs/deployments/environments .
