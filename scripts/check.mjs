import { createHash as checkCreateHash } from "node:crypto";
import { createRequire } from "node:module";
import * as fs from "node:fs";
import * as paths from "node:path";
import * as util from "node:util";

const checkWidths = [320, 375, 768, 1280, 1440, 1920];
const checkUsage =
  "Usage: banger check <http(s)://url> [--out NEW_DIRECTORY] [--color-scheme light|dark]";
const checkSetup =
  "In this project, install playwright and @axe-core/playwright as dev dependencies, then run npx playwright install chromium.";
const checkBrowserSetup =
  "Chromium for Playwright is missing. Run npx playwright install chromium in this project.";

// Drops query strings and fragments, which often carry tokens.
const checkAddress = (value) => {
  const url = new URL(value);
  return url.origin + url.pathname;
};
const checkHash = (data) =>
  checkCreateHash("sha256").update(data).digest("hex");

function checkTarget(value) {
  const target = URL.canParse(value) ? new URL(value) : null;
  if (
    !target ||
    !["http:", "https:"].includes(target.protocol) ||
    target.username ||
    target.password
  )
    throw Error("Use an HTTP or HTTPS URL without embedded credentials.");
  return target;
}

function loadCheckTools() {
  const require = createRequire(paths.join(process.cwd(), "package.json"));
  try {
    return {
      chromium: require("playwright").chromium,
      AxeBuilder: require("@axe-core/playwright").AxeBuilder,
    };
  } catch (error) {
    if (error.code === "MODULE_NOT_FOUND") throw Error(checkSetup);
    throw error;
  }
}

function checkDirectory(out) {
  if (out === undefined) {
    const root = paths.resolve("evidence");
    fs.mkdirSync(root, { recursive: true });
    return fs.mkdtempSync(paths.join(root, "check-"));
  }
  if (!out.trim()) throw Error("Choose a new directory for --out.");
  const path = paths.resolve(out);
  fs.mkdirSync(paths.dirname(path), { recursive: true });
  try {
    fs.mkdirSync(path);
  } catch (error) {
    if (error.code === "EEXIST")
      throw Error(
        "The output directory already exists. Choose a new path for --out.",
      );
    throw error;
  }
  return path;
}

async function checkViewport(browser, AxeBuilder, target, options) {
  const { width, out, colorScheme } = options;
  const height = width <= 768 ? 812 : 1058;
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    const record = (message) => {
      if (errors.length < 10) errors.push(message.slice(0, 500));
    };
    page.on("pageerror", (error) => record(error.message));
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const { url } = message.location();
      record(
        message.text().startsWith("Failed to load resource") &&
          URL.canParse(url)
          ? message.text() + " (" + checkAddress(url) + ")"
          : message.text(),
      );
    });
    // Full Chrome throws on an error status with an empty body, so keep the
    // status from the response event.
    let status;
    page.on("response", (reply) => {
      if (
        reply.request().isNavigationRequest() &&
        reply.frame() === page.mainFrame()
      )
        status = reply.status();
    });
    const response = await page
      .goto(target.href, { waitUntil: "load" })
      .catch((error) => {
        if (status >= 400)
          throw Error("Navigation failed (HTTP " + status + ").");
        throw Error(
          "Could not load " +
            checkAddress(target) +
            ": " +
            util.stripVTControlCharacters(error.message).split("\n")[0],
        );
      });
    if (!response || !response.ok())
      throw Error(
        "Navigation failed (HTTP " + (response?.status() ?? "unknown") + ").",
      );
    // Client-rendered content and late errors appear after load. Pages that
    // poll never go idle, so the wait is capped.
    await page
      .waitForLoadState("networkidle", { timeout: 5000 })
      .catch(() => {});
    await page.waitForTimeout(1000);
    await page.evaluate(() => document.fonts.ready.then(() => null));
    const capture = async (screenshot, fullPage) => {
      const image = await page.screenshot({
        path: paths.join(out, screenshot),
        animations: "disabled",
        fullPage,
      });
      return { screenshot, sha256: checkHash(image) };
    };
    const viewport = await capture("page__" + width + ".png", false);
    const full = await capture("page__" + width + "__full.png", true);
    const horizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    const blocking = violations
      .filter((v) => ["serious", "critical"].includes(v.impact))
      .map((v) => v.id);
    return {
      url: checkAddress(page.url()),
      width,
      height,
      ...viewport,
      fullPage: full,
      horizontalOverflow,
      errors,
      blocking,
      violations,
    };
  } finally {
    await context.close();
  }
}

async function checkCapture(browser, AxeBuilder, target, out, colorScheme) {
  const checks = [];
  const axe = [];
  for (const width of checkWidths) {
    const { violations, ...check } = await checkViewport(
      browser,
      AxeBuilder,
      target,
      { width, out, colorScheme },
    );
    if (!checks.length && check.url !== checkAddress(target))
      console.log("Redirected to " + check.url + ". That page was checked.");
    axe.push({ width, violations });
    checks.push(check);
    const findings = [
      check.horizontalOverflow && "horizontal overflow",
      check.errors.length && "browser errors",
      ...check.blocking.map((id) => "axe: " + id),
    ].filter(Boolean);
    console.log(width + "px: " + (findings.join(", ") || "clean"));
    if (findings.length) process.exitCode = 1;
  }
  const axeData = JSON.stringify(axe, null, 2);
  const report = {
    schemaVersion: 1,
    url: checkAddress(target),
    colorScheme,
    capturedAt: new Date().toISOString(),
    browser: "chromium",
    browserVersion: browser.version(),
    axeSha256: checkHash(axeData),
    checks,
  };
  fs.writeFileSync(paths.join(out, "axe.json"), axeData, { flag: "wx" });
  fs.writeFileSync(
    paths.join(out, "checks.json"),
    JSON.stringify(report, null, 2),
    { flag: "wx" },
  );
}

async function checkUrl(args) {
  const { positionals, values } = util.parseArgs({
    args,
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      out: { type: "string" },
      "color-scheme": { type: "string" },
    },
  });
  if (values.help)
    return console.log(
      [
        checkUsage,
        checkSetup,
        "Without --out, evidence goes to a new folder under evidence/.",
        "Exit 0: clean. Exit 1: findings. Exit 2: incomplete check.",
      ].join("\n"),
    );
  if (positionals.length !== 1) throw Error(checkUsage);
  const colorScheme = values["color-scheme"] ?? "light";
  if (!["light", "dark"].includes(colorScheme)) throw Error(checkUsage);
  const target = checkTarget(positionals[0]);
  const { chromium, AxeBuilder } = loadCheckTools();
  const browser = await chromium
    .launch({ executablePath: process.env.CHROME_PATH })
    .catch((error) => {
      if (error.message.includes("Executable doesn't exist"))
        throw Error(checkBrowserSetup);
      throw error;
    });
  try {
    const out = checkDirectory(values.out);
    try {
      await checkCapture(browser, AxeBuilder, target, out, colorScheme);
    } catch (error) {
      // This run created the folder, so a partial capture is safe to drop.
      fs.rmSync(out, { recursive: true, force: true });
      throw error;
    }
    console.log("Evidence: " + out);
    return out;
  } finally {
    await browser.close();
  }
}
