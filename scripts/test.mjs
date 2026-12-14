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
const kit = ".agents/skills/banger-ui/";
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
  assert.equal(!!pack[kit + ".ui-hooks/ui-hooks.mjs"], mode === "strict");
  assert.equal(
    Object.keys(pack).filter((k) => k.startsWith(kit + "ui-system-docs/"))
      .length,
    17,
  );
  assert.equal(
    Object.keys(pack).filter((k) => k.endsWith("SKILL.md")).length,
    1,
  );
  assert.ok(pack[kit + "SKILL.md"]);
  assert.ok(pack[kit + "skills/ui-director.md"]);
  assert.equal(
    Object.keys(pack).filter((k) => k.startsWith(kit + "skills/")).length,
    10,
  );
  for (const [name, data] of Object.entries(pack)) {
    if (name.startsWith(kit)) continue;
    const content = Buffer.from(data).toString();
    if (name.endsWith(".json")) {
      assert.equal(mode, "strict");
      JSON.parse(content);
      assert.ok(content.includes(kit + ".ui-hooks/ui-hooks.mjs"));
    } else {
      assert.ok(["AGENTS.md", "CLAUDE.md", "GEMINI.md"].includes(name));
      assert.ok(content.includes(kit + "SKILL.md"));
    }
  }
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
    const file = join(cwd, kit, "skills/ui-director.md");
    assert.match(
      readFileSync(file, "utf8"),
      /Continue without a taste profile/,
    );
    assert.deepEqual(readdirSync(join(cwd, ".agents/skills")), ["banger-ui"]);
    assert.ok(!existsSync(join(cwd, ".claude/skills")));
    assert.ok(!existsSync(join(cwd, "templates")));
    assert.ok(!existsSync(join(cwd, ".banger")));
    for (const name of global
      ? [".codex/AGENTS.md", ".claude/CLAUDE.md", ".gemini/GEMINI.md"]
      : ["AGENTS.md", "CLAUDE.md", "GEMINI.md"]) {
      assert.ok(
        readFileSync(join(cwd, name), "utf8").includes(
          (global ? "~/" : "") + kit + "SKILL.md",
        ),
      );
    }
    assert.match(run("--check"), /Banger verified/);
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
const cli = resolve(".cli/banger.mjs");
const project = mkdtempSync(join(tmpdir(), "banger-cli-"));
try {
  const run = (...args) =>
    execFileSync(process.execPath, [cli, ...args], {
      cwd: project,
      encoding: "utf8",
      stdio: "pipe",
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
  assert.match(run("--help"), /--kit-only/);
  assert.throws(() => run("--check"));
  assert.throws(() => run("--global", "--cwd", project));
  assert.match(run("--dry-run"), /Preview only/);
  assert.match(run("--preview"), /Preview only/);
  assert.equal(readdirSync(project).length, 0);
  assert.match(run("--cwd", project, "--kit-only"), /Banger installed/);
  assert.deepEqual(readdirSync(project), [".agents"]);
  assert.match(run("--kit-only", "--check"), /Banger verified/);
  const agents = join(project, "AGENTS.md");
  writeFileSync(agents, "<!-- banger-ui:v1 -->\nMy edits");
  assert.throws(() => run());
  assert.ok(!existsSync(join(project, "CLAUDE.md")));
  writeFileSync(
    agents,
    [
      "My rules",
      "<!-- banger-ui:v1 -->",
      "For UI work, use Banger. Read ./.banger/AGENTS.md and follow the ui-director skill. Respect the current project rules.",
      "Use the project templates, design-intel and ui-system-docs folders.",
      "Choose the design for the user, preserve existing product conventions, and verify changes in a browser. Report any unavailable tools or missing evidence.",
      "More rules",
    ].join("\r\n"),
  );
  assert.match(run(), /Banger installed/);
  const upgraded = readFileSync(agents, "utf8");
  assert.ok(upgraded.startsWith("My rules\r\n<!-- banger-ui:v2 -->"));
  assert.ok(upgraded.endsWith("<!-- /banger-ui -->\r\nMore rules"));
  assert.ok(existsSync(join(project, "AGENTS.md")));
  assert.match(run(), /Verified 0 changes/);
} finally {
  rmSync(project, { recursive: true, force: true });
}
console.log("Kit and installer checks passed");
