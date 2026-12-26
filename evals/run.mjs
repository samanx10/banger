import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import { platform, release, arch } from "node:os";

const root = resolve(import.meta.dirname, "..");
const briefs = JSON.parse(readFileSync(join(import.meta.dirname, "briefs.json"), "utf8"));
const [command, ...args] = process.argv.slice(2);

function usage() {
  throw Error("Usage: node evals/run.mjs prepare G1 --out DIR --model NAME [--config FILE] | capture --out DIR --url URL [--artifact PATH ...]");
}
function options(argv) {
  const result = { artifact: [] };
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith("--") || !argv[i + 1]) usage();
    const key = argv[i].slice(2);
    if (!["out", "model", "config", "url", "artifact"].includes(key)) usage();
    if (key === "artifact") result.artifact.push(argv[i + 1]);
    else if (result[key] !== undefined) usage();
    else result[key] = argv[i + 1];
  }
  return result;
}
function sha(content) { return createHash("sha256").update(content).digest("hex"); }
function git(...args) {
  try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return null; }
}
function saveJson(path, value) { writeFileSync(path, JSON.stringify(value, null, 2) + "\n"); }
function contains(parent, path) {
  const child = relative(parent, path);
  return !isAbsolute(child) && child !== ".." && !child.startsWith(".." + sep);
}

if (command === "prepare") {
  const [id, ...rest] = args;
  const brief = briefs.find((x) => x.id === id);
  const { out: output, model, config } = options(rest);
  if (!brief || !output || !model) usage();
  const out = resolve(output);
  if (existsSync(out)) throw Error("Run directory already exists: " + out);
  mkdirSync(out, { recursive: true });
  const configPath = config ? resolve(config) : join(root, "agent-kit/AGENTS.md");
  const configBytes = readFileSync(configPath);
  copyFileSync(configPath, join(out, "config.snapshot"));
  writeFileSync(join(out, "prompt.md"), brief.prompt + "\n");
  saveJson(join(out, "metadata.json"), {
    schemaVersion: 1, briefId: id, archetype: brief.archetype,
    promptSha256: sha(brief.prompt + "\n"), model,
    configSource: configPath, configSha256: sha(configBytes),
    preparedAt: new Date().toISOString(),
    repository: { commit: git("rev-parse", "HEAD"), dirty: !!git("status", "--porcelain") },
    environment: { node: process.version, platform: platform(), release: release(), arch: arch(),
      playwright: JSON.parse(readFileSync(join(root, "node_modules/playwright/package.json"), "utf8")).version,
      axePlaywright: JSON.parse(readFileSync(join(root, "node_modules/@axe-core/playwright/package.json"), "utf8")).version },
  });
  console.log(out);
} else if (command === "capture") {
  const { out: output, url, artifact } = options(args);
  if (!output || !url) usage();
  const out = resolve(output);
  if (!existsSync(join(out, "metadata.json"))) throw Error("Prepare this run first: " + out);
  if (existsSync(join(out, "automated-checks.json"))) throw Error("Capture already exists in this run");
  const target = new URL(url);
  if (!(["http:", "https:"].includes(target.protocol))) throw Error("URL must use HTTP or HTTPS");
  const files = join(out, "outputs");
  mkdirSync(files, { recursive: true });
  for (const path of artifact) {
    const source = resolve(path);
    if (!existsSync(source) || contains(out, source) || contains(source, out)) throw Error("Invalid artifact path: " + path);
    const destination = join(files, basename(source));
    if (existsSync(destination)) throw Error("Duplicate artifact name: " + destination);
    cpSync(source, destination, { recursive: true });
  }
  const { chromium } = await import("playwright");
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const errors = [];
  const widths = [320, 375, 768, 1280, 1440, 1920];
  const checks = [];
  try {
    const context = await browser.newContext({ locale: "en-US", timezoneId: "UTC", reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("console", (message) => {
      if (message.type() === "error") errors.push({ kind: "console", message: message.text() });
    });
    page.on("requestfailed", (request) => errors.push({ kind: "requestfailed", url: request.url() }));
    page.on("pageerror", (error) => errors.push({ kind: "pageerror", message: error.message }));
    page.on("response", (response) => { if (response.status() >= 400) errors.push({ kind: "http", status: response.status(), url: response.url() }); });
    mkdirSync(join(out, "screenshots"), { recursive: true });
    for (const width of widths) {
      await page.setViewportSize({ width, height: width <= 768 ? 812 : 1058 });
      await page.goto(target.href, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ animations: "disabled", path: join(out, "screenshots", `${width}.png`), fullPage: true });
      checks.push({ width, horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
        pageWidth: await page.evaluate(() => document.documentElement.scrollWidth) });
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(target.href, { waitUntil: "networkidle" });
    const axe = await new AxeBuilder({ page }).analyze();
    saveJson(join(out, "axe.json"), axe);
    const metadata = JSON.parse(readFileSync(join(out, "metadata.json"), "utf8"));
    saveJson(join(out, "automated-checks.json"), {
      schemaVersion: 1, browser: browser.version(), url: target.href, capturedAt: new Date().toISOString(),
      briefId: metadata.briefId, viewportChecks: checks, browserErrors: errors,
      accessibility: { viewport: 375, violationCount: axe.violations.length,
        violations: axe.violations.map(({ id, impact, nodes }) => ({ id, impact, affectedNodes: nodes.length })) },
      note: "Automated evidence only. Visual quality, flows, and task completion require manual review.",
    });
    console.log(out);
  } finally { await browser.close(); }
} else usage();
