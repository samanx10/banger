// Installs a released banger-ui into a temporary folder, runs `check` there and
// writes the job summary. Nothing is installed from the repository under review.
import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const TOOLS = ["playwright@1.66.0", "@axe-core/playwright@4.14.1"];

export function readInputs(env) {
  const version = env.BANGER_VERSION ?? "";
  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version))
    throw Error("Set the version input to an exact release such as 1.2.3.");
  const url = URL.canParse(env.BANGER_URL ?? "") ? new URL(env.BANGER_URL) : null;
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password)
    throw Error("Set the url input to an HTTP or HTTPS address without credentials.");
  const colorScheme = env.BANGER_COLOR_SCHEME ?? "";
  if (!["", "light", "dark"].includes(colorScheme))
    throw Error("The color-scheme input must be light or dark.");
  return { version, url: url.href, colorScheme };
}

// Report values come from the checked page, so they are never written as markup.
const plain = (value) =>
  String(value)
    .replace(/\s+/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/[\\`*_[\]()|!#~>]/g, "\\$&");

export function summary(report, { version, code }) {
  const title = "## Banger check\n\n";
  if (!report)
    return (
      title +
      "The check did not run (exit " + code + "). See the step log. " +
      "banger-ui " + plain(version) + " must include the check command.\n"
    );
  return (
    title +
    "Page: " + plain(report.url) + "\n\n" +
    (code === 0 ? "No automated blockers." : "Automated blockers found.") +
    " This does not judge visual quality or whether tasks can be completed.\n\n" +
    "| Width | Horizontal overflow | Browser errors | Serious or critical axe rules |\n" +
    "| --- | --- | --- | --- |\n" +
    report.checks
      .map(
        (check) =>
          "| " + plain(check.width) + " | " + (check.horizontalOverflow ? "yes" : "no") +
          " | " + check.errors.length + " | " +
          (check.blocking.map(plain).join(", ") || "none") + " |",
      )
      .join("\n") +
    "\n\nScreenshots and full reports are in the evidence artifact.\n"
  );
}

export function run(env, exec = spawnSync) {
  const { version, url, colorScheme } = readInputs(env);
  const dir = mkdtempSync(join(env.RUNNER_TEMP || tmpdir(), "banger-check-"));
  const evidence = join(dir, "evidence");
  writeFileSync(join(dir, "package.json"), '{"private":true}\n');
  const step = (command, args) =>
    exec(command, args, { cwd: dir, env, stdio: "inherit" }).status ?? 2;
  const node = (script, ...args) =>
    step(process.execPath, [join(dir, "node_modules", script), ...args]);
  let code = step("npm", [
    "install", "--no-save", "--no-package-lock", "--ignore-scripts", "--no-audit", "--no-fund",
    "banger-ui@" + version, ...TOOLS,
  ]);
  code ||= node("playwright/cli.js", "install", "--with-deps", "chromium");
  // A failed setup must not look like page findings (exit 1).
  if (code) code = 2;
  else
    code = node(
      "banger-ui/banger.mjs", "check", url, "--out", evidence,
      ...(colorScheme ? ["--color-scheme", colorScheme] : []),
    );
  const file = join(evidence, "checks.json");
  const report = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  // An unknown command also exits non-zero, without a report.
  if (!report && code !== 0) code = 2;
  if (env.GITHUB_STEP_SUMMARY)
    appendFileSync(env.GITHUB_STEP_SUMMARY, summary(report, { version, code }));
  if (env.GITHUB_OUTPUT && report)
    appendFileSync(env.GITHUB_OUTPUT, "evidence=" + evidence + "\n");
  return code;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = run(process.env);
  } catch (error) {
    console.error("Banger:", error.message);
    process.exitCode = 2;
  }
}
