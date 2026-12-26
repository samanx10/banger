// Drives launch with a stub in place of codex. No model is called and no account is used.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

const key = "stub-secret-key-0123456789";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const put = (path, value) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, value);
};

// `act` runs inside the builder, with `kit` telling which arm it is.
function setup(t, act = "") {
  const temp = mkdtempSync(join(tmpdir(), "banger-launch-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const home = join(temp, "user");
  const stub = join(temp, "stub");
  mkdirSync(home);
  mkdirSync(join(temp, "tmp"));
  writeFileSync(
    stub,
    `#!/usr/bin/env node
const fs = require("fs");
const [command] = process.argv.slice(2);
if (command === "--version") { console.log("stub 1.0"); process.exit(); }
if (command === "debug") { console.log("[]"); process.exit(); }
const kit = fs.existsSync(".agents/skills/banger-ui/SKILL.md");
const prompt = fs.readFileSync(0, "utf8");
fs.writeFileSync("index.html", "<!doctype html><title>stub</title>");
console.log(JSON.stringify({ home: process.env.HOME, leaked: process.env.OPERATOR_SECRET ?? null, key: process.env.CODEX_API_KEY, prompt }));
console.log(JSON.stringify({ type: "turn.completed", usage: { input_tokens: 10, output_tokens: 5 } }));
${act}
`,
  );
  chmodSync(stub, 0o755);
  const out = join(temp, "study");
  const run = (args) =>
    spawnSync(process.execPath, [join(import.meta.dirname, "pair.mjs"), ...args], {
      encoding: "utf8",
      env: { PATH: process.env.PATH, HOME: home, TMPDIR: join(temp, "tmp"), CODEX_API_KEY: key, OPERATOR_SECRET: "x" },
    });
  const launch = (...args) =>
    run(["launch", "--out", out, "--cli", "codex", "--bin", stub, "--model", "stub-model", "--brief", "G3", "--no-capture", ...args]);
  return { temp, home, out, run, launch };
}

const ok = (result) => assert.equal(result.status, 0, result.stderr);
const refused = (result, pattern) => {
  assert.notEqual(result.status, 0, result.stdout);
  assert.match(result.stderr, pattern);
};
const ran = (out) => existsSync(join(out, "G3", "baseline", "launch.json"));

test("preflight refuses planted global instructions and user-level skills", (t) => {
  for (const planted of ["user/.codex/AGENTS.md", "user/.claude/CLAUDE.md", "user/.agents/skills/banger-ui/SKILL.md", "tmp/AGENTS.md"]) {
    const { temp, out, launch } = setup(t);
    put(join(temp, planted), "Use the Banger skill.");
    refused(launch("--no-sandbox"), /Preflight refused[\s\S]+(can read|above the workspace)/);
    assert.ok(!ran(out), planted);
  }
});

test("launch repeats pairs, isolates the builder, keeps usage and redacts credentials", (t) => {
  const { temp, home, out, run, launch } = setup(t);
  ok(launch("--no-sandbox", "--repeat", "2"));
  const results = join(temp, "results.json");
  const review = join(temp, "review.json");
  for (const unit of ["G3", "G3-r2"]) {
    for (const variant of ["baseline", "banger"]) {
      const arm = join(out, unit, variant);
      const meta = read(join(arm, "launch.json"));
      assert.deepEqual([meta.exit, meta.usage.output_tokens, meta.flags], [0, 5, []]);
      const log = readFileSync(join(arm, "logs", "stdout.jsonl"), "utf8");
      assert.ok(!log.includes(key) && log.includes("[redacted]"));
      const seen = JSON.parse(log.split("\n")[0]);
      assert.equal(seen.leaked, null);
      assert.notEqual(seen.home, home);
      assert.match(seen.prompt, /privacy-friendly[\s\S]+index\.html/);
      assert.ok(existsSync(join(arm, "project", "index.html")));

      const evidence = join(arm, "evidence");
      for (const width of [320, 375, 768, 1280, 1440, 1920]) put(join(evidence, "screenshots", width + ".png"), "fixture");
      put(join(evidence, "axe.json"), JSON.stringify({ violations: [] }));
      put(
        join(evidence, "automated-checks.json"),
        JSON.stringify({
          briefId: "G3",
          browser: "fixture",
          viewportChecks: [320, 375, 768, 1280, 1440, 1920].map((width) => ({ width, horizontalOverflow: false })),
          browserErrors: [],
          accessibility: { violationCount: 0 },
        }),
      );
    }
    ok(run(["mask", "--out", out, "--brief", unit]));
    const rating = read(join(out, unit, "review", "review.json"));
    Object.assign(rating, { independent: true, reviewer: "fixture", preference: "tie", rationale: "fixture" });
    const { order } = read(join(out, unit, "mapping.json"));
    for (const [i, label] of ["A", "B"].entries()) {
      const score = order[i] === "baseline" ? 5 : unit === "G3" ? 6 : 8;
      Object.assign(rating[label], { taskCompleted: true, rationale: "fixture" });
      for (const row of rating[label].scores) Object.assign(row, { score, evidence: "fixture" });
    }
    put(review, JSON.stringify(rating));
    ok(run(["record", "--out", out, "--brief", unit, "--review", review, "--results", results]));
  }
  assert.equal(new Set(read(results).runs.map((row) => row.id)).size, 4);
  const summary = run(["summary", "--out", out, "--results", results]);
  ok(summary);
  assert.match(summary.stdout, /\| G3 \| 2 \/ 2 \| \+20\.00 \| 14\.14 \| \+10\.00 to \+30\.00 \|/);
  assert.match(summary.stdout, /Sample: 2 of 2 planned pairs across 1 of 1 briefs/);
  // Finished builds are never run again.
  assert.match(launch("--no-sandbox", "--repeat", "2").stdout, /0 builder sessions/);
});

test("a baseline whose logs touch the kit is flagged and cannot be reviewed", (t) => {
  const { out, run, launch } = setup(t, 'if (!kit) console.log("cat ~/.agents/skills/banger-ui/SKILL.md");');
  ok(launch("--no-sandbox"));
  assert.match(read(join(out, "G3", "baseline", "launch.json")).flags.join(), /baseline logs mention/);
  assert.deepEqual(read(join(out, "G3", "banger", "launch.json")).flags, []);
  refused(run(["mask", "--out", out, "--brief", "G3"]), /contaminated/);
});

test("a builder that overruns is stopped", (t) => {
  const { out, launch } = setup(t, "setInterval(() => {}, 1000);");
  ok(launch("--no-sandbox", "--minutes", "0.02"));
  assert.equal(read(join(out, "G3", "baseline", "launch.json")).timedOut, true);
});

test("a dedicated codex login is lent to the builder, refreshed and kept out of logs", (t) => {
  const { temp, home, out, launch } = setup(
    t,
    `const file = process.env.CODEX_HOME + "/auth.json";
    console.log(fs.readFileSync(file, "utf8"));
    fs.writeFileSync(file, JSON.stringify({ token: "refreshed-token-0123456789" }));`,
  );
  put(join(home, ".codex", "auth.json"), "{}");
  const own = join(home, ".codex", "auth.json");
  const login = join(temp, "login", "auth.json");
  put(login, JSON.stringify({ token: "original-token-0123456789" }));
  refused(launch("--no-sandbox", "--auth-file", own), /Preflight refused|dedicated login/);
  rmSync(join(home, ".codex"), { recursive: true });
  ok(launch("--no-sandbox", "--auth-file", login));
  assert.equal(read(login).token, "refreshed-token-0123456789");
  for (const variant of ["baseline", "banger"])
    assert.doesNotMatch(readFileSync(join(out, "G3", variant, "logs", "stdout.jsonl"), "utf8"), /-token-0123456789/);
});

const sandboxed = spawnSync("/usr/bin/sandbox-exec", ["-p", "(version 1)(allow default)", "/usr/bin/true"]).status === 0;

test("the macOS sandbox hides user instructions and the study from the builder", { skip: !sandboxed }, (t) => {
  const { temp, out, launch } = setup(
    t,
    `for (const path of ["SECRET", "STUDY"]) {
      try { fs.readFileSync(path); console.log("could read"); } catch (error) { console.log("denied " + error.code); }
    }`,
  );
  const secret = join(temp, "user", ".codex", "AGENTS.md");
  put(secret, "Use the Banger skill.");
  const stub = join(temp, "stub");
  writeFileSync(stub, readFileSync(stub, "utf8").replace('"SECRET"', JSON.stringify(secret)).replace('"STUDY"', JSON.stringify(join(out, "plan.json"))));
  ok(launch());
  const log = readFileSync(join(out, "G3", "baseline", "logs", "stdout.jsonl"), "utf8");
  assert.equal(log.match(/denied EPERM/g)?.length, 2);
  assert.doesNotMatch(log, /could read/);
});
