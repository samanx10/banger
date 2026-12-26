import {
  existsSync,
  statSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  mkdirSync,
  renameSync,
  rmSync,
  rmdirSync,
  lstatSync,
  realpathSync,
} from "node:fs";
import { parseArgs } from "node:util";
import { randomUUID, createHash } from "node:crypto";
import { homedir } from "node:os";
import { resolve, dirname, relative, sep, join, delimiter, isAbsolute } from "node:path";

import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";

const KIT = ".agents/skills/banger-ui/";
const MANIFEST = KIT + ".banger-manifest.json";
const REPO = "samanx10/banger";
const TOOLS = { claude: "Claude Code", codex: "Codex", gemini: "Gemini CLI" };
const BINARIES = { claude: "claude", codex: "codex", gemini: "gemini", grok: "grok" };
const OTHER_TOOLS = {
  cursor: { name: "Cursor", binary: "cursor", project: [".cursor"], global: [".cursor"] },
  copilot: { name: "GitHub Copilot", binary: "copilot", project: [".github/copilot-instructions.md"], global: [".copilot", ".config/github-copilot"] },
  windsurf: { name: "Windsurf", binary: "windsurf", project: [".windsurf"], global: [".codeium/windsurf"] },
  opencode: { name: "OpenCode", binary: "opencode", project: [".opencode", "opencode.json", "opencode.jsonc"], global: [".config/opencode"] },
};
const NEW = ".banger-new";
const CLAUDE_SKILL = ".claude/skills/banger-ui/SKILL.md";

const lf = (text) => text.replaceAll("\r\n", "\n");
const sha = (text) => createHash("sha256").update(lf(text)).digest("hex");
const toolOf = (rel) => rel.match(/^\.(claude|codex|gemini)\//)?.[1];
const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");

async function chooseScope() {
  const { stdin, stdout } = process;
  const choices = [
    "Globally across all projects",
    "In a specific project",
    "Cancel",
  ];
  let index = 0;
  console.log(
    "Where would you like to install Banger? (↑/↓ and Enter, or 1–3)",
  );
  function draw() {
    for (const [i, label] of choices.entries())
      console.log((index === i ? "❯ " : "  ") + (i + 1) + ". " + label);
  }
  draw();
  emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  try {
    return await new Promise((resolve) => {
      function press(_, key) {
        if (key.name === "up" || key.name === "down") {
          index = (index + (key.name === "up" ? 2 : 1)) % 3;
          stdout.moveCursor(0, -3);
          draw();
          return;
        }
        if (["1", "2", "3"].includes(key.name)) index = Number(key.name) - 1;
        else if (key.name === "escape" || (key.ctrl && key.name === "c"))
          index = 2;
        else if (key.name !== "return" && key.name !== "enter") return;
        stdin.off("keypress", press);
        resolve(index);
      }
      stdin.on("keypress", press);
    });
  } finally {
    stdin.setRawMode(false);
    stdin.pause();
  }
}

function projectFolder(input, home) {
  const folder =
    input === "~" ? home : input.replace(/^~[\\/]/, () => home + "/");
  if (!input || !statSync(folder, { throwIfNoEntry: false })?.isDirectory())
    throw Error("Choose an existing project folder. No files written.");
  const root = realpathSync(folder);
  if (root === home || root === dirname(root))
    throw Error(
      "Choose a project folder or add --global for this account. No files written.",
    );
  return root;
}

const isInstalled = (root) => existsSync(resolve(root, KIT, "SKILL.md")) || existsSync(resolve(root, MANIFEST));

async function destination(options, command) {
  const home = realpathSync(homedir());
  if (options.global) return { root: home, global: true, home };
  if (options.cwd !== undefined)
    return { root: projectFolder(options.cwd, home), global: false, home };
  const root = realpathSync(process.cwd());
  const isProject = root !== home && root !== dirname(root);
  if (command !== "install") {
    if (isProject && isInstalled(root)) return { root, global: false, home };
    if (!isProject && isInstalled(home)) return { root: home, global: true, home };
    throw Error(
      "No Banger install found in " +
        root +
        ". Use --cwd <project> or --global. Run `banger doctor` to look for installs.",
    );
  }
  if (isProject) return { root, global: false, home };
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw Error(
      "Use --cwd <project> or add --global for this account. No files written.",
    );
  const choice = await chooseScope();
  if (choice === 2) return;
  if (choice === 0) return { root: home, global: true, home };
  const reader = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    while (true) {
      const input = (
        await reader.question("Project folder (blank to cancel): ")
      )
        .trim()
        .replace(/^(["'])(.*)\1$/, "$2");
      if (!input) return;
      try {
        return { root: projectFolder(input, home), global: false, home };
      } catch (error) {
        console.error(error.message);
      }
    }
  } finally {
    reader.close();
  }
}

function onPath(name) {
  const exts =
    process.platform === "win32"
      ? ["", ...(process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";")]
      : [""];
  for (const dir of (process.env.PATH ?? "").split(delimiter))
    for (const ext of exts)
      if (dir && existsSync(join(dir, name + ext.toLowerCase()))) return true;
  return false;
}

// Project installs write for every tool. Global installs write only for tools
// that have a config folder or command on this device (all three if none).
function detectTools(root, global) {
  const all = Object.keys(TOOLS);
  if (!global) return all;
  const found = all.filter(
    (tool) => existsSync(join(root, "." + tool)) ||
      (tool === "claude" && !!process.env.CLAUDE_CONFIG_DIR && existsSync(process.env.CLAUDE_CONFIG_DIR)) ||
      (tool === "codex" && !!process.env.CODEX_HOME && existsSync(process.env.CODEX_HOME)) ||
      onPath(BINARIES[tool]),
  );
  return found.length ? found : all;
}

function detectOtherTools(root, global) {
  return Object.values(OTHER_TOOLS).filter(({ binary, project, global: folders }) =>
    onPath(binary) || (global ? folders : project).some((path) => existsSync(join(root, path))),
  );
}

function ruleFiles(global, tools) {
  return global
    ? [
        [".codex/AGENTS.md", "codex"],
        [".claude/CLAUDE.md", "claude"],
        [".gemini/GEMINI.md", "gemini"],
      ].filter(([, tool]) => tools.includes(tool))
    : [
        ["AGENTS.md", "codex"],
        ["CLAUDE.md", "claude"],
        ["GEMINI.md", "gemini"],
      ];
}

function legacyPointer(eol, global) {
  return [
    "<!-- banger-ui:v1 -->",
    "For UI work, use Banger. Read " +
      (global ? "~/" : "./") +
      ".banger/AGENTS.md and follow the ui-director skill. Respect the current project rules.",
    global
      ? "Read shared guides, templates, references and skills under ~/.banger/. Keep project outputs and learnings in the current workspace."
      : "Use the project templates, design-intel and ui-system-docs folders.",
    "Choose the design for the user, preserve existing product conventions, and verify changes in a browser. Report any unavailable tools or missing evidence.",
  ].join(eol);
}

function updatePointer(old, instructions, global) {
  const eol = old.includes("\r\n") ? "\r\n" : "\n";
  const block = instructions.trimEnd().replaceAll("\n", eol);
  const markers = old.match(/<!-- banger-ui:/g)?.length ?? 0;
  if (!markers) {
    if (!old) return block + eol;
    return old + (old.endsWith(eol) ? eol : eol + eol) + block + eol;
  }
  if (markers !== 1) return null;
  if (old.includes(block)) return old;
  const v2 = old.match(/<!-- banger-ui:v2 -->[\s\S]*?<!-- \/banger-ui -->/);
  if (v2) return old.replace(v2[0], block);
  for (const legacy of [legacyPointer(eol, global), legacyPointer(eol, !global)])
    if ((eol + old + eol).includes(eol + legacy + eol))
      return old.replace(legacy, block);
  return null;
}

// Removes the Banger block (v2, or the old v1 text) from a rule file.
function stripPointer(old) {
  if (!old.includes("<!-- banger-ui:")) return old;
  const eol = old.includes("\r\n") ? "\r\n" : "\n";
  const blocks = [
    old.match(/<!-- banger-ui:v2 -->[\s\S]*?<!-- \/banger-ui -->/)?.[0],
    legacyPointer(eol, false),
    legacyPointer(eol, true),
  ];
  for (const block of blocks) {
    const at = block ? old.indexOf(block) : -1;
    if (at < 0) continue;
    let before = old.slice(0, at);
    let after = old.slice(at + block.length);
    if (after.startsWith(eol)) after = after.slice(eol.length);
    if (before.endsWith(eol + eol)) before = before.slice(0, -eol.length);
    if (!after && before.endsWith(eol) && !before.trim()) before = "";
    return before + after;
  }
  return null;
}

// Hook commands point at .ui-hooks/; the scripts live inside the kit.
// Three command forms: Claude `node "${CLAUDE_PROJECT_DIR}/.ui-hooks/…"`, and the Codex/Gemini
// `node -e "…join(r,'.ui-hooks/ui-hooks.mjs')…"` launcher (also in Codex's commandWindows).
// A global install points every form at the absolute ~/.agents/skills/banger-ui/.ui-hooks/ path.
const LAUNCHER = /require\('path'\)\.join\(r,'\.ui-hooks\/([^']*)'\)/g;
function hookSettings(text, global, home) {
  const base = global ? home.replaceAll("\\", "/") + "/" + KIT : null;
  const fix = (value) => {
    if (typeof value === "string") {
      if (global && value.includes("join(r,'.ui-hooks/"))
        return value.replace(LAUNCHER, (_, file) => "'" + (base + ".ui-hooks/" + file).replaceAll("'", "\\x27") + "'");
      if (global)
        return /"[^"]*\.ui-hooks\//.test(value)
          ? value.replace(/"[^"]*\.ui-hooks\//g, '"' + base + ".ui-hooks/")
          : value.replace(/\S*\.ui-hooks\//g, base + ".ui-hooks/");
      return value.includes(KIT + ".ui-hooks/")
        ? value
        : value.replaceAll(".ui-hooks/", KIT + ".ui-hooks/");
    }
    if (Array.isArray(value)) return value.map(fix);
    if (value && typeof value === "object")
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fix(v)]));
    return value;
  };
  return { hooks: fix(JSON.parse(text).hooks ?? {}) };
}

// Script paths named by the Banger hook commands in a merged settings file, resolved against the project.
function hookScripts(root, text) {
  let json;
  try {
    json = JSON.parse(text ?? "");
  } catch {
    return [];
  }
  const found = new Set();
  const walk = (value, key) => {
    if (typeof value === "string" && (key === "command" || key === "commandWindows"))
      for (const [, path] of value.matchAll(/([^"'\s(,]*banger-ui\/\.ui-hooks\/ui-hooks\.mjs)/g)) {
        const p = path.replace(/^\$\{?CLAUDE_PROJECT_DIR\}?/, root).replaceAll("\\x27", "'");
        found.add(isAbsolute(p) ? p : resolve(root, p));
      }
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, k);
  };
  walk(json);
  return [...found];
}

const commandsIn = (group) => (group?.hooks ?? []).map((hook) => hook.command);
const isBangerHook = (command) =>
  typeof command === "string" && command.includes("banger-ui/.ui-hooks/");

function mergeHooks(user, ours) {
  let changed = false;
  const result = structuredClone(user);
  result.hooks ??= {};
  for (const [event, groups] of Object.entries(ours.hooks)) {
    const list = (result.hooks[event] ??= []);
    for (const group of groups) {
      const existing = list.flatMap(commandsIn);
      if (commandsIn(group).every((c) => existing.includes(c))) continue;
      list.push(structuredClone(group));
      changed = true;
    }
  }
  return changed ? result : user;
}

function unmergeHooks(user) {
  if (!user?.hooks || typeof user.hooks !== "object") return user;
  let changed = false;
  const result = structuredClone(user);
  for (const [event, groups] of Object.entries(result.hooks)) {
    if (!Array.isArray(groups)) continue;
    const kept = [];
    for (const group of groups) {
      const hooks = (group.hooks ?? []).filter((h) => !isBangerHook(h.command));
      if (hooks.length !== (group.hooks ?? []).length) changed = true;
      if (hooks.length || !group.hooks) kept.push({ ...group, hooks });
    }
    if (kept.length) result.hooks[event] = kept;
    else delete result.hooks[event];
  }
  if (!Object.keys(result.hooks).length) delete result.hooks;
  return changed ? result : user;
}

// Codex reads custom prompts only from CODEX_HOME (default ~/.codex), even for
// project installs, so .codex/prompts/* always lands there.
function codexHome() {
  return process.env.CODEX_HOME
    ? resolve(process.env.CODEX_HOME)
    : join(realpathSync(homedir()), ".codex");
}
// Deepest first, keyed by the name stored in the manifest.
const codexFolders = () => [
  [".codex/prompts", join(codexHome(), "prompts")],
  [".codex", codexHome()],
];
function locate(root, rel, global = false) {
  return (global && rel.startsWith(".codex/")) || rel.startsWith(".codex/prompts/")
    ? safePath(codexHome(), rel.slice(".codex/".length))
    : global && rel.startsWith(".claude/") && process.env.CLAUDE_CONFIG_DIR
      ? safePath(resolve(process.env.CLAUDE_CONFIG_DIR), rel.slice(".claude/".length))
    : safePath(root, rel);
}

// Resolves a path under root and refuses symlinks, links and non-files.
function safePath(root, rel) {
  if (lstatSync(root, { throwIfNoEntry: false })?.isSymbolicLink())
    throw Error("Refusing to write through the symlink " + root + ". No files written.");
  const path = resolve(root, rel);
  const fromRoot = relative(root, path);
  if (fromRoot.startsWith("..") || resolve(root, fromRoot) !== path)
    throw Error("Invalid destination " + rel);
  let current = root;
  for (const part of fromRoot.split(sep)) {
    current = resolve(current, part);
    const stat = lstatSync(current, { throwIfNoEntry: false });
    if (!stat) break;
    if (stat.isSymbolicLink())
      throw Error(
        "Refusing to write through the symlink " +
          current +
          ". Install with --cwd pointing at the real folder. No files written.",
      );
    if (current === path ? !stat.isFile() || stat.nlink !== 1 : !stat.isDirectory())
      throw Error("Unsafe file or directory: " + current + ". No files written.");
  }
  return path;
}

const readText = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);

function readManifest(root) {
  const text = readText(resolve(root, MANIFEST));
  if (text === null) return null;
  try {
    const manifest = JSON.parse(text);
    if (manifest && typeof manifest.files === "object") return manifest;
  } catch {}
  return null;
}

function writeFile(path, data, old) {
  mkdirSync(dirname(path), { recursive: true });
  if (old === null) {
    writeFileSync(path, data, { flag: "wx" });
  } else {
    const tmp = path + "." + randomUUID() + ".tmp";
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.nlink !== 1 || readFileSync(path, "utf8") !== old)
      throw Error("Cannot safely update " + path);
    writeFileSync(tmp, data, { flag: "wx", mode: stat.mode });
    try {
      renameSync(tmp, path);
    } finally {
      rmSync(tmp, { force: true });
    }
  }
  if (readFileSync(path, "utf8") !== data)
    throw Error("Verification failed: " + path);
}

function prune(root, path) {
  for (let dir = dirname(path); dir.length > root.length && dir.startsWith(root); dir = dirname(dir)) {
    try {
      if (readdirSync(dir).length) return;
      rmdirSync(dir);
    } catch {
      return;
    }
  }
}

// Every Banger file this bundle can write, for every tool and option.
function allTargets(B) {
  return { ...B.files, ...B.strict };
}

function knownHashes(B, manifest, rel) {
  const hashes = [...(B.legacy[rel] ?? [])];
  if (manifest?.files[rel]) hashes.push(manifest.files[rel]);
  return hashes;
}

// Claude Code does not read .agents/skills. Without the CLAUDE.md pointer it needs a skill entry of its own,
// unless something else (for example a symlink from another installer) already provides one.
function needsClaudeSkill({ root, global, manifest }) {
  if (manifest?.files[CLAUDE_SKILL]) return true;
  const base = global && process.env.CLAUDE_CONFIG_DIR ? resolve(process.env.CLAUDE_CONFIG_DIR) : join(root, ".claude");
  const skills = join(base, "skills");
  return !lstatSync(skills, { throwIfNoEntry: false })?.isSymbolicLink() && !existsSync(join(skills, "banger-ui"));
}

function claudeSkill(kitSkill) {
  return (
    kitSkill.match(/^---\n[\s\S]*?\n---\n/)[0] +
    "\nRead `" + KIT + "SKILL.md` in this project, or `~/" + KIT + "SKILL.md` for a global install, " +
    "and follow it. Resolve its paths from that folder.\n"
  );
}

// Works out every change an install or update would make, without writing.
function plan(B, ctx) {
  const { root, global, home, tools, kitOnly, strict, manifest } = ctx;
  const targets = new Map();
  for (const [rel, data] of Object.entries(B.files)) {
    const tool = toolOf(rel);
    if (tool && !tools.includes(tool)) continue;
    targets.set(rel, data);
  }
  if (strict) for (const [rel, data] of Object.entries(B.strict)) targets.set(rel, data);
  if (kitOnly && tools.includes("claude") && needsClaudeSkill(ctx))
    targets.set(CLAUDE_SKILL, claudeSkill(B.files[KIT + "SKILL.md"]));

  const actions = [];
  const files = {};
  const pending = {};
  for (const [rel, data] of targets) {
    const path = locate(root, rel, global);
    const old = readText(path);
    const hash = sha(data);
    files[rel] = hash;
    if (old === null) actions.push({ type: "add", rel, path, data, old });
    else if (lf(old) === data) actions.push({ type: "same", rel });
    else if (knownHashes(B, manifest, rel).includes(sha(old)))
      actions.push({ type: "update", rel, path, data, old });
    else if (manifest?.files[rel] === hash) {
      // Edited by you and unchanged upstream: keep it, and keep any review copy.
      if (manifest.pending?.[rel]) pending[rel] = manifest.pending[rel];
      actions.push({ type: "customised", rel });
    }
    else {
      const newPath = locate(root, rel + NEW, global);
      const previous = readText(newPath);
      pending[rel] = hash;
      actions.push({ type: "conflict", rel, path: newPath, data, old: previous });
    }
  }
  const before = manifest
    ? Object.keys(manifest.files)
    : existsSync(resolve(root, KIT))
      ? Object.keys(B.legacy).filter((rel) => rel.startsWith(KIT))
      : [];
  for (const rel of before) {
    if (targets.has(rel)) continue;
    const path = locate(root, rel, global);
    const old = readText(path);
    if (old === null) continue;
    if (knownHashes(B, manifest, rel).includes(sha(old)) || sha(old) === sha(allTargets(B)[rel] ?? ""))
      actions.push({ type: "remove", rel, path });
    else actions.push({ type: "kept", rel });
  }
  for (const rel of Object.keys(manifest?.pending ?? {})) {
    if (pending[rel]) continue;
    const path = locate(root, rel + NEW, global);
    if (existsSync(path)) actions.push({ type: "remove", rel: rel + NEW, path, quiet: true });
  }

  const pointers = [];
  if (!kitOnly) {
    const instructions = global ? B.pointer.replace(KIT, "~/" + KIT) : B.pointer;
    for (const [rel] of ruleFiles(global, tools)) {
      const path = locate(root, rel, global);
      const old = readText(path);
      const data = updatePointer(old ?? "", instructions, global);
      pointers.push(rel);
      if (data === null) actions.push({ type: "pointer-conflict", rel });
      else if (data !== old) actions.push({ type: "pointer", rel, path, data, old });
    }
  }

  const settings = [];
  const createdSettings = [...(manifest?.createdSettings ?? [])];
  if (strict)
    for (const [rel, text] of Object.entries(B.settings)) {
      if (!tools.includes(toolOf(rel))) continue;
      const path = locate(root, rel, global);
      const old = readText(path);
      let user = {};
      try {
        if (old !== null && old.trim()) user = JSON.parse(old);
      } catch {
        actions.push({ type: "settings-conflict", rel });
        continue;
      }
      settings.push(rel);
      if (old === null && !createdSettings.includes(rel)) createdSettings.push(rel);
      const merged = mergeHooks(user, hookSettings(text, global, home));
      if (merged !== user)
        actions.push({
          type: "settings",
          rel,
          path,
          data: JSON.stringify(merged, null, 2) + "\n",
          old,
        });
    }
  else if (manifest?.strict) {
    for (const rel of manifest.settings ?? []) {
      const path = locate(root, rel, global);
      const old = readText(path);
      if (old === null) continue;
      let user;
      try {
        user = JSON.parse(old);
      } catch {
        throw Error("Cannot remove quality hooks from " + rel + ": it is not valid JSON. No files written.");
      }
      const data = unmergeHooks(user);
      if (data === user) continue;
      if (!Object.keys(data).length && manifest.createdSettings?.includes(rel))
        actions.push({ type: "remove", rel, path });
      else actions.push({ type: "settings-unmerge", rel, path, data: JSON.stringify(data, null, 2) + "\n", old });
    }
  }

  // Folders outside the install folder (the Codex prompts folder) that this
  // install creates, so uninstall can remove them again once they are empty.
  const createdDirs = new Set(manifest?.createdDirs ?? []);
  if (actions.some((a) => a.type === "add" && a.rel.startsWith(".codex/prompts/") && !a.path.startsWith(root + sep)))
    for (const [rel, dir] of codexFolders())
      if (!existsSync(dir)) createdDirs.add(rel);

  const next = {
    name: "banger-ui",
    version: B.version,
    scope: global ? "global" : "project",
    kitOnly: !!kitOnly,
    strict: !!strict,
    tools,
    installedAt: manifest?.installedAt ?? new Date().toISOString(),
    files,
    pointers,
    settings: strict ? [...new Set([...(manifest?.settings ?? []), ...settings])] : [],
    createdSettings: strict ? createdSettings : [],
    ...(createdDirs.size && { createdDirs: [...createdDirs] }),
    pending,
  };
  return { actions, manifest: next };
}

const comparable = (manifest) => manifest && JSON.stringify({ ...manifest, installedAt: 0, updatedAt: 0 });

function apply(root, actions, manifest, previous) {
  const writes = actions.filter((a) =>
    ["add", "update", "conflict", "pointer", "settings", "settings-unmerge"].includes(a.type),
  );
  for (const action of writes) writeFile(action.path, action.data, action.old);
  for (const action of actions.filter((a) => a.type === "remove")) {
    rmSync(action.path, { force: true });
    prune(root, action.path);
  }
  if (writes.length || actions.some((a) => a.type === "remove") || comparable(manifest) !== comparable(previous)) {
    const path = safePath(root, MANIFEST);
    writeFile(
      path,
      JSON.stringify({ ...manifest, updatedAt: new Date().toISOString() }, null, 2) + "\n",
      readText(path),
    );
  }
}

function summarise(actions, verbose) {
  const of = (type) => actions.filter((a) => a.type === type);
  const lines = [];
  const add = of("add"), update = of("update"), remove = of("remove").filter((a) => !a.quiet);
  const describe = (list) => {
    const kit = list.filter((a) => a.rel.startsWith(KIT)).length;
    const roles = list.filter((a) => /\/agents\//.test(a.rel) && !a.rel.startsWith(KIT)).length;
    const commands = list.filter((a) => /^\.[a-z]+\/(commands|prompts)\//.test(a.rel)).length;
    return [
      list.some((a) => a.rel === CLAUDE_SKILL) && "the Claude Code skill entry",
      kit && plural(kit, "kit file"),
      roles && plural(roles, "role file"),
      commands && plural(commands, "command file"),
    ]
      .filter(Boolean)
      .join(", ");
  };
  if (add.length) lines.push("  Add " + describe(add));
  if (update.length) lines.push("  Update " + describe(update));
  if (remove.length) lines.push("  Remove " + plural(remove.length, "old Banger file"));
  if (verbose)
    for (const a of [...add, ...update, ...remove])
      lines.push("    " + a.type + " " + a.rel);
  for (const a of of("pointer")) lines.push((a.old === null ? "  Add pointer " : "  Update pointer ") + a.rel);
  for (const a of of("settings")) lines.push("  Merge quality hooks into " + a.rel);
  for (const a of of("settings-unmerge")) lines.push("  Remove Banger hooks from " + a.rel);
  for (const a of of("conflict"))
    lines.push("  Kept your edits: " + a.rel + "  (new version saved as " + a.rel + NEW + ")");
  for (const a of of("kept"))
    lines.push("  Kept your edits: " + a.rel + "  (no longer part of Banger; delete it when you are done)");
  for (const a of of("pointer-conflict"))
    lines.push("  Skipped " + a.rel + ": its Banger block was edited. Remove the block and run again to refresh it.");
  for (const a of of("settings-conflict"))
    lines.push("  Skipped " + a.rel + ": it is not valid JSON, so the hooks were not merged.");
  const customised = of("customised");
  if (customised.length) {
    lines.push("  " + plural(customised.length, "file") + " you edited " + (customised.length === 1 ? "is" : "are") + " unchanged upstream and kept.");
    if (verbose) for (const a of customised) lines.push("    kept " + a.rel);
  }
  return lines;
}

function legacyLeftovers(B, root) {
  const current = allTargets(B);
  const result = { removable: [], edited: [] };
  for (const [rel, hashes] of Object.entries(B.legacy)) {
    if (rel in current) continue;
    let path;
    try {
      path = safePath(root, rel);
    } catch {
      continue;
    }
    const text = readText(path);
    if (text === null) continue;
    (hashes.includes(sha(text)) ? result.removable : result.edited).push({ rel, path });
  }
  return result;
}

const newer = (a, b) => {
  const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  return false;
};

async function latestVersion() {
  if (process.env.BANGER_NO_UPDATE_CHECK) return null;
  try {
    const response = await fetch("https://registry.npmjs.org/banger-ui/latest", {
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) return null;
    const { version } = await response.json();
    return /^\d+\.\d+\.\d+$/.test(version) ? version : null;
  } catch {
    return null;
  }
}

function installCommand(version, sub = "") {
  return "npx banger-ui@" + version + (sub ? " " + sub : "");
}

async function doctor(B, options, cli) {
  const home = realpathSync(homedir());
  const roots = [];
  if (options.global) roots.push({ root: home, global: true });
  else if (options.cwd !== undefined) roots.push({ root: projectFolder(options.cwd, home), global: false });
  else {
    const cwd = realpathSync(process.cwd());
    if (cwd !== home && cwd !== dirname(cwd)) roots.push({ root: cwd, global: false });
    roots.push({ root: home, global: true });
  }
  console.log("\nBanger UI " + B.version + "  ·  Doctor");
  let installs = 0;
  let problems = 0;
  for (const { root, global } of roots) {
    const manifest = readManifest(root);
    const label = global ? "Global (" + root + ")" : "Project (" + root + ")";
    const installed = isInstalled(root);
    console.log("\n" + label + ":");
    if (!installed) console.log("  Banger is not installed here.");
    else {
      installs++;
      const version = manifest?.version ?? "3.x or older (no manifest)";
      console.log("  Installed version: " + version + (manifest?.strict ? " · quality hooks on (--strict)" : ""));
      const tools = manifest?.tools ?? detectTools(root, global);
      const { actions } = plan(B, {
        root,
        global,
        home,
        tools,
        kitOnly: manifest?.kitOnly ?? false,
        strict: manifest?.strict ?? false,
        manifest,
      });
      const of = (type) => actions.filter((a) => a.type === type);
      const missing = of("add"), outdated = of("update"), conflicts = of("conflict");
      const kitMissing = missing.filter((a) => a.rel.startsWith(KIT));
      console.log(
        "  Files: " +
          (kitMissing.length ? plural(kitMissing.length, "file") + " missing" : "complete") +
          (outdated.length ? " · " + plural(outdated.length, "file") + " from an older version" : "") +
          (of("customised").length + conflicts.length ? " · " + plural(of("customised").length + conflicts.length, "file") + " edited by you" : ""),
      );
      if (missing.length || outdated.length || conflicts.length || of("remove").length || of("pointer").length) {
        problems++;
        console.log("  Run `" + (cli ? "banger update" : installCommand(B.version, "update")) + "` to bring it up to date.");
      }
      for (const tool of Object.keys(TOOLS)) {
        const roles = Object.keys(B.files).filter((r) => r.startsWith("." + tool + "/agents/"));
        const commands = Object.keys(B.files).filter((r) => new RegExp("^\\." + tool + "/(commands|prompts)/").test(r));
        const count = (list) => list.filter((r) => existsSync(locate(root, r, global))).length;
        const rule = ruleFiles(global, Object.keys(TOOLS)).find(([, t]) => t === tool)[0];
        const pointer = (readText(locate(root, rule, global)) ?? "").includes("<!-- banger-ui:v2 -->");
        const parts = [
          (pointer ? "pointer in " : "no pointer in ") + rule,
          "roles " + count(roles) + "/" + roles.length,
        ];
        if (commands.length)
          parts.push(
            "commands " + count(commands) + "/" + commands.length,
          );
        if (manifest?.strict) {
          const settings = Object.keys(B.settings).find((r) => toolOf(r) === tool);
          if (settings)
            parts.push(
              (readText(locate(root, settings, global)) ?? "").includes("banger-ui/.ui-hooks/")
                ? "hooks merged"
                : "hooks missing",
            );
        }
        parts.push(onPath(BINARIES[tool]) ? "installed on PATH" : "not on PATH");
        console.log("  " + TOOLS[tool] + ": " + parts.join(" · "));
      }
      const other = detectOtherTools(root, global);
      if (other.length)
        console.log("  Other tools found: " + other.map(({ name }) => name).join(", ") + ". " +
          (global ? "Open a project with Banger's AGENTS.md or invoke the shared skill." :
            "Use the AGENTS.md pointer and shared skill; no native roles or commands installed."));
      if (manifest?.strict) {
        // Hooks fail open, so a broken hook is silent in the agent. This is the only place it shows.
        const scripts = [
          ...new Set(
            Object.keys(B.settings)
              .filter((r) => tools.includes(toolOf(r)))
              .flatMap((r) => hookScripts(root, readText(resolve(root, r)))),
          ),
        ];
        const lost = scripts.filter((p) => !existsSync(p));
        const node = onPath("node");
        console.log(
          "  Strict hooks: " +
            (node ? "node on PATH" : "node not on PATH (the hooks can't run)") +
            " · " +
            (!scripts.length
              ? "no hook commands found"
              : lost.length
                ? "hook script not found: " + lost.join(", ")
                : "hook script found (" + scripts.map((p) => p.replaceAll("\\", "/")).join(", ") + ")"),
        );
        if (!node || lost.length || !scripts.length) {
          problems++;
          console.log("    Hooks fail open: until this is fixed they let every action through without checking it.");
        }
      }
      console.log(
        "  Grok Build: no native Banger files (its agent folders are not verified); uses the AGENTS.md pointer if it reads one · " +
          (onPath("grok") ? "installed on PATH" : "not on PATH"),
      );
      const pendingFiles = Object.keys(manifest?.pending ?? {}).filter((r) => existsSync(locate(root, r + NEW, global)));
      if (pendingFiles.length) {
        console.log("  New versions waiting for your review (compare, merge, then delete the .banger-new file):");
        for (const rel of pendingFiles) console.log("    " + rel + NEW);
      }
    }
    const leftovers = legacyLeftovers(B, root);
    const legacyPointers = ruleFiles(global, Object.keys(TOOLS))
      .map(([rel]) => rel)
      .filter((rel) => (readText(resolve(root, rel)) ?? "").includes("<!-- banger-ui:v1 -->"));
    if (leftovers.removable.length || leftovers.edited.length || legacyPointers.length) {
      console.log("  Leftovers from Banger v1–v3:");
      if (leftovers.removable.length) {
        const dirs = [...new Set(leftovers.removable.map(({ rel }) => rel.split("/").slice(0, rel.startsWith(".") && !rel.startsWith(".banger/") ? 2 : 1).join("/") + "/"))];
        console.log("    " + plural(leftovers.removable.length, "unchanged file") + " in " + dirs.slice(0, 6).join(", ") + (dirs.length > 6 ? ", …" : ""));
        if (options.verbose) for (const { rel } of leftovers.removable) console.log("      " + rel);
      }
      for (const { rel } of leftovers.edited) console.log("    Edited, kept: " + rel);
      for (const rel of legacyPointers) console.log("    Old v1 pointer in " + rel + " (an update replaces it)");
      if (leftovers.removable.length) {
        const preview = options.preview || options["dry-run"] || (!cli && !options.apply);
        if (options.yes && !preview) {
          for (const { path } of leftovers.removable) {
            rmSync(path, { force: true });
            prune(root, path);
          }
          console.log("    Removed " + plural(leftovers.removable.length, "unchanged leftover file") + ".");
        } else {
          problems++;
          console.log("    Remove the unchanged ones with `" + (cli ? "banger doctor --yes" : "node banger.mjs doctor --yes --apply") + (global ? " --global" : "") + "`.");
        }
      }
    }
  }
  const latest = await latestVersion();
  if (latest && newer(latest, B.version))
    console.log("\nBanger " + latest + " is available. Run `" + installCommand(latest, "update") + "`.");
  else if (latest) console.log("\nThis is the latest version (" + B.version + ").");
  if (!installs) {
    console.log("\nInstall Banger with `" + installCommand(B.version) + "`.");
    process.exitCode = 1;
  } else if (problems && options.check) process.exitCode = 1;
}

async function uninstall(B, target, options, cli) {
  const { root, global } = target;
  const preview = options.preview || options["dry-run"] || (!cli && !options.apply);
  const manifest = readManifest(root);
  const candidates = new Set(manifest ? Object.keys(manifest.files) : []);
  if (!manifest) {
    for (const rel of Object.keys(allTargets(B))) candidates.add(rel);
    for (const rel of Object.keys(B.legacy)) if (rel.startsWith(KIT)) candidates.add(rel);
  }
  const remove = [];
  const kept = [];
  const sharedPrompts = !global && isInstalled(target.home);
  for (const rel of candidates) {
    // Codex prompts are shared with the global install; leave them to it.
    if (sharedPrompts && rel.startsWith(".codex/prompts/")) continue;
    const path = locate(root, rel, global);
    const text = readText(path);
    if (text === null) continue;
    const known = knownHashes(B, manifest, rel);
    if (allTargets(B)[rel] !== undefined) known.push(sha(allTargets(B)[rel]));
    (known.includes(sha(text)) ? remove : kept).push({ rel, path });
  }
  for (const rel of Object.keys(manifest?.pending ?? {})) {
    const path = locate(root, rel + NEW, global);
    if (existsSync(path)) remove.push({ rel: rel + NEW, path });
  }
  const writes = [];
  const deletes = [];
  for (const [rel] of ruleFiles(global, Object.keys(TOOLS))) {
    const path = locate(root, rel, global);
    const old = readText(path);
    if (old === null || !old.includes("<!-- banger-ui:")) continue;
    const data = stripPointer(old);
    if (data === null) kept.push({ rel, note: "its Banger block was edited; remove it by hand" });
    else if (!data.trim()) deletes.push({ rel, path });
    else writes.push({ rel, path, data, old, label: "Remove the Banger block from " });
  }
  for (const rel of Object.keys(B.settings)) {
    const path = locate(root, rel, global);
    const old = readText(path);
    if (old === null) continue;
    let user;
    try {
      user = JSON.parse(old);
    } catch {
      continue;
    }
    const data = unmergeHooks(user);
    if (data === user) continue;
    if (!Object.keys(data).length && manifest?.createdSettings?.includes(rel)) deletes.push({ rel, path });
    else writes.push({ rel, path, data: JSON.stringify(data, null, 2) + "\n", old, label: "Remove Banger hooks from " });
  }
  const manifestPath = safePath(root, MANIFEST);
  if (existsSync(manifestPath)) deletes.push({ rel: MANIFEST, path: manifestPath, quiet: true });

  console.log("\nBanger UI " + B.version + "  ·  " + (preview ? "Uninstall preview" : "Uninstall"));
  console.log(global ? "This device:" : "Project:", root);
  if (remove.length) console.log("  Remove " + plural(remove.length, "Banger file"));
  if (options.verbose) for (const { rel } of remove) console.log("    remove " + rel);
  for (const w of writes) console.log("  " + w.label + w.rel);
  for (const d of deletes.filter((d) => !d.quiet)) console.log("  Delete " + d.rel + " (only Banger content was left)");
  if (kept.length) {
    console.log("  Kept because you edited them:");
    for (const k of kept) console.log("    " + k.rel + (k.note ? " (" + k.note + ")" : ""));
  }
  if (preview) {
    console.log(cli ? "Preview only. Remove --dry-run to uninstall." : "Preview only. Repeat with --apply to uninstall.");
    return;
  }
  for (const w of writes) writeFile(w.path, w.data, w.old);
  for (const item of [...remove, ...deletes]) {
    rmSync(item.path, { force: true });
    prune(root, item.path);
  }
  for (const [rel, dir] of sharedPrompts ? [] : codexFolders()) {
    if (!manifest?.createdDirs?.includes(rel)) continue;
    try {
      rmdirSync(dir); // fails, and keeps the folder, unless it is empty
    } catch {}
  }
  console.log(
    kept.length
      ? "Banger removed. The files listed above were kept."
      : "Banger removed.",
  );
}

async function main(B, cli = false) {
  if (process.argv[2] === "score") return scoreCommand(B, process.argv.slice(3));
  if (process.argv[2] === "report") return scoreHistory(B, process.argv.slice(3));
  if (process.argv[2] === "card") return scoreCard(B, process.argv.slice(3));
  if (process.argv[2] === "check") return checkUrl(process.argv.slice(3));
  const flag = { type: "boolean" };
  const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { ...flag, short: "h" },
      version: { ...flag, short: "v" },
      global: flag,
      cwd: { type: "string" },
      preview: flag,
      "dry-run": flag,
      check: flag,
      verbose: flag,
      "kit-only": flag,
      strict: flag,
      "no-strict": flag,
      yes: { ...flag, short: "y" },
      ...(!cli && { apply: flag }),
    },
  });
  if (options.version) return console.log("Banger UI " + B.version);
  const run = cli ? "banger" : "node banger.mjs";
  if (options.help) {
    console.log(
      [
        "Banger UI " + B.version + "  ·  Install once, then ask for UI in your own words.",
        "",
        "Usage: " + run + " [command] [options]",
        cli
          ? "  install            Install in the current project (default)"
          : "  install            Preview an install (default). Add --apply to write files.",
        "  update             Update an existing install; keeps files you edited",
        "  uninstall          Remove Banger files you have not edited and the pointer blocks",
        "  doctor             Show installs, versions, tool status and old files",
        "  score <url|dir>    Prepare a review, then score it (see score --help)",
        "  report [dir]       Show scores and the trend per page under evidence/ or a chosen folder",
        "  card <dir>         Make a shareable SVG from a scored review (see card --help)",
        "  check <url>        Capture screenshots and run browser checks (see check --help)",
        "",
        "  --global           All projects for this user on this device",
        "  --cwd <folder>     Choose an existing project from anywhere",
        "  --kit-only         Leave AGENTS.md, CLAUDE.md and GEMINI.md alone (roles, commands and skill entries still install)",
        "  --strict           Also install the optional quality hooks (merged into tool settings)",
        "  --no-strict        Remove installed quality hooks on update",
        "  --dry-run          Show changes without writing (also --preview)",
        "  --yes              With doctor: remove unchanged files left by Banger v1–v3",
        "  --verbose          List every changed file",
        ...(cli ? [] : ["  --apply            Write the changes"]),
        "  -v, --version      Print the version",
        "  -h, --help         Show this help",
        "",
        "Roles and commands are installed for Claude Code, Codex and Gemini CLI.",
        "Other tools that read AGENTS.md (including Grok Build) get the pointer only.",
      ].join("\n"),
    );
    return;
  }
  const commands = ["install", "update", "uninstall", "doctor"];
  let command = positionals[0] ?? (options.check ? "doctor" : "install");
  if (positionals.length > 1 || !commands.includes(command))
    throw Error(
      "Unknown command '" + positionals.join(" ") + "'. Use one of: " + commands.join(", ") + ".",
    );
  if (options.global && options.cwd !== undefined)
    throw Error("Choose either --cwd or --global.");
  if (options.strict && options["no-strict"])
    throw Error("Choose either --strict or --no-strict.");
  const preview = options.preview || options["dry-run"];
  if (!cli && options.apply && preview)
    throw Error("Choose either --apply or --dry-run.");
  if (command === "doctor") return doctor(B, options, cli);
  const target = await destination(options, command);
  if (!target) return console.log("Cancelled. No files written.");
  if (command === "uninstall") return uninstall(B, target, options, cli);

  const { root, global, home } = target;
  const manifest = readManifest(root);
  const updating = command === "update";
  const strict = options["no-strict"] ? false : !!options.strict || !!manifest?.strict;
  const kitOnly = updating && !options["kit-only"] ? !!manifest?.kitOnly : !!options["kit-only"];
  const tools = detectTools(root, global);
  const writing = !preview && (cli || options.apply);
  const { actions, manifest: next } = plan(B, { root, global, home, tools, kitOnly, strict, manifest });

  console.log(
    "\nBanger UI " + B.version + "  ·  " + (writing ? (updating ? "Update" : "Install") : "Preview"),
  );
  console.log(global ? "This device:" : "Project:", root);
  console.log("Entry point:", resolve(root, KIT, "SKILL.md"));
  if (manifest && manifest.version !== B.version)
    console.log("Installed version:", manifest.version);
  else if (!manifest && isInstalled(root))
    console.log("Found an install without a manifest (Banger 3 or older). Files you have not edited will be updated.");
  if (global && tools.length < 3)
    console.log("Tools found:", tools.map((t) => TOOLS[t]).join(", "));
  const other = detectOtherTools(root, global);
  if (other.length)
    console.log("Other tools found:", other.map(({ name }) => name).join(", "));
  if (!global && other.length && !kitOnly)
    console.log("  Cursor, Copilot, Windsurf and OpenCode use the AGENTS.md pointer and shared skill. No native roles or commands are installed for them.");
  for (const line of summarise(actions, options.verbose)) console.log(line);
  if (!global && actions.some((a) => ["add", "update"].includes(a.type) && a.rel.startsWith(".codex/prompts/")))
    console.log("  Codex prompts go to " + join(codexHome(), "prompts") + " (Codex reads prompts only there)");
  const leftovers = legacyLeftovers(B, root);
  if (leftovers.removable.length + leftovers.edited.length)
    console.log(
      "Found " +
        plural(leftovers.removable.length + leftovers.edited.length, "file") +
        " from Banger v1–v3. Run `" +
        (cli ? "banger doctor" : run + " doctor") +
        (global ? " --global" : "") +
        "` to review and remove them.",
    );
  if (!writing) {
    console.log(
      cli ? "Preview only. Remove --dry-run to " + (updating ? "update." : "install.") : "Preview only. Repeat with --apply to install.",
    );
    return;
  }
  const changed = actions.filter((a) => !["same", "customised", "kept", "pointer-conflict", "settings-conflict"].includes(a.type));
  apply(root, actions, next, manifest);
  const conflicts = actions.filter((a) => a.type === "conflict").length;
  console.log(
    changed.length
      ? (updating || manifest ? "Banger updated." : "Banger installed.") + " " + plural(changed.length, "change") + "."
      : "Banger is already up to date.",
  );
  if (conflicts)
    console.log(
      "Review the " + plural(conflicts, ".banger-new file") + " above: merge what you want, then delete them.",
    );
  if (strict && tools.includes("codex"))
    console.log("Codex asks you to trust project hooks once: run /hooks in Codex and approve them.");
  if (changed.length)
    console.log("Start a fresh session and try “Use Banger to improve the home page.”");
  if (kitOnly)
    console.log("Kit only: no pointer blocks were added. If your tool does not find the skill, point it to the entry point above.");
}

function reportError(error) {
  console.error("Banger:", error.message);
  if (error.code?.startsWith("ERR_PARSE_ARGS"))
    console.error("Run with --help to see supported options.");
  process.exitCode = ["check", "score", "report", "card"].includes(process.argv[2]) ? 2 : 1;
}
