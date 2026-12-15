// Build the Banger CLI release and print the git commands that publish it.
// Nothing here creates commits or tags: copy the printed commands to do that.
//
//   node scripts/release.mjs [--out <dir>] [--skip-tests]
//   node scripts/release.mjs --legacy    Refresh scripts/legacy-files.json from the cli-v* tags
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values: options } = parseArgs({
  options: {
    out: { type: "string" },
    "skip-tests": { type: "boolean" },
    legacy: { type: "boolean" },
  },
});
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const lf = (text) => text.replaceAll("\r\n", "\n");
const sha = (text) => createHash("sha256").update(lf(text)).digest("hex");

// The first JSON value in `text`, starting at `start`.
function jsonAt(text, start) {
  let depth = 0;
  let string = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (string) {
      if (c === "\\") i++;
      else if (c === '"') string = false;
    } else if (c === '"') string = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0)
      return JSON.parse(text.slice(start, i + 1));
  }
  throw Error("No JSON payload found");
}

// Every file an old release wrote, relative to the project root or home folder.
function legacyTargets(tag) {
  const source = git("show", tag + ":banger.mjs");
  const files = jsonAt(source, source.lastIndexOf("\ninstall(") + 9);
  if (Object.keys(files).some((name) => name.startsWith(".agents/skills/banger-ui/")))
    return files; // v3 layout: paths are already final
  const targets = {};
  for (const [name, data] of Object.entries(files)) {
    if (name === "AGENTS.md") targets[".banger/AGENTS.md"] = data;
    else if (name === "CLAUDE.md" || name.endsWith("settings.json")) continue;
    else {
      targets[name] = data; // project layout
      targets[".banger/" + name] = data; // global layout
    }
  }
  return targets;
}

if (options.legacy) {
  const tags = git("tag", "-l", "cli-v*").split("\n").filter(Boolean);
  const legacy = {};
  for (const tag of tags.sort())
    for (const [path, data] of Object.entries(legacyTargets(tag))) {
      const hash = sha(data);
      legacy[path] ??= [];
      if (!legacy[path].includes(hash)) legacy[path].push(hash);
    }
  const sorted = Object.fromEntries(
    Object.entries(legacy).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  writeFileSync(
    "scripts/legacy-files.json",
    JSON.stringify({ tags, files: sorted }, null, 1) + "\n",
  );
  console.log(
    "Wrote scripts/legacy-files.json:",
    Object.keys(sorted).length,
    "paths from",
    tags.join(", "),
  );
  process.exit(0);
}

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(version ?? ""))
  throw Error('Set "version" in package.json first.');
const major = version.split(".")[0];
const minor = version.split(".")[1];
const tag = "cli-v" + major + (minor !== "0" ? "." + minor : "");
const dirty = git("status", "--porcelain");
if (dirty)
  console.warn("Warning: the working tree has uncommitted changes.\n" + dirty);

execFileSync(process.execPath, ["scripts/assets.mjs"], { stdio: "inherit" });
if (!options["skip-tests"])
  execFileSync(process.execPath, ["scripts/test.mjs", "--no-build"], {
    stdio: "inherit",
  });

const out = resolve(
  options.out ?? mkdtempSync(join(tmpdir(), "banger-release-")),
);
mkdirSync(out, { recursive: true });
for (const file of ["banger.mjs", "package.json"])
  copyFileSync(join(".cli", file), join(out, file));
const files = ["banger.mjs", "package.json"];
if (existsSync("LICENSE")) {
  copyFileSync("LICENSE", join(out, "LICENSE"));
  files.push("LICENSE");
}
const built = readFileSync(join(out, "banger.mjs"));
if (built.includes("\r\n")) throw Error("The bundle contains CRLF line endings.");

const tags = git("tag", "-l", "cli-v*").split("\n").filter(Boolean);
const previous = tags
  .filter((t) => t !== tag)
  .sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)))
  .at(-1);
const posix = out.replaceAll("\\", "/");
const message = "Banger CLI " + version;
const lines = [
  "# Release " + version + " as " + tag + " (run from the repo root in Git Bash or a POSIX shell)",
  'export GIT_INDEX_FILE="' + posix + '/.release-index"',
  "git read-tree --empty",
  ...files.map(
    (file) =>
      "git update-index --add --cacheinfo " +
      (file === "banger.mjs" ? "100755" : "100644") +
      ',"$(git hash-object -w --no-filters "' +
      posix +
      "/" +
      file +
      '")",' +
      file,
  ),
  'tree="$(git write-tree)"',
  "unset GIT_INDEX_FILE",
  'commit="$(git commit-tree "$tree"' +
    (previous ? " -p " + previous : "") +
    ' -m "' +
    message +
    '")"',
  'git tag -a ' + tag + ' "$commit" -m "' + message + '"',
  "git push origin " + tag,
];
console.log("\nBuilt", files.join(", "), "in", out);
console.log("sha256 banger.mjs:", createHash("sha256").update(built).digest("hex"));
if (tags.includes(tag))
  console.log(
    "\nNote: " + tag + " already exists. Delete or choose a new major version before tagging.",
  );
console.log("\n" + lines.join("\n"));
console.log(
  "\nThen check: npx -y github:samanx10/banger#" + tag + " --version  (expect Banger UI " + version + ")",
);
