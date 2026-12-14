import {
  existsSync,
  statSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  renameSync,
  rmSync,
  lstatSync,
  realpathSync,
} from "node:fs";
import { parseArgs } from "node:util";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { resolve, dirname, relative, sep } from "node:path";

import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";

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

async function destination(options) {
  const home = realpathSync(homedir());
  if (options.global) return { root: home, global: true };
  if (options.cwd !== undefined)
    return { root: projectFolder(options.cwd, home), global: false };
  const root = realpathSync(process.cwd());
  if (root !== home && root !== dirname(root)) return { root, global: false };
  if (!process.stdin.isTTY || !process.stdout.isTTY || options.check)
    throw Error(
      "Use --cwd <project> or add --global for this account. No files written.",
    );
  const choice = await chooseScope();
  if (choice === 2) return;
  if (choice === 0) return { root: home, global: true };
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
        return { root: projectFolder(input, home), global: false };
      } catch (error) {
        console.error(error.message);
      }
    }
  } finally {
    reader.close();
  }
}

function updatePointer(old, instructions, global) {
  const eol = old.includes("\r\n") ? "\r\n" : "\n";
  const block = instructions.trimEnd().replaceAll("\n", eol);
  const markers = old.match(/<!-- banger-ui:/g)?.length ?? 0;
  if (!markers) return (old ? old + eol + eol : "") + block + eol;
  if (markers !== 1) return null;
  if (old.includes(block)) return old;
  const legacy = [
    "<!-- banger-ui:v1 -->",
    "For UI work, use Banger. Read " +
      (global ? "~/" : "./") +
      ".banger/AGENTS.md and follow the ui-director skill. Respect the current project rules.",
    global
      ? "Read shared guides, templates, references and skills under ~/.banger/. Keep project outputs and learnings in the current workspace."
      : "Use the project templates, design-intel and ui-system-docs folders.",
    "Choose the design for the user, preserve existing product conventions, and verify changes in a browser. Report any unavailable tools or missing evidence.",
  ].join(eol);
  if (!(eol + old + eol).includes(eol + legacy + eol)) return null;
  return old.replace(legacy, block);
}

function writeChange({ path, data, old }) {
  mkdirSync(dirname(path), { recursive: true });
  if (old === null) {
    writeFileSync(path, data, { flag: "wx" });
  } else {
    const tmp = path + "." + randomUUID() + ".tmp";
    const stat = lstatSync(path);
    if (
      !stat.isFile() ||
      stat.nlink !== 1 ||
      readFileSync(path, "utf8") !== old
    )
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

async function install(files, pointer, cli = false) {
  const flag = { type: "boolean" };
  const { values: options } = parseArgs({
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
      ...(!cli && { apply: flag }),
    },
  });
  if (options.version) return console.log("Banger UI 3.0.0");
  if (options.help) {
    console.log(
      [
        "Banger UI  ·  Install once, then ask for UI in your own words.",
        cli
          ? "banger [options]     Install in the current project."
          : "node banger.mjs     Preview first. Add --apply to install.",
        "  --global           All projects for this user on this device",
        "  --cwd <folder>     Choose an existing project from anywhere",
        "  --kit-only         Skip provider instruction files",
        "  --preview          Show changes without writing (also --dry-run)",
        "  --verbose          List every changed file",
        "  --check            Verify the installation without writing",
        "  -v, --version      Print the installer version",
        "  -h, --help         Show this help",
      ].join("\n"),
    );
    return;
  }
  if (options.global && options.cwd !== undefined)
    throw Error("Choose either --cwd or --global.");
  const preview = options.preview || options["dry-run"];
  if ([options.apply, options.check, preview].filter(Boolean).length > 1)
    throw Error("Choose one of --apply, --preview or --check.");
  const apply = !options.check && !preview && (cli || options.apply);
  const target = await destination(options);
  if (!target) return console.log("Cancelled. No files written.");
  const { root, global } = target;
  const kit = ".agents/skills/banger-ui/";
  const instructions = global ? pointer.replace(kit, "~/" + kit) : pointer;
  const rules = options["kit-only"]
    ? []
    : global
      ? [".codex/AGENTS.md", ".claude/CLAUDE.md", ".gemini/GEMINI.md"]
      : ["AGENTS.md", "CLAUDE.md", "GEMINI.md"];
  console.log(
    "\nBanger UI  ·  " +
      (options.check ? "Verify" : apply ? "Install" : "Preview"),
  );
  console.log(global ? "This device:" : "Project:", root);
  console.log("Entry point:", resolve(root, kit, "SKILL.md"));
  const changes = [];
  for (const name of [...Object.keys(files), ...rules]) {
    const path = resolve(root, name);
    const rel = relative(root, path);
    if (rel.startsWith("..") || resolve(root, rel) !== path)
      throw Error("Invalid destination");
    let current = root;
    for (const part of rel.split(sep)) {
      current = resolve(current, part);
      const stat = lstatSync(current, { throwIfNoEntry: false });
      if (!stat) break;
      if (stat.isSymbolicLink()) throw Error("Refusing symlink " + current);
      if (
        current === path
          ? !stat.isFile() || stat.nlink !== 1
          : !stat.isDirectory()
      )
        throw Error("Unsafe file or directory: " + current);
    }
    const old = existsSync(path) ? readFileSync(path, "utf8") : null;
    const rule = rules.includes(name);
    const data = rule
      ? updatePointer(old ?? "", instructions, global)
      : files[name];
    if (old === data && data !== null) continue;
    if (data === null || (!rule && old !== null)) {
      console.error("Conflict, kept existing:", name);
      process.exitCode = 1;
      continue;
    }
    changes.push({ path, name, data, old, rule });
  }
  const additions = changes.filter((c) => !c.rule).length;
  console.log("Kit: 10 skills · 5 roles · templates and references");
  if (additions) console.log("  Add", additions, "files under", kit);
  for (const change of changes) {
    if (change.rule || options.verbose)
      console.log(change.old === null ? "  Add" : "  Update", change.name);
  }
  if (existsSync(resolve(root, ".banger/AGENTS.md")))
    console.log(
      "Older Banger files were left in place. Review them before removing any local changes.",
    );
  if (process.exitCode) {
    console.error("No files written. Review the conflicting files and retry.");
    return;
  }
  if (options.check) {
    if (changes.length) {
      process.exitCode = 1;
      console.error(
        "Incomplete installation. Rerun without --check to install missing files.",
      );
    } else
      console.log(
        "Banger verified. All kit files and requested pointers match.",
      );
    return;
  }
  if (!apply) {
    console.log(
      cli
        ? "Preview only. Remove --preview or --dry-run to install."
        : "Preview only. Repeat with --apply to install.",
    );
    return;
  }
  for (const change of changes) writeChange(change);
  console.log(
    changes.length ? "Banger installed." : "Banger is already installed.",
    "Verified",
    changes.length,
    "changes.",
  );
  console.log(
    "Start a fresh session and try “Use Banger to improve the home page.”",
  );
  if (!rules.length)
    console.log(
      "If your tool skips skills, point it to the entry point above.",
    );
}

function reportError(error) {
  console.error("Banger:", error.message);
  if (error.code?.startsWith("ERR_PARSE_ARGS"))
    console.error("Run with --help to see supported options.");
  process.exitCode = 1;
}
