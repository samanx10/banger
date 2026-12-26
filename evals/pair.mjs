import { execFileSync } from "node:child_process";
import { createHash, randomInt } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { buildBundle, readVersion, renderCli } from "../scripts/assets.mjs";
import { launch } from "./launch.mjs";
import { summarize } from "./summary.mjs";

const root = resolve(import.meta.dirname, "..");
const variants = ["baseline", "banger"];
const widths = [320, 375, 768, 1280, 1440, 1920];
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const hash = (path) => sha(readFileSync(path));
const shuffled = () => (randomInt(2) ? [...variants] : [...variants].reverse());
const text = (value) => typeof value === "string" && value.trim().length > 0;
const briefs = read(join(import.meta.dirname, "briefs.json"));
const rubric = readFileSync(join(root, "docs/07_VISUAL_QA_AND_SCORING.md"), "utf8");
const categories = [...rubric.matchAll(/^\| \d+ \| (.+?) \| (\d+) \|$/gm)].map(([, name, weight]) => ({
  name,
  weight: Number(weight),
}));
if (categories.length !== 15 || categories.reduce((sum, row) => sum + row.weight, 0) !== 100)
  throw Error("Check the rubric before starting a new evaluation.");

function requireValid(valid, message) {
  if (!valid) throw Error(message);
}

// The first repetition keeps the brief ID, later ones add -r2, -r3 and so on.
const unitName = (id, repetition) => (repetition === 1 ? id : id + "-r" + repetition);

function prepare(out, { model, agent, budget, starter, brief, repeat: times = "1", launcher }) {
  requireValid([model, agent, budget].every(text), "Provide --model, --agent and --budget.");
  const repeat = Number(times);
  requireValid(Number.isInteger(repeat) && repeat > 0, "--repeat must be a positive whole number.");
  const selected = briefs.filter((row) => !brief || row.id === brief);
  requireValid(selected.length, "Unknown brief. Choose G1 through G6.");
  const source = starter && resolve(starter);
  const createdAt = new Date().toISOString();
  if (source) {
    const child = relative(source, out);
    requireValid(
      isAbsolute(child) || child === ".." || child.startsWith(".." + sep),
      "Keep the run outside the starter.",
    );
    requireValid(
      !readdirSync(source).some((name) =>
        /^(\.git|\.env.*|node_modules|\.banger.*|\.agents|\.claude|\.codex|\.gemini|AGENTS\.md|CLAUDE\.md|GEMINI\.md)$/.test(
          name,
        ),
      ),
      "Use a clean starter without credentials, dependencies, provider settings or agent instructions.",
    );
  }
  mkdirSync(out, { mode: 0o700 });
  const version = readVersion(root);
  const installer = renderCli(buildBundle({ kitDir: join(root, "agent-kit"), docsDir: join(root, "docs") }), {
    version,
  });
  const cli = join(out, "installer.mjs");
  writeFileSync(cli, installer);
  const plan = {
    schemaVersion: 1,
    model,
    agent,
    budget,
    version,
    installerSha256: sha(installer),
    rubricSha256: sha(rubric),
    createdAt,
    briefs: selected.map((row) => row.id),
    ...(repeat > 1 && { repeat }),
    ...(launcher && { launcher }),
  };
  write(join(out, "plan.json"), plan);
  writeFileSync(join(out, "rubric.md"), rubric);
  cpSync(join(import.meta.dirname, "USAGE.md"), join(out, "protocol.md"));
  const units = Array.from({ length: repeat }, (_, i) =>
    selected.map((row) => ({ row, unit: unitName(row.id, i + 1) })),
  ).flat();
  for (const { row, unit } of units) {
    const dir = join(out, unit);
    mkdirSync(dir);
    const order = shuffled();
    write(join(dir, "order.json"), order);
    for (const variant of order) {
      const arm = join(dir, variant);
      const project = join(arm, "project");
      mkdirSync(project, { recursive: true });
      if (source)
        cpSync(source, project, {
          recursive: true,
          filter: (path) => {
            requireValid(!lstatSync(path).isSymbolicLink(), "Starter cannot contain symbolic links.");
            return true;
          },
        });
      const home = join(arm, "home");
      mkdirSync(home);
      const config = join(arm, "config.txt");
      writeFileSync(
        config,
        JSON.stringify({ agent, model, budget, variant, version: variant === "banger" ? version : null }),
      );
      if (variant === "banger") {
        execFileSync(process.execPath, [cli, "install", "--cwd", project], {
          cwd: project,
          env: { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, ".codex") },
        });
        requireValid(
          existsSync(join(project, ".agents/skills/banger-ui/SKILL.md")),
          "Kit installation failed.",
        );
      }
      execFileSync(process.execPath, [
        join(import.meta.dirname, "run.mjs"),
        "prepare",
        row.id,
        "--out",
        join(arm, "evidence"),
        "--model",
        model,
        "--config",
        config,
      ]);
    }
    console.log(unit, order.join(" then "));
  }
}

function evidence(dir, variant, brief, plan) {
  const path = join(dir, variant, "evidence");
  const metadata = read(join(path, "metadata.json"));
  const checks = read(join(path, "automated-checks.json"));
  const prompt = brief.prompt + "\n";
  const config = read(join(path, "config.snapshot"));
  requireValid(
    metadata.configSha256 === hash(join(path, "config.snapshot")) &&
      config.agent === plan.agent &&
      config.model === plan.model &&
      config.budget === plan.budget &&
      config.variant === variant &&
      config.version === (variant === "banger" ? plan.version : null),
    "Mismatched build configuration.",
  );
  requireValid(
    metadata.briefId === brief.id &&
      checks.briefId === brief.id &&
      metadata.model === plan.model &&
      metadata.promptSha256 === sha(prompt) &&
      hash(join(path, "prompt.md")) === sha(prompt),
    "Mismatched brief or model.",
  );
  requireValid(
    checks.viewportChecks.map((row) => row.width).join() === widths.join() &&
      checks.viewportChecks.every((row) => typeof row.horizontalOverflow === "boolean"),
    "Incomplete viewport checks.",
  );
  const axe = read(join(path, "axe.json"));
  requireValid(axe.violations.length === checks.accessibility.violationCount, "Inconsistent axe report.");
  const summary = {
    overflowWidths: checks.viewportChecks.filter((row) => row.horizontalOverflow).map((row) => row.width),
    browserErrors: checks.browserErrors.length,
    violations: axe.violations.map(({ id, impact, nodes }) => ({ id, impact, affectedNodes: nodes.length })),
  };
  const screenshots = widths.map((width) => join(path, "screenshots", width + ".png"));
  requireValid(screenshots.every(file => existsSync(file) && lstatSync(file).isFile()), "Missing screenshots.");
  const browser = checks.browser;
  requireValid(text(browser), "Capture with the current runner to record the browser version.");
  return { summary, screenshots, browser, capturedAt: checks.capturedAt };
}

function packetHash(dir) {
  const files = [
    "brief.md",
    "rubric.md",
    "review.json",
    ...["A", "B"].flatMap((label) => [
      label + "/checks.json",
      ...widths.map((width) => label + "/" + width + ".png"),
    ]),
  ];
  return sha(JSON.stringify(files.map((file) => hash(join(dir, file)))));
}

const planHash = (plan) => sha(JSON.stringify(plan)).slice(0, 12);

function launched(dir, variant) {
  const path = join(dir, variant, "launch.json");
  requireValid(existsSync(path), "Both builds must finish through launch first.");
  return read(path);
}

function mask(dir, brief, plan) {
  if (plan.launcher)
    for (const variant of variants)
      requireValid(
        launched(dir, variant).flags.length === 0,
        "The " + variant + " build was flagged as contaminated. Exclude this pair and report it.",
      );
  const packet = join(dir, "review");
  const order = shuffled();
  const arms = order.map((variant) => evidence(dir, variant, brief, plan));
  requireValid(arms[0].browser === arms[1].browser, "Both captures must use the same browser version.");
  mkdirSync(packet);
  writeFileSync(join(packet, "brief.md"), brief.prompt + "\n");
  writeFileSync(
    join(packet, "rubric.md"),
    rubric.slice(rubric.indexOf("## Part C"), rubric.indexOf("## Part D")),
  );
  const template = { reviewer: "", independent: false, preference: "", rationale: "" };
  for (const [i, label] of ["A", "B"].entries()) {
    const arm = arms[i];
    const folder = join(packet, label);
    mkdirSync(folder);
    for (const file of arm.screenshots) cpSync(file, join(folder, basename(file)));
    write(join(folder, "checks.json"), arm.summary);
    template[label] = {
      taskCompleted: null,
      blockers: [],
      hardFails: [],
      rationale: "",
      scores: categories.map(({ name }) => ({ name, score: null, evidence: "" })),
    };
  }
  write(join(packet, "review.json"), template);
  write(join(dir, "mapping.json"), { order, packetSha256: packetHash(packet), planSha256: sha(JSON.stringify(plan)) });
  console.log("Share only " + packet + " with the reviewer.");
}

function score(review) {
  requireValid(
    typeof review.taskCompleted === "boolean" &&
      text(review.rationale) &&
      [review.blockers, review.hardFails].every((list) => Array.isArray(list) && list.every(text)),
    "Record task completion, blockers, hard failures and a rationale for each arm.",
  );
  requireValid(Array.isArray(review.scores) && review.scores.length === categories.length,
    "All 15 categories are required.");
  const total = categories.reduce((sum, { name, weight }, i) => {
    const row = review.scores[i];
    requireValid(
      row.name === name &&
        Number.isFinite(row.score) &&
        row.score >= 0 &&
        row.score <= 10 &&
        text(row.evidence),
      "Provide a 0 to 10 score and supporting evidence for " + name,
    );
    return sum + row.score * weight;
  }, 0);
  return Math.round(total) / 10;
}

function record(dir, brief, repetition, plan, reviewPath, resultsPath) {
  const packet = join(dir, "review");
  const mapping = read(join(dir, "mapping.json"));
  requireValid(mapping.packetSha256 === packetHash(packet), "Review packet changed after masking.");
  requireValid(mapping.planSha256 === sha(JSON.stringify(plan)), "Plan changed after masking.");
  requireValid(
    Array.isArray(mapping.order) &&
      mapping.order.length === 2 &&
      variants.every((variant) => mapping.order.includes(variant)),
    "Invalid review assignment.",
  );
  const review = read(reviewPath);
  requireValid(
    review.independent === true &&
      text(review.reviewer) &&
      text(review.rationale) &&
      ["A", "B", "tie"].includes(review.preference),
    "Require independent reviewer, preference and rationale.",
  );

  const pairId = unitName(brief.id + "-" + planHash(plan), repetition);

  const runs = ["A", "B"].map((label, index) => {
    const variant = mapping.order[index];
    const arm = evidence(dir, variant, brief, plan);
    const folder = join(packet, label);
    requireValid(
      JSON.stringify(arm.summary) === JSON.stringify(read(join(folder, "checks.json"))) &&
        arm.screenshots.every((file) => hash(file) === hash(join(folder, basename(file)))),
      "Capture differs from the review packet.",
    );
    const rating = review[label];
    requireValid(rating && typeof rating === "object", "Missing review for " + label);
    const value = score(rating);
    return {
      id: pairId + "-" + variant,
      pairId,
      briefId: brief.id,
      variant,
      builderModel: plan.model,
      agent: plan.agent,
      kitVersion: variant === "banger" ? plan.version : null,
      budget: plan.budget,
      capturedAt: arm.capturedAt,
      browser: arm.browser,
      criticModel: review.reviewer,
      firstRoundScore: value,
      finalScore: null,
      rounds: 1,
      hardFailsFirstRound: rating.hardFails.length,
      usabilityBlockers: rating.blockers.length,
      verdict: rating.taskCompleted ? "Task completed" : "Incomplete",
      preference: review.preference === "tie" ? "Tie" : review.preference === label ? "Preferred" : "Other",
      checks: arm.summary,
      ...(plan.repeat && { repetition }),
      ...(plan.launcher && { launch: launched(dir, variant) }),
      review: rating,
      preferenceRationale: review.rationale,
    };
  });
  const target = join(dir, "locked-review.json");
  const lock = resultsPath + ".lock";
  const temp = resultsPath + "." + process.pid + ".tmp";
  writeFileSync(lock, String(process.pid), { flag: "wx" });
  try {
    const results = existsSync(resultsPath) ? read(resultsPath) : { schemaVersion: 1, runs: [] };
    requireValid(
      results.schemaVersion === 1 &&
        Array.isArray(results.runs) &&
        results.runs.every((row) => text(row?.id)),
      "Invalid results file.",
    );
    requireValid(
      !results.runs.some((row) => variants.some((variant) => row.id === pairId + "-" + variant)),
      "This pair is already recorded.",
    );
    if (existsSync(target)) {
      requireValid(JSON.stringify(read(target)) === JSON.stringify(review), "Review already locked.");
    } else write(target, review);
    write(temp, { ...results, runs: [...results.runs, ...runs] });
    renameSync(temp, resultsPath);
  } finally {
    unlinkSync(lock);
  }
  console.log("Recorded " + pairId + " in " + resultsPath);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const fields = {
    prepare: ["out", "brief", "model", "agent", "budget", "starter", "repeat"],
    launch: ["out", "brief", "model", "budget", "starter", "repeat", "cli", "bin", "minutes", "auth-file"],
    mask: ["out", "brief"],
    record: ["out", "brief", "review", "results"],
    summary: ["out", "results"],
  };
  const switches = command === "launch" ? ["preflight-only", "no-capture", "no-sandbox"] : [];
  const { values } = parseArgs({
    args,
    options: Object.fromEntries([
      ...(fields[command] ?? []).map((key) => [key, { type: "string" }]),
      ...switches.map((key) => [key, { type: "boolean" }]),
    ]),
  });
  requireValid(values.out && Object.hasOwn(fields, command), "Use prepare, launch, mask, record or summary with --out DIR.");
  const out = resolve(values.out);
  if (command === "prepare") return prepare(out, values);
  if (command === "launch") return launch(values, prepare);
  const plan = read(join(out, "plan.json"));
  if (command === "summary") {
    requireValid(values.results, "Provide --results FILE.");
    return console.log(summarize(out, plan, planHash(plan), read(resolve(values.results))));
  }
  requireValid(
    plan.schemaVersion === 1 &&
      plan.installerSha256 === hash(join(out, "installer.mjs")) &&
      plan.rubricSha256 === hash(join(out, "rubric.md")),
    "Frozen plan or installer changed.",
  );
  const [, id, number = "1"] = values.brief?.match(/^(G\d)(?:-r([2-9]|[1-9]\d+))?$/) ?? [];
  const brief = briefs.find((row) => row.id === id);
  const repetition = Number(number);
  requireValid(
    brief && plan.briefs.includes(brief.id) && repetition <= (plan.repeat ?? 1) && plan.rubricSha256 === sha(rubric),
    "Choose a prepared --brief (such as G3 or G3-r2) and use the frozen rubric.",
  );
  const dir = join(out, values.brief);
  if (command === "mask") return mask(dir, brief, plan);
  requireValid(values.review && values.results, "Provide --review FILE and --results FILE.");
  record(dir, brief, repetition, plan, resolve(values.review), resolve(values.results));
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
