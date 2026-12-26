// Build the Banger CLI release. --publish creates an immutable tag and GitHub Release.
//
//   node scripts/release.mjs [--out <dir>] [--skip-tests] [--publish]
//   node scripts/release.mjs --legacy    Refresh scripts/legacy-files.json from the cli-v* tags
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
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
    publish: { type: "boolean" },
  },
});
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const gh = (...args) =>
  execFileSync("gh", args, { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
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
  // From 3.1 onward the installed manifest supplies each previous hash.
  const tags = git("tag", "-l", "cli-v*").split("\n").filter(tag => /^cli-v[123]$/.test(tag));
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
const tag = "cli-v" + version;
const notes = lf(readFileSync("CHANGELOG.md", "utf8"))
  .split(/^## /m)
  .find(section => section.startsWith("[" + version + "]"))
  ?.split("\n").slice(1).join("\n").trim();
if (!notes) throw Error("Add release notes for " + version + " to CHANGELOG.md.");
if (options.publish && options["skip-tests"])
  throw Error("Publishing requires tests.");
if (options.publish) {
  git("fetch", "origin", "--tags");
  const oldTags = git("tag", "-l", "cli-v*").split("\n").filter(Boolean);
  for (const oldTag of oldTags) {
    const oldVersion = JSON.parse(git("show", `${oldTag}:package.json`)).version;
    if (oldTag !== tag && oldVersion === version)
      throw Error(`${version} was already published as ${oldTag}. Bump the patch version.`);
  }
}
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

const checksum = (file) => createHash("sha256").update(readFileSync(join(out, file))).digest("hex");
writeFileSync(join(out, "SHA256SUMS"), files.map((file) => `${checksum(file)}  ${file}`).join("\n") + "\n");
console.log("\nBuilt", files.join(", "), "in", out);
console.log(readFileSync(join(out, "SHA256SUMS"), "utf8"));
execFileSync(process.execPath, ["scripts/npm-pack.mjs", "--out", out], { stdio: "inherit" });
if (!options.publish) process.exit(0);

// Never move a published tag.
const remote = git("ls-remote", "--tags", "origin", "refs/tags/" + tag).split("\n").filter(Boolean);
const exists = remote.length > 0;
if (exists) {
  for (const file of files) {
    const published = execFileSync("git", ["show", `${tag}:${file}`]);
    if (!published.equals(readFileSync(join(out, file))))
      throw Error(`${tag} already exists with different ${file}. Bump the patch version.`);
  }
} else {
  if (git("tag", "-l", tag) === tag)
    throw Error(`${tag} exists locally but not on origin. Refusing to replace it.`);
  const index = join(out, ".release-index");
  const env = { ...process.env, GIT_INDEX_FILE: index };
  const indexed = (...args) => execFileSync("git", args, { encoding: "utf8", env }).trim();
  try {
    indexed("read-tree", "--empty");
    for (const file of files) {
      const hash = git("hash-object", "-w", "--no-filters", join(out, file));
      indexed("update-index", "--add", "--cacheinfo", file === "banger.mjs" ? "100755" : "100644", hash, file);
    }
    const tree = indexed("write-tree");
    const tags = git("tag", "-l", "cli-v*").split("\n").filter(Boolean);
    const previous = tags.filter((name) => /^cli-v\d+(?:\.\d+){0,2}$/.test(name))
      .sort((a, b) => {
        const x = a.slice(5).split(".").map(Number);
        const y = b.slice(5).split(".").map(Number);
        for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
        return 0;
      }).at(-1);
    const commit = git("commit-tree", tree, ...(previous ? ["-p", git("rev-parse", `${previous}^{commit}`)] : []), "-m", `Banger CLI ${version}`);
    git("tag", "-a", tag, commit, "-m", `Banger CLI ${version}`);
    git("push", "origin", `refs/tags/${tag}:refs/tags/${tag}`);
  } finally {
    rmSync(index, { force: true });
  }
}

const assets = [...files, "SHA256SUMS"].map((file) => join(out, file));
const release = spawnSync("gh", ["release", "view", tag, "--json", "tagName"], { encoding: "utf8" });
if (release.error) throw release.error;
if (release.status === 0) {
  const downloaded = mkdtempSync(join(tmpdir(), "banger-existing-release-"));
  try {
    gh("release", "download", tag, "--dir", downloaded);
    for (const file of [...files, "SHA256SUMS"])
      if (!existsSync(join(downloaded, file)) || !readFileSync(join(downloaded, file)).equals(readFileSync(join(out, file))))
        throw Error(`${tag} GitHub Release has missing or different ${file}. Refusing to overwrite it.`);
    console.log(`${tag} and its GitHub Release already match. Nothing to publish.`);
  } finally {
    rmSync(downloaded, { recursive: true, force: true });
  }
} else if (release.stderr.includes("release not found")) {
  gh("release", "create", tag, ...assets, "--title", `Banger CLI ${version}`, "--notes", `Install with ` + "`npx banger-ui@" + version + "`\n\n" + notes);
  console.log(`Published ${tag}.`);
} else {
  throw Error(`Could not inspect GitHub Release for ${tag}: ${release.stderr}`);
}
