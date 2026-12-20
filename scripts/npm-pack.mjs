// Pack and smoke test the CLI for npm without contacting the registry.
// Run after scripts/assets.mjs: node scripts/npm-pack.mjs --out <dir>
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values: options } = parseArgs({ options: { out: { type: "string" } } });
if (!options.out) throw Error("Pass --out <dir>.");
const out = resolve(options.out);
const stage = mkdtempSync(join(tmpdir(), "banger-npm-"));
const cache = join(stage, "cache");
const pkg = join(stage, "package");
const install = join(stage, "install");
const env = { ...process.env, npm_config_cache: cache };
const run = (command, args, cwd = stage) =>
  execFileSync(command, args, { cwd, env, encoding: "utf8", maxBuffer: 1 << 26 });

try {
  mkdirSync(pkg);
  mkdirSync(out, { recursive: true });
  for (const file of ["banger.mjs", "package.json"])
    copyFileSync(join(".cli", file), join(pkg, file));
  for (const file of ["README.md", "LICENSE"])
    copyFileSync(file, join(pkg, file));

  const manifest = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));
  assert.equal(manifest.private, undefined);
  assert.equal(manifest.name, "banger-ui");
  assert.equal(manifest.bin?.banger, "banger.mjs");
  const packed = JSON.parse(run("npm", ["pack", pkg, "--json", "--pack-destination", out, "--offline", "--ignore-scripts"]));
  assert.equal(packed.length, 1);
  const [{ filename, files }] = packed;
  assert.deepEqual(files.map(({ path }) => path).sort(), ["LICENSE", "README.md", "banger.mjs", "package.json"].sort());
  const tarball = join(out, filename);
  run("npm", ["install", "--prefix", install, "--offline", "--ignore-scripts", "--no-audit", "--no-fund", tarball]);
  const actual = run(join(install, "node_modules", ".bin", "banger"), ["--version"]);
  assert.match(actual, new RegExp(`Banger UI ${manifest.version.replaceAll(".", "\\.")}`));
  console.log(`Packed and smoke tested ${tarball}`);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
