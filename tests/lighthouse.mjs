import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import lighthouse from "lighthouse";

const base = "http://127.0.0.1:4411";
const port = 9511;
const output = resolve(".astro/lighthouse");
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
  for (const [path, file] of [["/", "home"], ["/projects", "projects"], ["/projects/signal", "signal"]]) {
    const result = await lighthouse(`${base}${path}`, {
      port,
      output: "json",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility"],
    });
    if (!result || result.lhr.runtimeError) throw new Error(result?.lhr.runtimeError?.message ?? "Lighthouse produced no result.");
    await writeFile(resolve(output, `${file}.json`), result.report);
    const { performance, accessibility } = result.lhr.categories;
    console.log(`${path}: mobile performance ${Math.round(performance.score * 100)}, accessibility ${Math.round(accessibility.score * 100)}`);
  }
} finally {
  browser?.kill();
  preview.kill();
}
