import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import lighthouse from "lighthouse";

const base = "http://127.0.0.1:4411";
const port = 9511;
const output = resolve(".astro/lighthouse");
const homeOnly = process.argv.includes("--home-only");
const traceHome = process.argv.includes("--trace-home");
const browserPath = process.env.LIGHTHOUSE_BROWSER_PATH ??
  resolve(process.env["ProgramFiles(x86)"] ?? "", "Microsoft/Edge/Application/msedge.exe");
await mkdir(output, { recursive: true });

async function ready(url) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const response = await fetch(url).catch(() => null);
    if (response?.ok) return;
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const preview = spawn(process.execPath, [
  "node_modules/astro/bin/astro.mjs", "preview", "--host", "127.0.0.1", "--port", "4411",
], { env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1", KENNY_LOCAL_DRAFT: "0" }, stdio: "inherit" });
let browser;
try {
  await ready(base);
  browser = spawn(browserPath, [
    "--headless=new", "--no-first-run", "--disable-background-networking", "--disable-sync",
    "--disable-component-update", "--no-proxy-server",
    `--remote-debugging-port=${port}`, `--user-data-dir=${resolve(output, `profile-${process.pid}`)}`,
    "about:blank",
  ], { stdio: "ignore" });
  const launchError = new Promise((_, reject) => browser.once("error", reject));
  await Promise.race([ready(`http://127.0.0.1:${port}/json/version`), launchError]);
  const catalogCls = [];
  const homeScores = [];
  const samples = Array.from({ length: 5 }, (_, i) => ["/", i ? `home-repeat-${i + 1}` : "home"]);
  const routes = homeOnly ? samples : [...samples, ["/projects", "projects"], ["/projects/signal", "signal"], ["/research/kenny", "kenny"], ["/about","about"], ["/resume","resume"], ["/projects","projects-repeat-2"], ["/projects","projects-repeat-3"]];
  for (const [path, file] of routes) {
    const result = await lighthouse(`${base}${path}`, {
      port,
      output: "json",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    });
    if (!result || result.lhr.runtimeError) throw new Error(result?.lhr.runtimeError?.message ?? "Lighthouse produced no result.");
    await writeFile(resolve(output, `${file}.json`), result.report);
    if (path === "/" && traceHome && result.artifacts?.Trace) {
      await writeFile(resolve(output, `${file}.trace.json`), JSON.stringify(result.artifacts.Trace));
    }
    const scores = Object.entries(result.lhr.categories).map(([name, { score }]) => `${name} ${Math.round(score * 100)}`);
    const { audits } = result.lhr;
    if (path === "/projects") catalogCls.push(audits["cumulative-layout-shift"].numericValue);
    if (path === "/") homeScores.push(Math.round(result.lhr.categories.performance.score * 100));
    console.log(`${path} (${file}): mobile ${scores.join(", ")}; LCP ${audits["largest-contentful-paint"].displayValue}, CLS ${audits["cumulative-layout-shift"].displayValue}, TBT ${audits["total-blocking-time"].displayValue}`);
  }
  const median = (values) => [...values].sort((a,b) => a-b)[Math.floor(values.length / 2)];
  console.log(`Homepage Performance: ${homeScores.join(", ")}; median ${median(homeScores)}, range ${Math.min(...homeScores)}–${Math.max(...homeScores)}`);
  if (catalogCls.length) console.log(`Projects CLS: ${catalogCls.map((value) => value.toFixed(5)).join(", ")}; median ${median(catalogCls).toFixed(5)}`);
} finally {
  browser?.kill();
  preview.kill();
}
