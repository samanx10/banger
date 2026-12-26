import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const save = (path, value) => writeFileSync(path, JSON.stringify(value));

test("paired evaluation isolates the kit, masks artifacts and locks validated scores", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "banger-eval-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const out = join(temp, "run");
  const pair = join(out, "G3");
  const packet = join(pair, "review");
  const results = join(temp, "results.json");
  const reviewPath = join(temp, "review.json");
  const run = (command, args = [], failure) => {
    const result = spawnSync(
      process.execPath,
      [join(import.meta.dirname, "pair.mjs"), command, "--out", out, "--brief", "G3", ...args],
      { encoding: "utf8" },
    );
    if (failure) {
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, failure);
    } else assert.equal(result.status, 0, result.stderr);
  };
  const record = (failure) => run("record", ["--review", reviewPath, "--results", results], failure);
  run("prepare", ["--model", "fixture", "--agent", "test", "--budget", "one pass"]);
  const skill = ".agents/skills/banger-ui/SKILL.md";
  assert.ok(existsSync(join(pair, "banger", "project", skill)));
  assert.ok(!existsSync(join(pair, "baseline", "project", skill)));
  assert.ok(!existsSync(join(pair, "baseline", "home", ".codex")));
  run("prepare", ["--model", "fixture", "--agent", "test", "--budget", "one pass"], /EEXIST/);
  const widths = [320, 375, 768, 1280, 1440, 1920];
  for (const variant of ["baseline", "banger"]) {
    const dir = join(pair, variant, "evidence");
    mkdirSync(join(dir, "screenshots"));
    for (const width of widths) writeFileSync(join(dir, "screenshots", width + ".png"), "fixture");
    save(join(dir, "axe.json"), { violations: [] });
    save(join(dir, "automated-checks.json"), {
      briefId: "G3",
      browser: "fixture",
      url: "http://localhost/" + variant,
      viewportChecks: widths.map((width) => ({ width, horizontalOverflow: false })),
      browserErrors: [{ message: variant }],
      accessibility: { violationCount: 0 },
    });
  }
  run("mask");
  const review = read(join(packet, "review.json"));
  assert.doesNotMatch(JSON.stringify(read(join(packet, "A", "checks.json"))), /baseline|banger|localhost/);
  assert.equal(review.A.scores.length, 15);
  Object.assign(review, {
    independent: true,
    reviewer: "fixture reviewer",
    preference: "B",
    rationale: "fixture rationale",
  });
  for (const label of ["A", "B"]) {
    const arm = review[label];
    Object.assign(arm, { taskCompleted: true, rationale: "fixture" });
    for (const row of arm.scores) Object.assign(row, { score: label === "A" ? 7 : 8, evidence: "fixture" });
  }
  review.A.scores[0].score = 11;
  save(reviewPath, review);
  record(/0 to 10/);
  assert.ok(!existsSync(results));
  review.A.scores[0].score = 6;
  save(reviewPath, review);
  const screenshot = join(packet, "A", "320.png");
  writeFileSync(screenshot, "changed");
  record(/packet changed/);
  writeFileSync(screenshot, "fixture");
  record();
  const { runs } = read(results);
  assert.deepEqual(
    runs.map((row) => row.firstRoundScore),
    [69.1, 80],
  );
  assert.deepEqual(
    runs.map((row) => row.variant),
    read(join(pair, "mapping.json")).order,
  );
  assert.equal(runs[1].preference, "Preferred");
  record(/already recorded/);
  assert.equal(read(results).runs.length, 2);
});
