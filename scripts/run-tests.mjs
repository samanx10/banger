// Runs the repo's test suites in order and stops at the first failure.
// Needs a built site in out/ (run `pnpm build` first). If out/ is missing it builds once.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const run = (args, label) => {
  console.log("\n> " + label);
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.status !== 0) {
    console.error(label + " failed (exit " + result.status + ").");
    process.exit(result.status || 1);
  }
};

if (!existsSync("out/index.html") || !existsSync("out/kits")) {
  console.log("out/ is missing or incomplete, building the site first.");
  run(["scripts/assets.mjs"], "node scripts/assets.mjs");
  run(["node_modules/next/dist/bin/next", "build"], "next build");
}

const suites = [
  "scripts/test.mjs",
  "scripts/motion-test.mjs",
  "scripts/search-test.mjs",
  "scripts/action-test.mjs",
  "scripts/cards-test.mjs",
  // Added by the hooks work; skipped until that file exists.
  "scripts/hooks-test.mjs",
  "scripts/plugins.mjs",
];
for (const suite of suites) {
  if (!existsSync(suite)) {
    console.log("\n- skipping " + suite + " (not present)");
    continue;
  }
  run(suite === "scripts/plugins.mjs" ? [suite, "--check"] : [suite], "node " + suite);
}
console.log("\nAll test suites passed.");
