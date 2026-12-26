import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

const cli = resolve(".cli/banger.mjs");
const run = promisify(execFile);
const widths = [320, 375, 768, 1280, 1440, 1920];

async function check(args, cwd = process.cwd(), command = "check") {
  try {
    const { stdout } = await run(process.execPath, [cli, command, ...args], {
      cwd,
      timeout: 90000,
    });
    return { code: 0, output: stdout };
  } catch (error) {
    return { code: error.code, output: error.stderr + error.stdout };
  }
}

function fixture(req, res) {
  if (req.url.startsWith("/missing")) {
    res.writeHead(404).end();
    return;
  }
  if (req.url === "/moved") {
    res.writeHead(302, { Location: "/" }).end();
    return;
  }
  if (req.url === "/late") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(
      '<!doctype html><html lang="en"><title>Late</title><style>@media (prefers-color-scheme: dark) { body { background: #000; color: #222 } }</style><main><h1>Late</h1><p>Text</p></main><script>onload = () => setTimeout(() => fetch("/missing?key=secret"), 700)</script></html>',
    );
    return;
  }
  const content =
    req.url === "/bad"
      ? '<style>div { width: 360px }</style><div><img src="/missing"></div><script>console.error("broken"); throw Error("oops")</script>'
      : "";
  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(
    '<!doctype html><html lang="en"><title>Fixture</title><main><h1>Test</h1>' +
      content +
      "</main></html>",
  );
}

test("check validates its arguments and reports missing project tools", async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "banger-check-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const args of [
    [],
    ["file:///tmp/page"],
    ["https://user:pass@example.org"],
    ["http://localhost", "--global"],
  ]) {
    const { code, output } = await check(args, cwd);
    assert.equal(code, 2, output);
    assert.doesNotMatch(output, /user:pass/);
  }
  const help = await check(["http://localhost", "--help"], cwd, "score");
  assert.equal(help.code, 0, help.output);
  assert.match(help.output, /Usage: banger score/);
  const missing = await check(["http://localhost"], cwd);
  assert.equal(missing.code, 2);
  assert.match(missing.output, /playwright install chromium/);
  assert.equal(existsSync(join(cwd, "evidence")), false);
});

test("the packaged command captures fresh evidence and fails on browser findings", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "banger-check-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const server = createServer(fixture);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  const out = join(dir, "evidence", "home");
  const clean = await check([url, "--out", out], process.cwd(), "score");
  assert.equal(clean.code, 0, clean.output);
  const read = (folder, name) =>
    JSON.parse(readFileSync(join(folder, name), "utf8"));
  const report = read(out, "checks.json");
  assert.deepEqual(
    report.checks.map((c) => c.width),
    widths,
  );
  assert.deepEqual(
    read(out, "axe.json").map((c) => c.width),
    widths,
  );
  for (const check of report.checks) {
    const image = readFileSync(join(out, check.screenshot));
    assert.equal(image.readUInt32BE(16), check.width);
  }
  const score = () => check([out], dir, "score");
  const review = read(out, "review.json");
  assert.equal(review.categories.length, 15);
  review.tasks = [{ task: "Read the page", completed: true, notes: "ok" }];
  assert.equal((await score()).code, 2);
  const saveReview = () =>
    writeFileSync(join(out, "review.json"), JSON.stringify(review));
  for (const row of review.categories) {
    row.score = 9;
    row.reason = "Test fixture";
    row.evidence = "page__375.png";
  }
  review.categories[0].evidence = "../other.png";
  saveReview();
  assert.equal((await score()).code, 2);
  review.categories[0].evidence = "page__320.png";
  review.categories[0].score = 8;
  saveReview();
  const capture = review.capture;
  review.capture = "0".repeat(64);
  saveReview();
  assert.match((await score()).output, /not written for this capture/);
  review.capture = capture;
  saveReview();
  const axeFile = readFileSync(join(out, "axe.json"), "utf8");
  writeFileSync(join(out, "axe.json"), axeFile + " ");
  assert.match((await score()).output, /edited axe evidence/);
  writeFileSync(join(out, "axe.json"), axeFile);
  const screenshot = join(out, "page__375.png");
  const original = readFileSync(screenshot);
  const headerOnly = original.subarray(0, 33);
  for (const invalid of [
    "text",
    headerOnly,
    readFileSync(join(out, "page__320.png")),
  ]) {
    writeFileSync(screenshot, invalid);
    const rejected = await score();
    assert.equal(rejected.code, 2);
    assert.match(rejected.output, /Invalid browser evidence at 375px/);
  }
  writeFileSync(screenshot, original);
  const scored = await score();
  assert.equal(scored.code, 0, scored.output);
  assert.equal(read(out, "score.json").total, 89.1);
  assert.equal(
    (await score()).code,
    2,
    "a score cannot silently overwrite the previous review",
  );
  const nested = await check([dir], dir, "report");
  assert.match(nested.output, /evidence.home 89.1\/100/);
  const history = await check([], dir, "report");
  assert.match(history.output, /home 89.1\/100 threshold met/);
  const scoreFile = join(out, "score.json");
  const saved = read(out, "score.json");
  writeFileSync(scoreFile, JSON.stringify({ ...saved, total: 0 }));
  assert.equal((await check([], dir, "report")).code, 2);
  writeFileSync(scoreFile, JSON.stringify(saved));
  const card = await check([out, "--title", '<script>&"x'], dir, "card");
  assert.equal(card.code, 0, card.output);
  const svg = readFileSync(join(out, "card.svg"), "utf8");
  assert.match(svg, /89\.1\/100/);
  assert.match(svg, /reviewer&#39;s judgement, not a measurement or proof/);
  assert.match(svg, /&#60;script&#62;&#38;&#34;x/);
  assert.doesNotMatch(svg, /<script|href=/);
  assert.equal((await check([out], dir, "card")).code, 2, "no overwrite");
  writeFileSync(scoreFile, JSON.stringify({ ...saved, total: 100 }));
  const forged = await check([out, "--out", join(dir, "forged.svg")], dir, "card");
  assert.match(forged.output, /Stale or inconsistent/);
  writeFileSync(scoreFile, JSON.stringify(saved));

  const rerun = join(dir, "evidence", "again");
  assert.equal((await check([url, "--out", rerun], process.cwd(), "score")).code, 0);
  const second = read(rerun, "review.json");
  writeFileSync(
    join(rerun, "review.json"),
    JSON.stringify({
      ...second,
      tasks: review.tasks,
      categories: review.categories.map((row) => ({ ...row, score: 10 })),
    }),
  );
  assert.equal((await check([rerun], dir, "score")).code, 0);
  const trend = await check([], dir, "report");
  assert.match(trend.output, /again 100\/100 threshold met \+10\.9/);
  assert.match(trend.output, /Trend: 89\.1 to 100 \(\+10\.9\) over 2 runs/);
  review.categories[0].score = 7;
  saveReview();
  assert.equal((await check([], dir, "report")).code, 2);
  review.categories[0].score = 8;
  saveReview();
  const existing = await check([url + "/bad", "--out", out]);
  assert.equal(existing.code, 2, existing.output);
  assert.deepEqual(read(out, "checks.json"), report);

  const bad = await check(
    [url + "/bad", "--out", join(dir, "bad")],
    process.cwd(),
    "score",
  );
  assert.equal(bad.code, 1, bad.output);
  const failure = read(join(dir, "bad"), "checks.json");
  assert.deepEqual(
    failure.checks.filter((c) => c.horizontalOverflow).map((c) => c.width),
    [320],
  );
  assert.ok(
    failure.checks.every(
      (c) => c.errors.includes("broken") && c.errors.includes("oops"),
    ),
  );
  assert.ok(failure.checks.every((c) => c.blocking.includes("image-alt")));
  review.capture = read(join(dir, "bad"), "review.json").capture;
  writeFileSync(join(dir, "bad", "review.json"), JSON.stringify(review));
  assert.equal((await check([join(dir, "bad")], dir, "score")).code, 1);
  assert.equal(read(join(dir, "bad"), "score.json").blocked, true);
  const missing = await check([url + "/missing", "--out", join(dir, "http")]);
  assert.equal(missing.code, 2, missing.output);
  assert.match(missing.output, /HTTP 404/);
  assert.equal(existsSync(join(dir, "http")), false);

  review.capture = undefined;
  review.tasks[0].completed = false;
  const failed = join(dir, "task");
  assert.equal(
    (await check([url + "/?token=secret", "--out", failed], process.cwd()))
      .code,
    0,
  );
  const blank = await check([failed], dir, "score");
  assert.equal(blank.code, 2, blank.output);
  review.capture = read(failed, "review.json").capture;
  writeFileSync(join(failed, "review.json"), JSON.stringify(review));
  assert.equal((await check([failed], dir, "score")).code, 1);
  assert.equal(read(failed, "score.json").failedTasks, 1);
  assert.equal(read(failed, "checks.json").url, url + "/");
});

test("check waits for late failures, reports redirects and covers dark mode", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "banger-check-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const server = createServer(fixture);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  const moved = await check([url + "/moved", "--out", join(dir, "moved")]);
  assert.equal(moved.code, 0, moved.output);
  assert.match(moved.output, /Redirected to /);
  const out = join(dir, "late");
  const late = await check([
    url + "/late",
    "--out",
    out,
    "--color-scheme",
    "dark",
  ]);
  assert.equal(late.code, 1, late.output);
  assert.match(late.output, /color-contrast/);
  const [first] = JSON.parse(readFileSync(join(out, "checks.json"))).checks;
  assert.match(first.errors[0], /404.*\/missing\)$/);
});
