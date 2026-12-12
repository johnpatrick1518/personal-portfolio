# John Patrick D. Panoy — Professional Portfolio V2.1

[Live website](https://johnpatrick1518-chi.vercel.app) · [GitHub](https://github.com/johnpatrick1518) · [LinkedIn](https://www.linkedin.com/in/johnpatrick-panoy/)

## Overview

A responsive Astro, TypeScript and Tailwind CSS portfolio showcasing AI, applied computing research, robotics and data analytics. V2.1 introduces a futuristic monochromatic design, custom technical illustrations, full-color portrait, approved KENNY artwork and actual static mobile application screenshots. The source repository is public on GitHub; the website is deployed on Vercel.

## Featured projects

| Project | Focus |
|---|---|
| KENNY | Undergraduate team thesis; conceptual artwork and actual static mobile screens |
| Bicol Data Observatory | Released v1.0.0; synthetic socioeconomic analytics |
| Kenny Gesture Lab | Three-class hand gesture classification |
| Hand Gesture Recognition | ThumbScan vision experiments |
| Signal | Local network monitoring and synthetic demo |
| ESP32 Joystick | Embedded motor control |

[BSDA live application](https://bicol-data-observatory.streamlit.app) · [Source](https://github.com/johnpatrick1518/Bicol-Data-Observatory) · [Release](https://github.com/johnpatrick1518/Bicol-Data-Observatory/releases/tag/v1.0.0)

## Design and architecture

Responsive homepage, About, project catalog, showcases and privacy-safe public résumé. Five custom SVG thumbnails, dark/light themes, reduced motion, sitemap, robots.txt and custom 404. No contact route.

```mermaid
flowchart LR
 A[Reviewed content and assets] --> B[Astro pages]
 C[TypeScript and Tailwind] --> B
 B --> D[Static build]
 D --> E[Vercel production]
 F[Playwright and accessibility checks] --> D
```

Package manifest: Node.js 26.x, Astro 7.4.14, TypeScript 6.0.3, Tailwind CSS 4.3.5. Local Inter, JetBrains Mono and Space Grotesk fonts. Package version 0.1.0 is distinct from website release v2.1.0.

## Local development and testing

For authorized contributors:

```bash
npm ci
npm run dev
npm run check
npm run build
npm run preview
npm run test:e2e
```

Windows users may use npm.cmd. See [TESTING.md](TESTING.md) and [DEPLOYMENT.md](DEPLOYMENT.md). Lighthouse script: npm run test:lighthouse.

## Production release

v2.1.0 · commit 2fbad37cc0e8db085591defe5d9c7bf0eedae643 · [PR #3](https://github.com/johnpatrick1518/personal-portfolio/pull/3).

Reported acceptance: zero type diagnostics, successful build, 32 browser tests passed, zero failed, two intentional Firefox accessibility skips (Edge ran those checks). Ten live HTML routes matched the verified build; custom 404 and desktop/mobile checks passed. These are release-report results, not a fresh test run.

## Privacy and research ethics

KENNY is undergraduate team research. Conceptual artwork is labeled, actual static screenshots are not live controls, and private manuscript/research files and private résumé are excluded. Signal demo screenshots and BSDA socioeconomic observations are synthetic. Preserve these disclosures and the existing production domain. No new source or asset license is granted.
