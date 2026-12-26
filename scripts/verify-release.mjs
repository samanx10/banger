// Run after deployment with node scripts/verify-release.mjs.
//   --package-only   Skip the website checks (the release workflow does not deploy it)
//   --retries <n>    Try the registry and npx checks again while a publish propagates
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";

const { values: options } = parseArgs({
  options: {
    "package-only": { type: "boolean" },
    retries: { type: "string", default: "0" },
  },
});
const retries = Number(options.retries);
assert.ok(Number.isInteger(retries) && retries >= 0, "--retries needs a whole number");

async function retry(check) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await check();
    } catch (error) {
      if (attempt >= retries) throw error;
      console.log("Not ready yet, trying again in 30 seconds: " + error.message.split("\n")[0]);
      await sleep(30000);
    }
  }
}

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
assert.match(version, /^\d+\.\d+\.\d+$/);
const spec = "banger-ui@" + version;
const origin = "https://lab.samanp.xyz";
async function request(path, status = 200, headers = {}) {
  const response = await fetch(new URL(path, origin), {
    headers,
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, status, path);
  return response;
}

// A group is a run of User-agent lines followed by its rules.
function robotGroups(text) {
  const groups = [];
  for (const line of text.split("\n").map(line => line.trim().toLowerCase())) {
    const agent = line.match(/^user-agent:\s*(.+)$/)?.[1];
    if (agent) {
      if (!groups.at(-1) || groups.at(-1).rules.length) groups.push({ agents: [], rules: [] });
      groups.at(-1).agents.push(agent);
    } else if (/^(allow|disallow):/.test(line)) {
      groups.at(-1)?.rules.push(line.replace(/:\s*/, ": "));
    }
  }
  return groups;
}

async function verifySite() {
  const home = await request("/");
  for (const name of ["content-security-policy", "strict-transport-security", "x-content-type-options"]) {
    assert.ok(home.headers.has(name), name);
  }
  const html = await home.text();
  const advertised = new Set(html.match(/banger-ui@\d+(?:\.\d+)*[\w-]*/g));
  assert.deepEqual([...advertised], [spec], "Landing page must advertise only " + spec);
  const asset = html.match(/\/_next\/static\/[^"\s]+\.css/)?.[0];
  assert.ok(asset, "Missing stylesheet");
  const stylesheet = await request(asset);
  assert.match(stylesheet.headers.get("cache-control"), /immutable/);
  await stylesheet.body.cancel();

  for (const path of ["/privacy/", "/changelog/", "/library/", "/changelog/rss.xml"]) {
    const page = await request(path);
    await page.body.cancel();
  }
  const missing = await request("/missing-release-check-page/", 404);
  await missing.body.cancel();
  const robots = await (await request("/robots.txt")).text();
  const groups = robotGroups(robots);
  for (const agent of ["claude-searchbot", "oai-searchbot", "chatgpt-user"]) {
    const rules = groups.filter(group => group.agents.includes(agent)).flatMap(group => group.rules);
    assert.ok(rules.includes("allow: /"), agent + " must be allowed in robots.txt");
    assert.ok(!rules.includes("disallow: /"), agent + " is blocked in robots.txt");
  }
  const video = await request("/setup.mp4", 206, { Range: "bytes=0-99" });
  assert.match(video.headers.get("content-range"), /^bytes 0-99\/\d+$/);
  assert.equal((await video.arrayBuffer()).byteLength, 100);
  console.log("Deployment passed");
}

async function verifyRegistry() {
  const response = await fetch("https://registry.npmjs.org/banger-ui", { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, "npm registry");
  assert.equal((await response.json())["dist-tags"].latest, version, "npm latest must match package.json");
}

function verifyPackage() {
  const home = mkdtempSync(join(tmpdir(), "banger-release-check-"));
  const cwd = join(home, "project");
  const env = {
    ...process.env,
    HOME: home,
    USERPROFILE: home,
    CODEX_HOME: join(home, ".codex"),
    CLAUDE_CONFIG_DIR: join(home, ".claude"),
    npm_config_cache: join(home, "cache"),
    npm_config_registry: "https://registry.npmjs.org/",
    npm_config_yes: "true",
    npm_config_ignore_scripts: "true",
    npm_config_fetch_retries: "1",
  };
  try {
    mkdirSync(cwd);
    const run = (...args) => execFileSync("npx", [spec, ...args], {
      cwd, env, encoding: "utf8", timeout: 60000, shell: process.platform === "win32",
    });
    assert.match(run(), /Banger installed/);
    assert.ok(existsSync(join(cwd, ".agents/skills/banger-ui/SKILL.md")), "SKILL.md was not installed");
    const doctor = run("doctor");
    assert.ok(doctor.includes("Installed version: " + version + "\n"), doctor);
    assert.match(doctor, /Files: complete/);
    assert.match(run("update"), /already up to date/);
    assert.match(run("uninstall"), /Banger removed/);
    assert.deepEqual(readdirSync(cwd), []);
    console.log(spec + " passed install, doctor, update and uninstall");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

await retry(verifyRegistry);
if (!options["package-only"]) await verifySite();
await retry(verifyPackage);
