import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { unzipSync } from "fflate";
const path = resolve("out/kits/banger.mjs");
for (const mode of [
  "standard",
  "strict",
  "claude",
  "codex",
  "gemini",
  "grok",
]) {
  const pack = unzipSync(readFileSync("out/kits/" + mode + ".zip"));
  assert.equal(!!pack[".ui-hooks/ui-hooks.mjs"], mode === "strict");
  assert.equal(
    Object.keys(pack).filter((k) => k.startsWith("ui-system-docs/")).length,
    17,
  );
  assert.ok(pack["AGENTS.md"]);
}
for (const global of [true, false]) {
  const cwd = mkdtempSync(join(tmpdir(), "banger-test-"));
  try {
    const run = (...args) =>
      execFileSync(
        process.execPath,
        [path, ...(global ? ["--global"] : []), ...args],
        {
          cwd,
          env: {
            ...process.env,
            HOME: global ? cwd : tmpdir(),
            USERPROFILE: global ? cwd : tmpdir(),
          },
          encoding: "utf8",
          stdio: "pipe",
        },
      );
    run();
    assert.equal(readdirSync(cwd).length, 0);
    if (!global) writeFileSync(join(cwd, "AGENTS.md"), "Preserve me.");
    run("--apply");
    assert.match(run("--apply"), /Verified 0 changes/);
    const file = join(cwd, ".agents/skills/ui-director/SKILL.md");
    assert.ok(existsSync(file));
    for (const tool of [".agents", ".claude"]) {
      const director = join(cwd, tool, "skills/ui-director/SKILL.md");
      assert.match(
        readFileSync(director, "utf8"),
        /Continue without a taste profile/,
      );
    }
    const instructions = global ? ".codex/AGENTS.md" : "AGENTS.md";
    assert.match(
      readFileSync(join(cwd, instructions), "utf8"),
      /For UI work, use Banger/,
    );
    if (!global)
      assert.ok(
        readFileSync(join(cwd, "AGENTS.md"), "utf8").startsWith("Preserve me."),
      );
    writeFileSync(file, "Customized");
    assert.throws(() => run("--apply"));
    assert.equal(readFileSync(file, "utf8"), "Customized");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
console.log("Kit and installer checks passed");
const cli = resolve(".cli/banger.mjs");
const project = mkdtempSync(join(tmpdir(), "banger-cli-"));
try {
  const run = (...args) =>
    execFileSync(process.execPath, [cli, ...args], {
      cwd: project,
      encoding: "utf8",
    });
  const fromHome = (...args) =>
    execFileSync(process.execPath, [cli, ...args], {
      cwd: project,
      encoding: "utf8",
      stdio: "pipe",
      env: { ...process.env, HOME: project, USERPROFILE: project },
    });
  assert.throws(
    () => fromHome(),
    (error) => {
      assert.match(error.stderr, /add --global/);
      assert.doesNotMatch(error.stderr, /at install/);
      return true;
    },
  );
  assert.match(fromHome("--global", "--preview"), /Preview only/);
  assert.match(run("--preview"), /Preview only/);
  assert.equal(readdirSync(project).length, 0);
  assert.match(run(), /Banger installed/);
  assert.ok(existsSync(join(project, "AGENTS.md")));
  assert.match(run(), /Verified 0 changes/);
} finally {
  rmSync(project, { recursive: true, force: true });
}
