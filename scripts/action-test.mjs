import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readInputs, run, summary } from "../.github/actions/check/run.mjs";

const inputs = { BANGER_VERSION: "9.9.9", BANGER_URL: "http://localhost:3000/a?b=$(id)" };
const report = {
  url: "http://localhost/<img>|",
  checks: [{ width: 320, horizontalOverflow: true, errors: ["secret"], blocking: ["image-alt"] }],
};

test("inputs are validated before anything runs", () => {
  for (const env of [
    { BANGER_VERSION: "latest" },
    { BANGER_VERSION: "1.2.3; rm -rf ." },
    { BANGER_URL: "--help" },
    { BANGER_URL: "file:///etc/passwd" },
    { BANGER_URL: "https://user:pass@example.org" },
    { BANGER_COLOR_SCHEME: "--out" },
  ])
    assert.throws(() => readInputs({ ...inputs, ...env }));
  assert.equal(readInputs(inputs).url, "http://localhost:3000/a?b=$(id)");
});

test("the summary escapes page values and leaves out error text", () => {
  const text = summary(report, { version: "9.9.9", code: 1 });
  assert.ok(!text.includes("<img>"));
  assert.ok(!text.includes("secret"));
  assert.match(text, /\| 320 \| yes \| 1 \| image-alt \|/);
});

test("run passes values as arguments and keeps the check exit code", () => {
  const temp = mkdtempSync(join(tmpdir(), "banger-action-"));
  const env = {
    ...inputs,
    RUNNER_TEMP: temp,
    GITHUB_STEP_SUMMARY: join(temp, "summary.md"),
    GITHUB_OUTPUT: join(temp, "output"),
  };
  const fake = (checkStatus, writes) => (command, args) => {
    if (!args.includes("check")) return { status: 0 };
    assert.equal(args[args.indexOf("check") + 1], inputs.BANGER_URL);
    const out = args[args.indexOf("--out") + 1];
    if (writes) {
      mkdirSync(out);
      writeFileSync(join(out, "checks.json"), JSON.stringify(report));
    }
    return { status: checkStatus };
  };
  try {
    assert.equal(run(env, fake(1, true)), 1);
    assert.match(readFileSync(env.GITHUB_OUTPUT, "utf8"), /^evidence=.+evidence\n$/);
    assert.equal(run(env, fake(1, false)), 2, "an unknown command is a failed run, not findings");
    assert.match(readFileSync(env.GITHUB_STEP_SUMMARY, "utf8"), /did not run/);
    assert.equal(run(env, () => ({ status: 1 })), 2, "a failed install is not page findings");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
