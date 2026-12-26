// Kit bundle and installer tests. Run from the repo root: node scripts/test.mjs
// Builds the kit first (node scripts/assets.mjs) unless --no-build is passed.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { unzipSync } from "fflate";
import { KIT, buildBundle, readLegacy, readVersion, renderCli } from "./assets.mjs";

if (!process.argv.includes("--no-build"))
  execFileSync(process.execPath, ["scripts/assets.mjs"], { stdio: "inherit" });

const version = readVersion();
const MANIFEST = KIT + ".banger-manifest.json";
const ROLES = ["design-critic", "qa-auditor", "systems-designer", "ui-builder", "ui-director"];
const sha = (text) => createHash("sha256").update(text.replaceAll("\r\n", "\n")).digest("hex");
const scratch = mkdtempSync(join(tmpdir(), "banger-test-"));
let count = 0;
let homes = 0;
function test(name, fn) {
  try {
    fn();
    count++;
  } catch (error) {
    console.error("FAILED:", name);
    throw error;
  }
}
const folder = (name) => {
  const dir = join(scratch, name);
  mkdirSync(dir, { recursive: true });
  return dir;
};
const read = (...parts) => readFileSync(join(...parts), "utf8");
const files = (dir, prefix = "") =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((f) =>
        statSync(join(dir, f)).isDirectory()
          ? files(join(dir, f), prefix + f + "/")
          : [prefix + f],
      )
    : [];

// Environment for a child CLI: its own HOME and a PATH without any agent tools.
function env(home, extra = {}) {
  const clean = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !/^(path|home|userprofile|codex_home)$/i.test(k)),
  );
  return { ...clean, PATH: "", HOME: home, USERPROFILE: home, BANGER_NO_UPDATE_CHECK: "1", ...extra };
}
function runner(cli, cwd, home = folder("home-" + ++homes), extra = {}) {
  const run = (...args) => {
    const result = spawnSync(process.execPath, [cli, ...args], {
      cwd,
      env: env(home, extra),
      encoding: "utf8",
    });
    const output = result.stdout + result.stderr;
    if (result.status !== 0) {
      const error = Error("Exit " + result.status + ": " + args.join(" ") + "\n" + output);
      error.output = output;
      throw error;
    }
    return output;
  };
  run.home = home;
  return run;
}
const fails = (fn, pattern) =>
  assert.throws(fn, (error) => {
    if (pattern) assert.match(error.output ?? error.message, pattern);
    return true;
  });

// A CLI built from a copy of the kit, with one fixture command per tool.
function fixtureCli(name, { version: v = version, change } = {}) {
  const kitDir = join(scratch, "kit-" + name);
  cpSync("agent-kit", kitDir, { recursive: true });
  const command = (path, text) => {
    mkdirSync(join(kitDir, path, ".."), { recursive: true });
    writeFileSync(join(kitDir, path), text);
  };
  command(".claude/commands/banger-fixture.md", "---\ndescription: Fixture\n---\nRead .agents/skills/banger-ui/SKILL.md\n");
  command(".gemini/commands/banger-fixture.toml", 'description = "Fixture"\nprompt = "Read the Banger kit."\n');
  command(".codex/prompts/banger-fixture.md", "Read ~/.agents/skills/banger-ui/SKILL.md\n");
  change?.(kitDir);
  const bundle = buildBundle({ kitDir });
  const path = join(scratch, name + ".mjs");
  writeFileSync(path, renderCli(bundle, { version: v, legacy: readLegacy() }));
  return path;
}

const cli = resolve(".cli/banger.mjs");
const fixture = fixtureCli("base");

test("bundle uses LF and the package.json version", () => {
  for (const file of [".cli/banger.mjs", "public/kits/banger.mjs"])
    assert.ok(!readFileSync(file, "utf8").includes("\r\n"), file + " has CRLF");
  assert.equal(JSON.parse(read(".cli/package.json")).version, version);
  assert.match(runner(cli, folder("v"))("--version"), new RegExp("Banger UI " + version.replaceAll(".", "\\.")));
});

test("small entry files route to a complete on-demand catalog", () => {
  const bundle = buildBundle();
  const entry = ["SKILL.md", "AGENTS.md", "INDEX.md"]
    .map((file) => bundle.files[KIT + file]);
  assert.ok(entry.every(Boolean));
  assert.ok(entry.join("").length < 11000, "startup instructions should stay small");
  const catalog = bundle.files[KIT + "CATALOG.md"];
  const paths = [...catalog.matchAll(/^\| `([^`]+)` \|/gm)].map((match) => match[1]);
  const expected = [...Object.keys(bundle.files), ...Object.keys(bundle.strict)]
    .filter((path) => path.startsWith(KIT) && path !== KIT + "CATALOG.md")
    .map((path) => path.slice(KIT.length));
  assert.deepEqual(paths.sort(), expected.sort());
  assert.ok(bundle.files[KIT + "rules/LEAN.md"]);
  assert.ok(bundle.files[KIT + "rules/VERIFIED.md"]);
});

test("every skill is routed from the index and every kit link resolves", () => {
  const bundle = buildBundle();
  const skills = Object.keys(bundle.files)
    .filter((path) => path.startsWith(KIT + "skills/"))
    .map((path) => path.slice(KIT.length));
  for (const skill of skills) {
    assert.ok(bundle.files[KIT + "INDEX.md"].includes("`" + skill + "`"), "Not routed in INDEX.md: " + skill);
    assert.ok(read("scripts/assets.mjs").includes('"' + skill.slice(7, -3) + '": ['), "No library entry: " + skill);
    assert.ok(read("docs/04_SKILLS_CHEAT_SHEET.md").includes("`" + skill.slice(7, -3) + "`"), "Not in the cheat sheet: " + skill);
  }
  // Backticked kit paths must point at a shipped file.
  const sources = ["INDEX.md", ...skills];
  for (const source of sources)
    for (const [, path] of bundle.files[KIT + source].matchAll(/`((?:skills|rules|templates|ui-system-docs)\/[\w.-]+\.md)`/g))
      assert.ok(bundle.files[KIT + path], source + " points at missing " + path);
});

test("shipped kit text has no em dashes", () => {
  const bundle = buildBundle();
  const found = Object.entries({ ...bundle.files, ...bundle.strict })
    .filter(([, content]) => content.includes("\u2014"))
    .map(([path]) => path);
  assert.deepEqual(found, []);
});

test("zip downloads", () => {
  const docs = files("docs").length;
  for (const mode of ["standard", "strict", "claude", "codex", "gemini", "grok"]) {
    const pack = unzipSync(readFileSync("public/kits/" + mode + ".zip"));
    const names = Object.keys(pack);
    assert.equal(!!pack[KIT + ".ui-hooks/ui-hooks.mjs"], mode === "strict");
    assert.equal(names.filter((k) => k.startsWith(KIT + "ui-system-docs/")).length, docs);
    assert.equal(names.filter((k) => k.endsWith("SKILL.md")).length, 1);
    assert.ok(pack[KIT + "SKILL.md"]);
    assert.equal(names.filter((k) => k.startsWith(KIT + "skills/")).length, 17);
    assert.ok(!names.some((k) => k.startsWith(KIT + ".claude/") || k.startsWith(KIT + ".codex/") || k.startsWith(KIT + ".gemini/")), mode + " nests roles in the kit");
    const families = { standard: ["claude", "codex", "gemini"], strict: ["claude", "codex", "gemini"], grok: [] };
    for (const tool of ["claude", "codex", "gemini"]) {
      const roles = names.filter((k) => k.startsWith("." + tool + "/agents/")).length;
      assert.equal(roles, (families[mode] ?? [mode]).includes(tool) ? 5 : 0, mode + " " + tool);
    }
    for (const [name, data] of Object.entries(pack)) {
      const content = Buffer.from(data).toString();
      assert.ok(!content.includes("\r\n"), name + " has CRLF");
      if (name.startsWith(KIT) || /^\.[a-z]+\/(agents|commands)\//.test(name)) continue;
      if (name.endsWith(".json")) {
        assert.equal(mode, "strict");
        assert.ok(JSON.parse(content).hooks);
        assert.ok(content.includes(KIT + ".ui-hooks/ui-hooks.mjs"));
      } else {
        assert.ok(["AGENTS.md", "CLAUDE.md", "GEMINI.md"].includes(name), name);
        assert.ok(content.includes(KIT + "SKILL.md"));
      }
    }
  }
});

test("fresh project install, re-install no-op, doctor", () => {
  const project = folder("fresh");
  const run = runner(fixture, project);
  fails(() => run("doctor"), /not installed/);
  assert.match(run("--dry-run"), /Preview only/);
  assert.equal(readdirSync(project).length, 0);
  writeFileSync(join(project, "AGENTS.md"), "Preserve me.\n");
  assert.match(run(), /Banger installed/);
  for (const role of ROLES) {
    assert.ok(existsSync(join(project, ".claude/agents", role + ".md")));
    assert.ok(existsSync(join(project, ".codex/agents", role + ".toml")));
    assert.ok(existsSync(join(project, ".gemini/agents", role + ".md")));
  }
  assert.ok(existsSync(join(project, ".claude/commands/banger-fixture.md")));
  assert.ok(existsSync(join(project, ".gemini/commands/banger-fixture.toml")));
  assert.ok(!existsSync(join(project, ".codex/prompts")), "Codex reads prompts only from CODEX_HOME");
  assert.ok(existsSync(join(run.home, ".codex/prompts/banger-fixture.md")));
  assert.ok(!existsSync(join(project, KIT, ".claude")));
  assert.deepEqual(readdirSync(join(project, ".agents/skills")), ["banger-ui"]);
  assert.ok(!existsSync(join(project, ".claude/skills")));
  assert.ok(!existsSync(join(project, ".ui-hooks")) && !existsSync(join(project, KIT, ".ui-hooks")));
  assert.ok(read(project, "AGENTS.md").startsWith("Preserve me.\n\n<!-- banger-ui:v2 -->"));
  assert.ok(!read(project, "AGENTS.md").includes("\n\n\n"));
  for (const name of ["CLAUDE.md", "GEMINI.md"]) assert.ok(read(project, name).includes(KIT + "SKILL.md"));
  const manifest = JSON.parse(read(project, MANIFEST));
  assert.equal(manifest.version, version);
  assert.equal(manifest.scope, "project");
  assert.equal(manifest.files[".claude/agents/ui-builder.md"], sha(read(project, ".claude/agents/ui-builder.md")));
  assert.equal(manifest.files[".claude/commands/banger-fixture.md"].length, 64);
  assert.equal(manifest.files[KIT + "SKILL.md"], sha(read(project, KIT, "SKILL.md")));
  const before = statSync(join(project, MANIFEST)).mtimeMs;
  assert.match(run(), /already up to date/);
  assert.match(run("install"), /already up to date/);
  assert.equal(statSync(join(project, MANIFEST)).mtimeMs, before);
  const doctor = run("doctor");
  assert.match(doctor, new RegExp("Installed version: " + version.replaceAll(".", "\\.")));
  assert.match(doctor, /Claude Code: pointer in CLAUDE\.md · roles 5\/5 · commands (\d+)\/\1 /);
  assert.match(doctor, /Grok Build: no native Banger files/);
  assert.match(doctor, /Files: complete/);
  assert.match(run("--check"), /Doctor/);
});

test("other providers are detected without provider-specific files", () => {
  const project = folder("other-providers");
  const run = runner(fixture, project);
  mkdirSync(join(project, ".cursor"));
  mkdirSync(join(project, ".windsurf"));
  mkdirSync(join(project, ".github"));
  writeFileSync(join(project, ".github/copilot-instructions.md"), "Existing instructions\n");
  writeFileSync(join(project, "opencode.json"), "{}\n");
  const output = run();
  assert.match(output, /Other tools found: Cursor, GitHub Copilot, Windsurf, OpenCode/);
  assert.match(output, /AGENTS\.md pointer and shared skill/);
  assert.equal(read(project, ".github/copilot-instructions.md"), "Existing instructions\n");
  for (const path of [".cursor/agents", ".windsurf/agents", ".opencode/agents"])
    assert.ok(!existsSync(join(project, path)), path);
  assert.match(run("doctor"), /Other tools found: Cursor, GitHub Copilot, Windsurf, OpenCode/);
});

test("doctor checks published CLI tags instead of the main branch version", () => {
  const project = folder("released-version");
  const preload = join(scratch, "mock-registry.cjs");
  writeFileSync(preload, `globalThis.fetch = async (url) => {
    if (url !== "https://registry.npmjs.org/banger-ui/latest") throw Error("Unexpected URL: " + url);
    return { ok: true, json: async () => ({ version: "3.2.2" }) };
  };\n`);
  const run = runner(fixture, project, folder("release-home"), {
    BANGER_NO_UPDATE_CHECK: "",
    NODE_OPTIONS: "--require=" + preload,
  });
  run();
  const output = run("doctor");
  assert.match(output, /Banger 3\.2\.2 is available/);
  assert.match(output, /npx banger-ui@3\.2\.2 update/);
});

test("update keeps edited files and replaces unchanged ones", () => {
  const project = folder("update");
  const run = runner(fixture, project);
  run();
  const learnings = KIT + "design-intel/learnings/LEARNINGS.md";
  writeFileSync(join(project, learnings), read(project, learnings) + "\nMy learning\n");
  writeFileSync(join(project, ".claude/agents/ui-builder.md"), "My own builder\n");
  const next = fixtureCli("next", {
    version: "4.0.1",
    change: (kit) => {
      writeFileSync(join(kit, "SKILL.md"), read(kit, "SKILL.md") + "\nNew line in 4.0.1\n");
      writeFileSync(join(kit, "design-intel/learnings/LEARNINGS.md"), "# Learnings 4.0.1\n");
      writeFileSync(join(kit, ".claude/agents/ui-builder.md"), read(kit, ".claude/agents/ui-builder.md") + "\nNew builder rule\n");
      writeFileSync(join(kit, ".gemini/agents/ui-builder.md"), read(kit, ".gemini/agents/ui-builder.md") + "\nNew builder rule\n");
      rmSync(join(kit, "templates/retro.md"));
    },
  });
  const update = runner(next, project);
  const output = update("update");
  assert.match(output, /Banger updated/);
  assert.match(output, /Kept your edits: .*LEARNINGS\.md/);
  assert.match(output, /Kept your edits: \.claude\/agents\/ui-builder\.md/);
  assert.match(read(project, KIT, "SKILL.md"), /New line in 4\.0\.1/);
  assert.match(read(project, ".gemini/agents/ui-builder.md"), /New builder rule/);
  assert.match(read(project, learnings), /My learning/);
  assert.equal(read(project, learnings + ".banger-new"), "# Learnings 4.0.1\n");
  assert.equal(read(project, ".claude/agents/ui-builder.md"), "My own builder\n");
  assert.match(read(project, ".claude/agents/ui-builder.md.banger-new"), /New builder rule/);
  assert.ok(!existsSync(join(project, KIT, "templates/retro.md")));
  assert.equal(JSON.parse(read(project, MANIFEST)).version, "4.0.1");
  assert.match(update("update"), /already up to date/);
  assert.ok(existsSync(join(project, learnings + ".banger-new")), "review copy survives a re-run");
  assert.match(update("doctor"), /New versions waiting for your review/);
  writeFileSync(join(project, learnings), read(project, learnings + ".banger-new"));
  update("update");
  assert.ok(!existsSync(join(project, learnings + ".banger-new")), "review copy removed once merged");
  assert.ok(existsSync(join(project, ".claude/agents/ui-builder.md.banger-new")));
});

test("uninstall removes unedited files and pointer blocks", () => {
  const project = folder("uninstall");
  const run = runner(fixture, project);
  writeFileSync(join(project, "AGENTS.md"), "Preserve me.\n");
  writeFileSync(join(project, "CLAUDE.md"), "Claude rules\r\n");
  run();
  const learnings = KIT + "design-intel/learnings/LEARNINGS.md";
  writeFileSync(join(project, learnings), "Mine\n");
  assert.match(run("uninstall", "--dry-run"), /Preview only/);
  assert.ok(existsSync(join(project, MANIFEST)));
  const output = run("uninstall");
  assert.match(output, /Kept because you edited them:\s+\S*LEARNINGS\.md/);
  assert.equal(read(project, "AGENTS.md"), "Preserve me.\n");
  assert.equal(read(project, "CLAUDE.md"), "Claude rules\r\n");
  assert.ok(!existsSync(join(project, "GEMINI.md")));
  assert.deepEqual(files(project).sort(), ["AGENTS.md", "CLAUDE.md", learnings].sort());
  assert.ok(!existsSync(join(run.home, ".codex/prompts/banger-fixture.md")));
  fails(() => run("uninstall"), /No Banger install found/);
});

test("--strict merges hooks into existing settings", () => {
  const project = folder("strict");
  const run = runner(fixture, project);
  mkdirSync(join(project, ".claude"));
  const mine = {
    permissions: { allow: ["Bash(ls)"] },
    hooks: { Stop: [{ hooks: [{ type: "command", command: "echo mine" }] }] },
  };
  writeFileSync(join(project, ".claude/settings.json"), JSON.stringify(mine));
  run("--strict");
  const settings = JSON.parse(read(project, ".claude/settings.json"));
  assert.deepEqual(settings.permissions, mine.permissions);
  assert.equal(settings.hooks.Stop[0].hooks[0].command, "echo mine");
  const commands = JSON.stringify(settings.hooks);
  assert.ok(commands.includes(KIT + ".ui-hooks/ui-hooks.mjs"));
  assert.ok(existsSync(join(project, KIT, ".ui-hooks/ui-hooks.mjs")));
  assert.ok(JSON.stringify(JSON.parse(read(project, ".codex/hooks.json"))).includes(KIT + ".ui-hooks/"));
  assert.ok(JSON.stringify(JSON.parse(read(project, ".gemini/settings.json"))).includes(KIT + ".ui-hooks/"));
  assert.match(run(), /already up to date/, "strict is remembered and not merged twice");
  assert.match(run("doctor"), /Strict hooks: .*hook script found/);
  for (const command of hookCommands(settings).filter((c) => c.includes(".ui-hooks/")))
    assert.ok(command.includes("${CLAUDE_PROJECT_DIR}/" + KIT + ".ui-hooks/ui-hooks.mjs"), command);
  for (const command of hookCommands(JSON.parse(read(project, ".codex/hooks.json"))))
    assert.ok(command.includes("join(r,'" + KIT + ".ui-hooks/ui-hooks.mjs')"), command);
  assert.equal(read(project, ".claude/settings.json"), JSON.stringify(settings, null, 2) + "\n");
  writeFileSync(join(project, ".gemini/settings.json"), "{ not json");
  assert.match(run("update"), /\.gemini\/settings\.json: it is not valid JSON/);
  run("uninstall");
  assert.deepEqual(JSON.parse(read(project, ".claude/settings.json")), mine);
  assert.ok(!existsSync(join(project, ".codex/hooks.json")));
});

test("--no-strict removes only Banger hooks and keeps user settings", () => {
  const project = folder("no-strict");
  const run = runner(fixture, project);
  mkdirSync(join(project, ".claude"));
  const mine = { permissions: { allow: ["Bash(ls)"] }, hooks: { Stop: [{ hooks: [{ type: "command", command: "echo mine" }] }] } };
  writeFileSync(join(project, ".claude/settings.json"), JSON.stringify(mine));
  run("--strict");
  assert.match(run("update", "--no-strict", "--dry-run"), /Remove Banger hooks/);
  assert.ok(existsSync(join(project, KIT, ".ui-hooks/ui-hooks.mjs")));
  run("update", "--no-strict");
  assert.deepEqual(JSON.parse(read(project, ".claude/settings.json")), mine);
  assert.ok(!existsSync(join(project, ".codex/hooks.json")));
  assert.ok(!existsSync(join(project, ".gemini/settings.json")));
  assert.ok(!existsSync(join(project, KIT, ".ui-hooks/ui-hooks.mjs")));
  assert.equal(JSON.parse(read(project, MANIFEST)).strict, false);
  assert.match(run("update"), /already up to date/);
  fails(() => run("--strict", "--no-strict"), /either --strict or --no-strict/);
});

test("--no-strict stops safely on malformed settings", () => {
  const project = folder("no-strict-malformed");
  const run = runner(fixture, project);
  run("--strict");
  writeFileSync(join(project, ".claude/settings.json"), "{ invalid");
  fails(() => run("update", "--no-strict"), /not valid JSON.*No files written/);
  assert.ok(existsSync(join(project, KIT, ".ui-hooks/ui-hooks.mjs")));
  assert.equal(JSON.parse(read(project, MANIFEST)).strict, true);
});

test("global install uses custom Claude and Codex config locations", () => {
  const home = folder("custom-config-home");
  const claude = folder("custom-claude");
  const codex = folder("custom-codex");
  const run = runner(fixture, home, home, { CLAUDE_CONFIG_DIR: claude, CODEX_HOME: codex });
  run("--global", "--strict");
  assert.ok(existsSync(join(claude, "agents/ui-builder.md")));
  assert.ok(existsSync(join(claude, "settings.json")));
  assert.ok(existsSync(join(codex, "prompts/banger-fixture.md")));
  assert.ok(existsSync(join(codex, "agents/ui-builder.toml")));
  assert.ok(existsSync(join(codex, "hooks.json")));
  assert.ok(!existsSync(join(home, ".claude")));
  assert.ok(!existsSync(join(home, ".codex/prompts")));
  assert.match(run("update", "--global"), /already up to date/);
  run("update", "--global", "--no-strict");
  assert.ok(!existsSync(join(claude, "settings.json")));
  assert.ok(!existsSync(join(codex, "hooks.json")));
  run("uninstall", "--global");
  assert.ok(!existsSync(join(claude, "agents/ui-builder.md")));
  assert.ok(!existsSync(join(codex, "prompts/banger-fixture.md")));
  assert.ok(!existsSync(join(codex, "agents/ui-builder.toml")));
});

test("installer refuses symlinked custom config paths", () => {
  const home = folder("linked-config-home");
  const actual = folder("linked-config-real");
  const linked = join(home, "linked-claude");
  symlinkSync(actual, linked, "dir");
  const run = runner(fixture, home, home, { CLAUDE_CONFIG_DIR: linked });
  fails(() => run("--global"), /symlink/);
  assert.deepEqual(files(actual), []);
});

// Every hook command string (command and Codex's commandWindows) in a merged settings file.
function hookCommands(settings) {
  return Object.values(settings.hooks).flatMap((groups) =>
    groups.flatMap((group) => group.hooks.flatMap((hook) => [hook.command, hook.commandWindows].filter(Boolean))),
  );
}

test("--strict --global points every tool's hooks at the absolute kit script", () => {
  const home = folder("strict-global-home");
  for (const dir of [".claude", ".codex", ".gemini"]) mkdirSync(join(home, dir));
  writeFileSync(join(home, ".gemini/settings.json"), JSON.stringify({ theme: "Dracula" })); // no "context" key
  const run = runner(fixture, home, home);
  run("--global", "--strict");
  const script = home.replaceAll("\\", "/") + "/" + KIT + ".ui-hooks/ui-hooks.mjs";
  assert.ok(existsSync(script));
  const claude = JSON.parse(read(home, ".claude/settings.json"));
  const codex = JSON.parse(read(home, ".codex/hooks.json"));
  const gemini = JSON.parse(read(home, ".gemini/settings.json"));
  assert.equal(gemini.theme, "Dracula");
  assert.ok(!("context" in gemini), "no context key is added to Gemini settings");
  assert.ok(claude.hooks.PreToolUse[0].hooks[0].onFailure === "continue", "onFailure is preserved");
  assert.ok(codex.hooks.PreToolUse[0].hooks[0].commandWindows, "Codex commandWindows is preserved");
  for (const [tool, settings] of [["claude", claude], ["codex", codex], ["gemini", gemini]]) {
    const commands = hookCommands(settings);
    assert.ok(commands.length >= 4, tool);
    for (const command of commands) {
      assert.ok(command.includes(script), tool + ": " + command);
      assert.ok(!command.includes("CLAUDE_PROJECT_DIR") && !command.includes("join(r,"), tool + ": " + command);
    }
  }
  // The rewritten node -e launchers still parse and run the absolute script (fails open with a note if not).
  const repo = folder("strict-global-repo");
  const input = JSON.stringify({ session_id: "t", cwd: repo, tool_name: "Bash", agent_type: "design-critic", tool_input: { command: "echo x > notes.txt" } });
  for (const hook of [codex.hooks.PreToolUse[0].hooks[0], gemini.hooks.BeforeTool[0].hooks[0]]) {
    const command = process.platform === "win32" && hook.commandWindows ? hook.commandWindows : hook.command;
    const result = spawnSync(command, { shell: true, cwd: repo, input, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stderr, /ui-hooks not run|SyntaxError/, result.stderr);
    assert.match(result.stdout, /deny/, "the hook ran: " + result.stdout + result.stderr);
  }
  const doctor = run("doctor", "--global");
  assert.match(doctor, /Strict hooks: node not on PATH/, "the test PATH has no node");
  assert.match(doctor, /hook script found/);
  rmSync(join(home, KIT, ".ui-hooks/ui-hooks.mjs"));
  assert.match(run("doctor", "--global"), /hook script not found/);
  run("uninstall", "--global");
  assert.deepEqual(JSON.parse(read(home, ".gemini/settings.json")), { theme: "Dracula" });
});

test("uninstall removes only the Codex folders it created", () => {
  const fresh = runner(fixture, folder("codex-dirs-new"));
  fresh();
  fresh("update");
  fresh("uninstall");
  assert.ok(!existsSync(join(fresh.home, ".codex")), "created folders are removed");

  const home = folder("codex-dirs-home");
  mkdirSync(join(home, ".codex/prompts"), { recursive: true });
  const existing = runner(fixture, folder("codex-dirs-existing"), home);
  existing();
  existing("uninstall");
  assert.ok(existsSync(join(home, ".codex/prompts")), "folders that were already there stay");

  const mine = runner(fixture, folder("codex-dirs-mine"));
  mine();
  writeFileSync(join(mine.home, ".codex/prompts/mine.md"), "mine\n");
  mine("uninstall");
  assert.deepEqual(files(join(mine.home, ".codex")), ["prompts/mine.md"], "folders with other files stay");
});

test("CRLF checkouts are not conflicts", () => {
  const project = folder("crlf");
  const run = runner(fixture, project);
  run();
  for (const file of files(project))
    if (!file.endsWith(".json")) writeFileSync(join(project, file), read(project, file).replaceAll("\n", "\r\n"));
  rmSync(join(project, MANIFEST));
  const output = run("update");
  assert.doesNotMatch(output, /Kept your edits|banger-new/);
  assert.match(read(project, KIT, "SKILL.md"), /\r\n/, "matching CRLF files are left alone");
  assert.match(run("update"), /already up to date/);
  assert.doesNotMatch(run("doctor"), /edited by you/);
});

test("global install into a fake home", () => {
  const home = folder("global-home");
  mkdirSync(join(home, ".claude"));
  const run = runner(fixture, home, home);
  fails(() => run(), /add --global/);
  assert.match(run("--global", "--dry-run"), /Preview only/);
  run("--global", "--strict");
  assert.ok(existsSync(join(home, ".claude/agents/design-critic.md")));
  assert.ok(existsSync(join(home, ".claude/commands/banger-fixture.md")));
  assert.ok(!existsSync(join(home, ".codex")), "no Codex files without Codex");
  assert.ok(!existsSync(join(home, ".gemini")), "no Gemini files without Gemini");
  assert.ok(read(home, ".claude/CLAUDE.md").includes("~/" + KIT + "SKILL.md"));
  const hooks = JSON.stringify(JSON.parse(read(home, ".claude/settings.json")));
  assert.ok(hooks.includes(home.replaceAll("\\", "/") + "/" + KIT + ".ui-hooks/ui-hooks.mjs"));
  assert.match(run("doctor"), /Global[^\n]*:\n  Installed version/);
  assert.match(run("update"), /already up to date/, "update finds the global install from home");
  run("uninstall", "--global");
  assert.deepEqual(files(home), [], "global uninstall leaves nothing behind");

  const empty = folder("global-empty");
  const all = runner(fixture, empty, empty);
  all("--global");
  const codexHome = folder("codex-home");
  const custom = runner(fixture, folder("codex-project"), folder("codex-user"), { CODEX_HOME: codexHome });
  custom();
  assert.ok(existsSync(join(codexHome, "prompts/banger-fixture.md")), "CODEX_HOME is respected");
  assert.ok(!existsSync(join(custom.home, ".codex")));
  for (const path of [".codex/agents/ui-director.toml", ".codex/prompts/banger-fixture.md", ".gemini/agents/ui-director.md", ".gemini/commands/banger-fixture.toml", ".codex/AGENTS.md", ".gemini/GEMINI.md"])
    assert.ok(existsSync(join(empty, path)), path);
});

test("kit-only installs usable provider commands and keeps project rules intact", () => {
  const project = folder("kit-only");
  const run = runner(cli, project);
  for (const file of ["AGENTS.md", "CLAUDE.md", "GEMINI.md"])
    writeFileSync(join(project, file), "Existing project instructions.\n");
  run("--kit-only", "--strict");
  for (const file of ["AGENTS.md", "CLAUDE.md", "GEMINI.md"])
    assert.equal(read(project, file), "Existing project instructions.\n");
  for (const name of ["banger", "banger-quick", "banger-critique", "banger-retro"]) {
    for (const path of [
      join(project, ".claude/commands", name + ".md"),
      join(project, ".gemini/commands", name + ".toml"),
      join(run.home, ".codex/prompts", name + ".md"),
    ]) {
      const command = readFileSync(path, "utf8");
      assert.ok(command.includes(KIT), path);
      const entry = name === "banger-retro" ? "skills/ui-retro.md" : "SKILL.md";
      assert.ok(command.includes(entry) && existsSync(join(project, KIT, entry)), path);
    }
  }
  const entry = ".claude/skills/banger-ui/SKILL.md";
  assert.match(read(project, entry), /^---\nname: banger-ui\ndescription: .+\n---\n/);
  assert.ok(read(project, entry).includes(KIT + "SKILL.md"));
  run(); // back to pointers: Claude finds the kit through CLAUDE.md again
  assert.ok(!existsSync(join(project, entry)));
});

test("kit-only leaves a skill entry that another installer provides", () => {
  const project = folder("kit-only-existing");
  const entry = ".claude/skills/banger-ui/SKILL.md";
  mkdirSync(join(project, ".claude/skills/banger-ui"), { recursive: true });
  writeFileSync(join(project, entry), "mine\n");
  runner(cli, project)("--kit-only");
  assert.equal(read(project, entry), "mine\n");
  assert.ok(!existsSync(join(project, entry + ".banger-new")));
});

test("CLI flags and errors", () => {
  const project = folder("flags");
  const run = runner(cli, project);
  const help = run("--help");
  for (const word of ["update", "uninstall", "doctor", "--strict", "--yes", "--kit-only"]) assert.ok(help.includes(word), word);
  assert.doesNotMatch(help, /--apply/);
  fails(() => run("upgrade"), /Unknown command/);
  fails(() => run("--global", "--cwd", project), /either --cwd or --global/);
  fails(() => run("--bogus"), /--help/);
  fails(() => run("--apply"), /--help/);
  assert.match(run("--cwd", project, "--kit-only"), /Banger installed/);
  assert.deepEqual(readdirSync(project).sort(), [".agents", ".claude", ".codex", ".gemini"]);
  assert.ok(existsSync(join(project, ".claude/agents/ui-builder.md")), "--kit-only still installs roles");
  assert.match(run("update"), /already up to date/, "update keeps --kit-only");
  const agents = join(project, "AGENTS.md");
  writeFileSync(agents, "<!-- banger-ui:v1 -->\nMy edits");
  assert.match(run(), /Skipped AGENTS\.md: its Banger block was edited/);
  assert.equal(read(agents), "<!-- banger-ui:v1 -->\nMy edits");
  assert.ok(existsSync(join(project, "CLAUDE.md")), "one pointer conflict does not stop the rest");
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
  assert.match(run(), /Update pointer AGENTS\.md/);
  const upgraded = read(agents);
  assert.ok(upgraded.startsWith("My rules\r\n<!-- banger-ui:v2 -->"));
  assert.ok(upgraded.endsWith("<!-- /banger-ui -->\r\nMore rules"));
  run("uninstall");
  assert.equal(read(agents), "My rules\r\nMore rules");
});

test("downloaded installer previews unless --apply", () => {
  const project = folder("download");
  const run = runner(resolve("public/kits/banger.mjs"), project);
  assert.match(run(), /Repeat with --apply/);
  assert.equal(readdirSync(project).length, 0);
  assert.match(run("--apply"), /Banger installed/);
  assert.match(run("--apply", "uninstall"), /Banger removed/);
});

// Real upgrades from the published tags (needs the cli-v* tags in this clone).
const tags = spawnSync("git", ["tag", "-l", "cli-v*"], { encoding: "utf8" }).stdout?.split("\n").filter(Boolean) ?? [];
if (tags.includes("cli-v2") && tags.includes("cli-v3")) {
  const old = (tag) => {
    const path = join(scratch, tag + ".mjs");
    writeFileSync(path, execFileSync("git", ["show", tag + ":banger.mjs"], { maxBuffer: 1 << 26 }));
    return path;
  };
  test("v3 to v3.1 migration", () => {
    const project = folder("v3");
    runner(old("cli-v3"), project)();
    assert.ok(existsSync(join(project, KIT, ".claude/agents/ui-builder.md")));
    const learnings = KIT + "design-intel/learnings/LEARNINGS.md";
    writeFileSync(join(project, learnings), read(project, learnings) + "\nMine\n");
    const run = runner(fixture, project);
    const output = run();
    assert.match(output, /without a manifest/);
    assert.match(output, /Kept your edits: .*LEARNINGS\.md/);
    assert.ok(!existsSync(join(project, KIT, ".claude")), "nested v3 roles removed");
    assert.ok(existsSync(join(project, ".claude/agents/ui-builder.md")));
    assert.ok(existsSync(join(project, MANIFEST)));
    assert.doesNotMatch(output, /Kept your edits: (?!.*LEARNINGS)/);
    assert.match(run(), /already up to date/);
  });
  test("v2 leftovers are found by doctor and removed with --yes", () => {
    const project = folder("v2");
    runner(old("cli-v2"), project)();
    assert.ok(existsSync(join(project, ".agents/skills/ui-director/SKILL.md")));
    writeFileSync(join(project, "templates/retro.md"), "My retro\n");
    const run = runner(fixture, project);
    assert.match(run(), /from Banger v1–v3/);
    assert.equal(read(project, ".claude/agents/ui-builder.md"), read(join(scratch, "kit-base"), ".claude/agents/ui-builder.md").replaceAll("\r\n", "\n"));
    const doctor = run("doctor");
    assert.match(doctor, /Leftovers from Banger v1–v3/);
    assert.match(doctor, /Edited, kept: templates\/retro\.md/);
    assert.match(run("doctor", "--yes", "--dry-run"), /doctor --yes/);
    assert.ok(existsSync(join(project, ".banger/AGENTS.md")));
    assert.match(run("doctor", "--yes"), /Removed \d+ unchanged leftover files/);
    assert.ok(!existsSync(join(project, ".banger")));
    assert.ok(!existsSync(join(project, ".agents/skills/ui-director")));
    assert.ok(!existsSync(join(project, ".claude/skills")));
    assert.ok(existsSync(join(project, "templates/retro.md")));
    assert.deepEqual(readdirSync(join(project, ".agents/skills")), ["banger-ui"]);
    assert.doesNotMatch(run("doctor"), /unchanged file/);
  });
} else console.warn("Skipped upgrade tests: cli-v2/cli-v3 tags not found (fetch tags to run them).");

rmSync(scratch, { recursive: true, force: true });
console.log("Kit and installer checks passed (" + count + " groups)");
