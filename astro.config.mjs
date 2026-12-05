import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

const localDraft = process.env.KENNY_LOCAL_DRAFT === "1";
if (localDraft && (process.env.VERCEL || process.env.CI)) {
  throw new Error("The Kenny research draft cannot be built in CI or on Vercel.");
}

const requestedSite = process.env.PORTFOLIO_PUBLIC_URL;
let site;
if (requestedSite && !localDraft && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production")) {
  const url = new URL(requestedSite);
  if (url.protocol !== "https:" || url.href !== `${url.origin}/`) {
    throw new Error("PORTFOLIO_PUBLIC_URL must be the confirmed HTTPS site origin, without a path.");
  }
  site = url.origin;
}

export default defineConfig({
  site,
  output: "static",
  adapter: vercel({
    webAnalytics: { enabled: true },
  }),
  outDir: localDraft ? "./dist-local-draft" : "./dist",
  server: { host: "127.0.0.1" },
  // Keep staged public/ files out of the dev server and build until asset review.
  publicDir: "./src/public-approved",
  integrations: site ? [{
    name: "portfolio-sitemap",
    hooks: {
      "astro:build:done": async ({ pages, dir }) => {
        const paths = pages.map(({ pathname }) => `/${pathname.replace(/^\/+|\/+$/g, "")}`);
        const entries = [...new Set(paths)].sort()
          .filter((path) => !["/404", "/404.html", "/research/kenny"].includes(path))
          .map((path) => `  <url><loc>${new URL(path, site).href.replaceAll("&", "&amp;")}</loc></url>`);
        await writeFile(new URL("sitemap.xml", dir),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`);
        await writeFile(new URL("robots.txt", dir), `User-agent: *\nSitemap: ${site}/sitemap.xml\n`);
      },
    },
  }] : [],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "virtual:kenny-details": fileURLToPath(
          new URL(
            localDraft ? "./private-research/KennyDraft.astro" : "./src/components/KennyDisclosure.astro",
            import.meta.url,
          ),
        ),
      },
    },
  },
});
