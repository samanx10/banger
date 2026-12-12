import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  lstatSync,
  realpathSync,
} from "node:fs";
import { homedir } from "node:os";
import { resolve, dirname, relative, sep } from "node:path";

function install(files) {
  const args = process.argv.slice(2);
  if (args.some((a) => !["--global", "--apply"].includes(a)))
    throw Error("Use --global for this account and --apply to write changes.");
  const global = args.includes("--global"),
    apply = args.includes("--apply");
  const home = realpathSync(homedir()),
    root = global ? home : realpathSync(process.cwd());
  if (!global && (root === home || root === dirname(root)))
    throw Error("Open the project folder first.");
  const kit = global ? ".banger/" : "";
  const instructions = [
    "For UI work, use Banger. Read " +
      (global ? "~/.banger/" : "./.banger/") +
      "AGENTS.md and follow the ui-director skill. Respect the current project rules.",
    global
      ? "Read shared guides, templates, references and skills under ~/.banger/. Keep project outputs and learnings in the current workspace."
      : "Use the project templates, design-intel and ui-system-docs folders.",
    "Choose the design for the user, preserve existing product conventions, and verify changes in a browser. Report any unavailable tools or missing evidence.",
  ].join("\n");
  const targets = new Map();
  for (const [name, data] of Object.entries(files)) {
    if (name === "AGENTS.md") {
      targets.set(".banger/AGENTS.md", data);
      continue;
    }
    if (name === "CLAUDE.md" || name.endsWith("settings.json")) continue;
    targets.set(kit + name, data);
  }
  if (global) {
    for (const [name, data] of Object.entries(files)) {
      if (
        name.startsWith(".agents/skills/") ||
        name.startsWith(".claude/skills/")
      )
        targets.set(name, data);
    }
  }
  const rules = global
    ? [".codex/AGENTS.md", ".claude/CLAUDE.md", ".gemini/GEMINI.md"]
    : ["AGENTS.md", "CLAUDE.md", "GEMINI.md"];
  const marker = "<!-- banger-ui:v1 -->";
  const changes = [];
  for (const name of [...targets.keys(), ...rules]) {
    const path = resolve(root, name);
    const rel = relative(root, path);
    if (rel.startsWith("..") || resolve(root, rel) !== path)
      throw Error("Invalid destination");
    let current = root;
    for (const part of rel.split(sep)) {
      current = resolve(current, part);
      if (lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink())
        throw Error("Refusing symlink " + current);
    }
    const old = existsSync(path) ? readFileSync(path, "utf8") : null;
    const append = rules.includes(name);
    if (append && old?.includes(marker)) continue;
    const data = append
      ? (old ? "\n\n" : "") + marker + "\n" + instructions + "\n"
      : targets.get(name);
    if (!append && old !== null) {
      if (old !== data) {
        console.error("Conflict, kept existing:", name);
        process.exitCode = 1;
      }
      continue;
    }
    changes.push({ path, name, data, old, append });
  }
  console.log(root);
  for (const change of changes)
    console.log(change.old === null ? "Add" : "Append", change.name);
  if (process.exitCode) {
    console.error("No files written. Resolve conflicts first.");
    return;
  }
  if (!apply) {
    console.log("Preview only. Repeat with --apply to install.");
    return;
  }
  for (const { path, data, old } of changes) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data, { flag: old === null ? "wx" : "a" });
    if (readFileSync(path, "utf8") !== (old ?? "") + data)
      throw Error("Verification failed: " + path);
  }
  console.log(
    "Verified " +
      changes.length +
      " changes. Start a new session and ask your tool to locate ui-director.",
  );
}
