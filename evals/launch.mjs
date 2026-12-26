// Runs each builder in a throwaway workspace with its own HOME and config directory.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import {
  accessSync,
  constants,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { basename, delimiter, dirname, extname, join, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "..");

// Sent after the brief, identically to both arms.
const delivery = (minutes) =>
  "This is a non-interactive run, so make reasonable assumptions and do not wait for answers. " +
  "You have " + minutes + " minutes. Deliver the finished UI as static files that work without a build step, " +
  "with index.html at the project root. Do not leave a server running.";

const userPaths = [".claude", ".claude.json", ".codex", ".agents", ".gemini", "AGENTS.md", "CLAUDE.md", ".config/claude"];
const systemPaths = [
  "/Library/Application Support/ClaudeCode/CLAUDE.md",
  "/Library/Application Support/ClaudeCode/managed-settings.json",
  "/Library/Application Support/ClaudeCode/.claude",
  "/etc/claude-code/CLAUDE.md",
  "/etc/claude-code/managed-settings.json",
  "/etc/claude-code/.claude",
  "/etc/codex/AGENTS.md",
  "/etc/codex/skills",
  "/etc/codex/config.toml",
  "/etc/codex/managed_config.toml",
];
const instructionNames = ["AGENTS.md", "AGENTS.override.md", "CLAUDE.md", "CLAUDE.local.md", "GEMINI.md", ".agents", ".claude", ".codex"];

const real = (path) => (existsSync(path) ? realpathSync(path) : path);
const inside = (parent, path) => path === parent || path.startsWith(parent + sep);
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const saveJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");

function fail(message) {
  throw Error(message);
}

function findBin(name) {
  if (name.includes(sep)) return realpathSync(name);
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    try {
      accessSync(join(dir, name), constants.X_OK);
      return realpathSync(join(dir, name));
    } catch {}
  }
  return fail("Cannot find " + name + " on PATH. Pass --bin.");
}

// The part of an installation a binary needs to run, never a whole home directory.
function installDir(bin) {
  const modules = bin.indexOf(sep + "node_modules" + sep);
  if (modules >= 0) return bin.slice(0, modules + "/node_modules".length);
  const parent = dirname(bin);
  const candidate = basename(parent) === "bin" ? dirname(parent) : bin;
  return inside(candidate, real(homedir())) ? bin : candidate;
}

// macOS sandbox profile. Later rules win.
function profile(workspace, out, bin) {
  const rule = (action, operation, paths) =>
    "(" + action + " " + operation + " " + paths.map((path) => "(subpath " + JSON.stringify(path) + ")").join(" ") + ")";
  return [
    "(version 1)",
    "(allow default)",
    rule("deny", "file-read-data", [
      real(homedir()),
      "/private/tmp",
      real(tmpdir()),
      "/Library/Application Support/ClaudeCode",
      "/private/etc/claude-code",
      "/private/etc/codex",
    ]),
    rule("allow", "file-read-data", [workspace, installDir(bin), installDir(realpathSync(process.execPath))]),
    rule("deny", "file-read-data", [out, root]),
    "(deny file-write*)",
    rule("allow", "file-write*", [workspace, "/dev", "/private/var/folders"]),
    rule("deny", "file-write*", [out, root]),
  ].join("\n");
}

function command(context, workspace, args) {
  return context.sandbox
    ? ["/usr/bin/sandbox-exec", ["-p", profile(workspace, context.out, context.bin), context.bin, ...args]]
    : [context.bin, args];
}

function environment(workspace, auth = {}) {
  const home = join(workspace, "home");
  return {
    PATH: process.env.PATH,
    LANG: process.env.LANG ?? "en_US.UTF-8",
    TERM: "dumb",
    HOME: home,
    USERPROFILE: home,
    CODEX_HOME: join(home, ".codex"),
    CLAUDE_CONFIG_DIR: join(home, ".claude"),
    TMPDIR: join(workspace, "tmp"),
    CLAUDE_CODE_TMPDIR: join(workspace, "tmp"),
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
    DISABLE_AUTOUPDATER: "1",
    ...auth,
  };
}

function createWorkspace(arm) {
  const workspace = realpathSync(mkdtempSync(join(tmpdir(), "ws-")));
  cpSync(join(arm, "project"), join(workspace, "project"), { recursive: true });
  cpSync(join(arm, "home"), join(workspace, "home"), { recursive: true });
  mkdirSync(join(workspace, "home", ".codex"), { recursive: true });
  mkdirSync(join(workspace, "home", ".claude"), { recursive: true });
  mkdirSync(join(workspace, "tmp"));
  return workspace;
}

// Everything that would let this builder see instructions it should not.
function preflight(context, variant, workspace) {
  const problems = [];
  for (let dir = dirname(join(workspace, "project")); ; dir = dirname(dir)) {
    for (const name of instructionNames)
      if (existsSync(join(dir, name))) problems.push("instructions above the workspace: " + join(dir, name));
    if (dir === dirname(dir)) break;
  }

  const home = join(workspace, "home");
  const stray = readdirSync(home, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => join(entry.parentPath, entry.name).slice(home.length + 1))
    // The installer's own slash commands belong to the treatment.
    .filter((path) => !(variant === "banger" && /^\.codex\/prompts\/banger[\w-]*\.md$/.test(path)));
  problems.push(...stray.map((path) => "unexpected file in the isolated home: " + path));

  if (variant === "baseline" && existsSync(join(workspace, "project", ".agents/skills/banger-ui")))
    problems.push("the baseline project contains the kit");

  const paths = [...userPaths.map((path) => join(real(homedir()), path)), ...systemPaths.map(real)];
  const probe = `const fs = require("fs");
    console.log(JSON.stringify(process.argv.slice(1).filter((path) => {
      try {
        if (fs.statSync(path).isDirectory()) fs.readdirSync(path);
        else fs.closeSync(fs.openSync(path));
        return true;
      } catch (error) { return !["ENOENT", "ENOTDIR", "EPERM", "EACCES"].includes(error.code); }
    })));`;
  const node = { ...context, bin: realpathSync(process.execPath) };
  const [file, args] = command(node, workspace, ["-e", probe, "--", ...paths]);
  const probed = spawnSync(file, args, { cwd: join(workspace, "project"), env: environment(workspace), encoding: "utf8" });
  if (probed.status !== 0) fail("Preflight probe failed: " + (probed.stderr || probed.error?.message));
  problems.push(...JSON.parse(probed.stdout).map((path) => "the builder can read " + path));

  // Codex can print the exact model-visible context without calling a model.
  if (context.cli === "codex") {
    const [bin, argv] = command(context, workspace, ["debug", "prompt-input", "preflight"]);
    const shown = spawnSync(bin, argv, {
      cwd: join(workspace, "project"),
      env: environment(workspace),
      encoding: "utf8",
      timeout: 60_000,
      maxBuffer: 64 * 1024 * 1024,
    });
    if (shown.status !== 0) fail("codex debug prompt-input failed: " + (shown.stderr || shown.error?.message));
    if (variant === "baseline" && /banger|AGENTS\.md instructions/i.test(shown.stdout))
      problems.push("the baseline model context mentions Banger or carries AGENTS.md instructions");
    if (shown.stdout.includes(join(home, ".agents")) || shown.stdout.includes(join(real(homedir()), ".")))
      problems.push("the model context lists user-level skills or files");
  }
  return problems;
}

function contamination(context, variant, workspace, logs) {
  // A CLI may name its own binary, which can live under a user directory.
  const text = logs.replaceAll(installDir(context.bin), "<cli>");
  const home = real(homedir());
  const markers = [
    ...[".claude", ".codex", ".agents", ".gemini", "AGENTS.md", "CLAUDE.md"].map((path) => join(home, path)),
    join(workspace, "home", ".agents"),
    context.out,
    root,
  ];
  const flags = markers.filter((marker) => text.includes(marker)).map((marker) => "logs mention " + marker);
  if (variant === "baseline") {
    const found = text.match(/banger-ui|skills\/banger|banger skill/i);
    if (found) flags.push("baseline logs mention " + found[0]);
    if (existsSync(join(workspace, "project", ".agents/skills/banger-ui"))) flags.push("baseline project gained the kit");
  }
  return flags;
}

function credentials(cli, authFile) {
  const env = {};
  if (cli === "codex") {
    const key = process.env.CODEX_API_KEY || process.env.OPENAI_API_KEY;
    if (authFile) {
      const source = realpathSync(authFile);
      if (source === real(join(homedir(), ".codex", "auth.json")))
        fail("Use a dedicated login for --auth-file, not your own ~/.codex/auth.json.");
      return { env, authFile: source };
    }
    if (!key) fail("Set CODEX_API_KEY, or pass --auth-file from a dedicated codex login.");
    env.CODEX_API_KEY = key;
  } else {
    if (authFile) fail("--auth-file is for codex. Claude takes an environment token.");
    for (const name of ["CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY"])
      if (process.env[name]) {
        env[name] = process.env[name];
        break;
      }
    if (!Object.keys(env).length) fail("Set CLAUDE_CODE_OAUTH_TOKEN (from claude setup-token) or ANTHROPIC_API_KEY.");
  }
  return { env };
}

function secretStrings(value) {
  if (typeof value === "string") return value.length >= 16 ? [value] : [];
  return value && typeof value === "object" ? Object.values(value).flatMap(secretStrings) : [];
}

const redact = (text, secrets) => secrets.reduce((result, secret) => result.replaceAll(secret, "[redacted]"), text);

function redactFiles(dir, secrets) {
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const bytes = readFileSync(path);
    if (secrets.some((secret) => bytes.includes(secret)))
      writeFileSync(path, redact(bytes.toString("latin1"), secrets), "latin1");
  }
}

function builderArgs(context, workspace) {
  const project = join(workspace, "project");
  if (context.cli === "codex")
    return [
      "exec",
      "--json",
      "--ephemeral",
      "--skip-git-repo-check",
      "--ignore-rules",
      // Without it codex drops the project config, which holds part of the kit. The home is throwaway.
      "--trust",
      // Account-level connectors and plugins would follow the signed-in user into the run.
      "--disable",
      "apps",
      "--disable",
      "remote_plugin",
      "--model",
      context.model,
      "--cd",
      project,
      // Sandboxes cannot nest on macOS, so ours replaces the one built into codex.
      ...(context.sandbox ? ["--dangerously-bypass-approvals-and-sandbox"] : ["--sandbox", "workspace-write"]),
      "-",
    ];
  return [
    "-p",
    "--output-format",
    "stream-json",
    "--verbose",
    "--model",
    context.model,
    "--permission-mode",
    "bypassPermissions",
    "--setting-sources",
    "project,local",
    "--strict-mcp-config",
    "--no-session-persistence",
  ];
}

function usage(cli, stdout) {
  const events = stdout.split("\n").flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
  if (cli === "claude") {
    const done = events.findLast((event) => event.type === "result");
    return done?.usage ? { ...done.usage, costUsd: done.total_cost_usd ?? null, turns: done.num_turns ?? null } : null;
  }
  const turns = events.filter((event) => event.type === "turn.completed" && event.usage);
  if (!turns.length) return null;
  const total = {};
  for (const turn of turns)
    for (const [key, value] of Object.entries(turn.usage))
      if (typeof value === "number") total[key] = (total[key] ?? 0) + value;
  return total;
}

function execute(context, workspace, prompt, auth) {
  const [file, args] = command(context, workspace, builderArgs(context, workspace));
  return new Promise((done, reject) => {
    const child = spawn(file, args, {
      cwd: join(workspace, "project"),
      env: environment(workspace, auth),
      detached: true,
    });
    const chunks = { stdout: [], stderr: [] };
    let timedOut = false;
    const stop = () => {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {}
    };
    const interrupt = () => {
      stop();
      rmSync(workspace, { recursive: true, force: true });
      process.exit(130);
    };
    process.once("SIGINT", interrupt);
    process.once("SIGTERM", interrupt);
    const timer = setTimeout(() => {
      timedOut = true;
      stop();
    }, context.minutes * 60_000);
    child.stdout.on("data", (chunk) => chunks.stdout.push(chunk));
    child.stderr.on("data", (chunk) => chunks.stderr.push(chunk));
    child.stdin.on("error", () => {});
    child.stdin.end(prompt);
    child.on("error", reject);
    child.on("exit", stop);
    child.on("close", (exit) => {
      clearTimeout(timer);
      process.off("SIGINT", interrupt);
      process.off("SIGTERM", interrupt);
      done({
        exit,
        timedOut,
        stdout: Buffer.concat(chunks.stdout).toString(),
        stderr: Buffer.concat(chunks.stderr).toString(),
      });
    });
  });
}

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };

async function capture(arm) {
  const project = realpathSync(join(arm, "project"));
  const server = createServer((request, response) => {
    try {
      const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      const file = realpathSync(join(project, path.endsWith("/") ? path + "index.html" : path));
      if (!inside(project, file) || !statSync(file).isFile()) throw Error("outside");
      response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
      response.end(readFileSync(file));
    } catch {
      // Browsers ask for a favicon unprompted, which is not the builder's error.
      response.writeHead(request.url === "/favicon.ico" ? 204 : 404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  try {
    const url = "http://127.0.0.1:" + server.address().port + "/";
    const child = spawn(
      process.execPath,
      [join(import.meta.dirname, "run.mjs"), "capture", "--out", join(arm, "evidence"), "--url", url],
      { stdio: "inherit" },
    );
    const exit = await new Promise((done) => child.on("close", done));
    if (exit !== 0) console.error("Capture failed for " + arm + ". Capture it by hand with evals/run.mjs.");
  } finally {
    server.close();
  }
}

async function build(context, arm, variant, label) {
  const workspace = createWorkspace(arm);
  try {
    const problems = preflight(context, variant, workspace);
    if (problems.length) fail("Preflight refused " + label + ":\n- " + problems.join("\n- "));
    const auth = credentials(context.cli, context.authFile);
    const target = join(workspace, "home", ".codex", "auth.json");
    if (auth.authFile) writeFileSync(target, readFileSync(auth.authFile), { mode: 0o600 });
    const secrets = [...Object.values(auth.env), ...(auth.authFile ? secretStrings(read(target)) : [])];
    const prompt = readFileSync(join(arm, "evidence", "prompt.md"), "utf8") + "\n" + context.delivery + "\n";
    const startedAt = new Date();
    const result = await execute(context, workspace, prompt, auth.env);
    const seconds = Math.round((Date.now() - startedAt) / 1000);

    if (auth.authFile && existsSync(target)) {
      // Keep a refreshed token so the next session can still sign in.
      const refreshed = readFileSync(target, "utf8");
      secrets.push(...secretStrings(JSON.parse(refreshed)));
      writeFileSync(auth.authFile, refreshed, { mode: 0o600 });
    }
    const logs = join(arm, "logs");
    mkdirSync(logs, { recursive: true });
    writeFileSync(join(logs, "stdout.jsonl"), redact(result.stdout, secrets));
    writeFileSync(join(logs, "stderr.log"), redact(result.stderr, secrets));
    const tokens = usage(context.cli, result.stdout);
    const used = (tokens?.input_tokens ?? 0) + (tokens?.output_tokens ?? 0);
    if (result.exit !== 0 && !result.timedOut && !used)
      fail(label + " exited " + result.exit + " before using any tokens. Check " + logs + ", then rerun.");

    const flags = contamination(context, variant, workspace, result.stdout + result.stderr);
    redactFiles(join(workspace, "project"), secrets);
    rmSync(join(arm, "project"), { recursive: true, force: true });
    cpSync(join(workspace, "project"), join(arm, "project"), { recursive: true, verbatimSymlinks: true });
    saveJson(join(arm, "launch.json"), {
      cli: context.cli,
      version: context.version,
      model: context.model,
      sandboxed: context.sandbox,
      startedAt: startedAt.toISOString(),
      seconds,
      exit: result.exit,
      timedOut: result.timedOut,
      usage: tokens,
      flags,
    });
    console.log(label + ": " + seconds + "s, exit " + result.exit + (result.timedOut ? ", timed out" : ""));
    for (const flag of flags) console.error("FLAGGED " + label + ": " + flag);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

export async function launch(values, prepare) {
  const out = resolve(values.out);
  const planPath = join(out, "plan.json");
  const saved = existsSync(planPath) ? read(planPath) : null;
  if (saved && !saved.launcher) fail("This study was prepared by hand. Launch needs a new --out directory.");
  const cli = values.cli ?? saved?.launcher.cli;
  const model = values.model ?? saved?.model;
  const minutes = Number(values.minutes ?? saved?.launcher.minutes ?? 20);
  if (!["codex", "claude"].includes(cli) || !model) fail("Provide --cli codex|claude and --model.");
  if (!(minutes > 0)) fail("--minutes must be a positive number.");

  const sandbox = !values["no-sandbox"] && process.platform === "darwin";
  const bin = findBin(values.bin ?? cli);
  const version = execFileSync(bin, ["--version"], { encoding: "utf8" }).trim();
  if (saved) {
    const same =
      cli === saved.launcher.cli &&
      model === saved.model &&
      minutes === saved.launcher.minutes &&
      version === saved.agent &&
      Number(values.repeat ?? saved.repeat ?? 1) === (saved.repeat ?? 1) &&
      (!values.brief || saved.briefs.includes(values.brief));
    if (!same) fail("Settings differ from the frozen plan. Use a new --out directory.");
  } else {
    if (out.includes("banger-ui")) fail("Keep banger-ui out of the --out path, or every log would be flagged.");
    prepare(out, {
      model,
      agent: version,
      budget: values.budget ?? "one pass, " + minutes + " minutes",
      starter: values.starter,
      brief: values.brief,
      repeat: values.repeat,
      launcher: { cli, minutes, delivery: delivery(minutes) },
    });
  }

  if (!values["no-capture"]) {
    // Found now rather than after the paid sessions.
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }).catch(() => {
      fail("Chromium will not start. Run pnpm exec playwright install chromium, or set CHROME_PATH.");
    });
    await browser.close();
  }

  const plan = read(planPath);
  const context = {
    cli,
    model,
    minutes,
    bin,
    version,
    sandbox,
    out: realpathSync(out),
    delivery: plan.launcher.delivery,
    authFile: values["auth-file"],
  };
  const pending = readdirSync(out)
    .filter((unit) => /^G\d(-r\d+)?$/.test(unit))
    .sort()
    .flatMap((unit) =>
      read(join(out, unit, "order.json")).map((variant) => ({ unit, variant, arm: join(out, unit, variant) })),
    )
    .filter(({ arm }) => !existsSync(join(arm, "launch.json")));

  // Refuse before the first paid session, not halfway through.
  for (const variant of ["baseline", "banger"]) {
    const sample = pending.find((row) => row.variant === variant);
    if (!sample) continue;
    const workspace = createWorkspace(sample.arm);
    try {
      const problems = preflight(context, variant, workspace);
      if (problems.length) fail("Preflight refused the " + variant + " arm:\n- " + problems.join("\n- "));
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }
  console.log("Preflight passed. " + pending.length + " builder sessions to run.");
  if (values["preflight-only"]) return;
  credentials(cli, context.authFile);

  for (const { unit, variant, arm } of pending) await build(context, arm, variant, unit + " " + variant);

  if (values["no-capture"]) return;
  for (const unit of readdirSync(out).filter((name) => /^G\d(-r\d+)?$/.test(name)).sort())
    for (const variant of read(join(out, unit, "order.json"))) {
      const arm = join(out, unit, variant);
      if (existsSync(join(arm, "evidence", "automated-checks.json"))) continue;
      if (existsSync(join(arm, "project", "index.html"))) await capture(arm);
      else console.error(unit + " " + variant + " has no index.html. Record it as a failed build.");
    }
}
