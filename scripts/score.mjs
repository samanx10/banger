import { inflateSync } from "node:zlib";

function scoreRubric(bundle) {
  const template = bundle.files[KIT + "templates/critic-report.md"];
  const rows = [...template.matchAll(/^\| (\d+) \| ([^|]+) \| (\d+) \|/gm)];
  const rubric = rows.map(([, , category, weight]) => ({
    category,
    weight: Number(weight),
  }));
  if (
    rubric.length !== 15 ||
    rubric.reduce((sum, row) => sum + row.weight, 0) !== 100
  )
    throw Error(
      "The critic rubric must have 15 categories totaling 100 points.",
    );
  return rubric;
}

function scoreRead(dir, name) {
  const file = join(dir, name);
  if (!lstatSync(file).isFile())
    throw Error("Expected a regular file: " + file);
  return readFileSync(file);
}

function scoreJson(dir, name) {
  try {
    return JSON.parse(scoreRead(dir, name));
  } catch (error) {
    if (error instanceof SyntaxError)
      throw Error(join(dir, name) + " is not valid JSON: " + error.message);
    throw error;
  }
}

// True for a complete 8-bit RGB or RGBA PNG whose pixel data matches its header.
function scorePng(image) {
  if (image.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return false;
  const data = [];
  let last = "";
  for (let at = 8; at + 12 <= image.length;) {
    const length = image.readUInt32BE(at);
    last = image.toString("ascii", at + 4, at + 8);
    if (last === "IDAT") data.push(image.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  if (last !== "IEND" || !data.length) return false;
  try {
    const channels = image[25] === 6 ? 4 : 3;
    const width = image.readUInt32BE(16);
    const height = image.readUInt32BE(20);
    return (
      height > 0 &&
      inflateSync(Buffer.concat(data)).length ===
        height * (width * channels + 1)
    );
  } catch {
    return false;
  }
}

// A full-page capture is taller than the viewport, and wider when the page overflows.
function scoreScreenshot(dir, shot, name, check, full) {
  if (shot?.screenshot !== name) return false;
  const image = scoreRead(dir, name);
  if (scoreHash(image) !== shot.sha256 || !scorePng(image)) return false;
  const width = image.readUInt32BE(16);
  const height = image.readUInt32BE(20);
  return full
    ? width >= check.width && height >= check.height
    : width === check.width && height === check.height;
}

const scoreHash = (data) => createHash("sha256").update(data).digest("hex");

function scoreTemplate(dir, rubric) {
  const review = {
    capture: scoreHash(scoreRead(dir, "checks.json")),
    tasks: [{ task: "", completed: null, notes: "" }],
    categories: rubric.map((row) => ({
      ...row,
      score: null,
      evidence: "",
      reason: "",
    })),
  };
  writeFileSync(
    join(dir, "review.json"),
    JSON.stringify(review, null, 2) + "\n",
    { flag: "wx" },
  );
  console.log(
    "Have a reviewer fill in " +
      join(dir, "review.json") +
      ", then run banger score " +
      dir,
  );
}

function scoreReview(dir, rubric) {
  const report = scoreJson(dir, "checks.json");
  if (
    report?.schemaVersion !== 1 ||
    !Number.isFinite(Date.parse(report.capturedAt)) ||
    report.checks?.length !== checkWidths.length ||
    !checkWidths.every((width, index) => report.checks[index]?.width === width)
  )
    throw Error("Expected all six viewports from banger check.");
  const review = scoreJson(dir, "review.json");
  if (review?.capture !== scoreHash(scoreRead(dir, "checks.json")))
    throw Error(
      "review.json was not written for this capture. Start from the template created with this evidence.",
    );
  const axe = scoreJson(dir, "axe.json");
  if (
    !Array.isArray(axe) ||
    axe.length !== checkWidths.length ||
    scoreHash(scoreRead(dir, "axe.json")) !== report.axeSha256
  )
    throw Error("Invalid or edited axe evidence.");
  const screenshots = new Set();
  let blocked = false;
  for (const [index, check] of report.checks.entries()) {
    const scan = axe[index];
    if (scan?.width !== check.width || !Array.isArray(scan.violations))
      throw Error("Missing axe evidence at " + check.width + "px.");
    if (scan.violations.some((v) => ["serious", "critical"].includes(v.impact)))
      blocked = true;
    const name = "page__" + check.width + ".png";
    const fullName = "page__" + check.width + "__full.png";
    if (
      !scoreScreenshot(dir, check, name, check, false) ||
      !scoreScreenshot(dir, check.fullPage, fullName, check, true) ||
      typeof check.horizontalOverflow !== "boolean" ||
      !Array.isArray(check.errors) ||
      !Array.isArray(check.blocking)
    )
      throw Error("Invalid browser evidence at " + check.width + "px.");
    screenshots.add(name).add(fullName);
    if (
      check.horizontalOverflow ||
      check.errors.length ||
      check.blocking.length
    )
      blocked = true;
  }
  const tasks = review.tasks;
  if (
    !Array.isArray(tasks) ||
    !tasks.length ||
    !tasks.every(
      (row) =>
        typeof row?.task === "string" &&
        row.task.trim() &&
        typeof row.completed === "boolean" &&
        typeof row.notes === "string" &&
        row.notes.trim(),
    )
  )
    throw Error(
      "List at least one task with its name, completed true or false, and notes on what happened.",
    );
  if (review.categories?.length !== rubric.length)
    throw Error("Review all 15 categories.");
  let points = 0;
  let lowest = 10;
  for (const [index, { category, weight }] of rubric.entries()) {
    const row = review.categories[index];
    if (
      row?.category !== category ||
      !Number.isInteger(row.score) ||
      row.score < 0 ||
      row.score > 10 ||
      !screenshots.has(row.evidence) ||
      typeof row.reason !== "string" ||
      !row.reason.trim()
    )
      throw Error(
        category +
          " needs a score from 0 to 10, a screenshot filename and a reason.",
      );
    points += weight * row.score;
    lowest = Math.min(lowest, row.score);
  }
  const total = points / 10;
  const failedTasks = tasks.filter((row) => !row.completed).length;
  return {
    capturedAt: report.capturedAt,
    reviewSha256: scoreHash(scoreRead(dir, "review.json")),
    total,
    lowest,
    failedTasks,
    blocked,
    meetsThreshold: !blocked && !failedTasks && lowest >= 6 && total >= 85,
  };
}

async function scoreCommand(bundle, args) {
  const help = [
    "Usage: banger score <url> [--out NEW_DIRECTORY] [--color-scheme light|dark]",
    "       banger score <evidence-directory>",
    "A URL captures evidence and writes a blank review.json. A directory scores the filled review.",
    "Exit 0: threshold met. Exit 1: browser blockers or below threshold. Exit 2: not scored.",
  ].join("\n");
  if (args.includes("--help") || args.includes("-h")) return console.log(help);
  if (!args.length) throw Error(help);
  const rubric = scoreRubric(bundle);
  if (args.some((arg) => /^https?:/i.test(arg)))
    return scoreTemplate(await checkUrl(args), rubric);
  if (args.length !== 1) throw Error(help);
  const dir = resolve(args[0]);
  if (!existsSync(join(dir, "checks.json")))
    throw Error(
      "No checks.json in " +
        dir +
        ". Pass an HTTP URL or a banger check folder.",
    );
  if (!existsSync(join(dir, "review.json"))) {
    scoreTemplate(dir, rubric);
    process.exitCode = 2;
    return;
  }
  if (existsSync(join(dir, "score.json")))
    throw Error(
      "This capture is already scored. Run banger score <url> again for a new revision.",
    );
  const result = scoreReview(dir, rubric);
  writeFileSync(
    join(dir, "score.json"),
    JSON.stringify(result, null, 2) + "\n",
    { flag: "wx" },
  );
  console.log(result.total + "/100 · lowest category " + result.lowest + "/10");
  console.log("Evidence captured " + result.capturedAt);
  if (result.blocked) console.log("Browser blockers remain. See checks.json.");
  if (result.failedTasks)
    console.log(
      result.failedTasks + " task(s) not completed. See review.json.",
    );
  if (!result.meetsThreshold) process.exitCode = 1;
  console.log(
    "This is the reviewer's judgement over local files. It is not proof on its own.",
  );
}

function scoredDirectories(dir) {
  if (existsSync(join(dir, "score.json"))) return [dir];
  return readdirSync(dir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        entry.name !== "node_modules" &&
        !entry.name.startsWith("."),
    )
    .flatMap((entry) => scoredDirectories(join(dir, entry.name)));
}

// Recomputes a saved score so an edited or stale score.json is never shown.
function scoreVerified(dir, rubric) {
  const cached = scoreJson(dir, "score.json");
  const score = scoreReview(dir, rubric);
  if (Object.keys(score).some((key) => cached?.[key] !== score[key]))
    throw Error("Stale or inconsistent score.");
  const { url, colorScheme } = scoreJson(dir, "checks.json");
  return {
    ...score,
    page: scoreText(url) + (colorScheme === "dark" ? " (dark)" : ""),
  };
}

// Evidence files are untrusted: drop control characters and lone surrogates.
const scoreText = (value) =>
  String(value ?? "unknown page").replace(/[\p{Cc}\p{Cs}\uFFFE\uFFFF]/gu, "");

const scoreDelta = (from, to) => {
  const delta = Math.round((to - from) * 10) / 10;
  return (delta > 0 ? "+" : "") + delta;
};

function scoreHistory(bundle, args) {
  const help = "Usage: banger report [evidence-directory]";
  if (args[0] === "--help" || args[0] === "-h") return console.log(help);
  if (args.length > 1) throw Error(help);
  const root = resolve(args[0] ?? "evidence");
  if (!args.length && !existsSync(root))
    return console.log("No scored reviews found in " + root);
  const rubric = scoreRubric(bundle);
  const history = [];
  const invalid = [];
  for (const dir of scoredDirectories(root)) {
    const name = relative(root, dir) || ".";
    try {
      history.push({ ...scoreVerified(dir, rubric), name });
    } catch (error) {
      invalid.push(name + ": " + error.message);
    }
  }
  history.sort((a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt));
  const pages = new Map();
  for (const row of history)
    pages.set(row.page, [...(pages.get(row.page) ?? []), row]);
  for (const [page, runs] of pages) {
    console.log(page);
    for (const [index, row] of runs.entries())
      console.log(
        "  " + row.capturedAt,
        row.name,
        row.total + "/100",
        row.meetsThreshold ? "threshold met" : "review needed",
        ...(index ? [scoreDelta(runs[index - 1].total, row.total)] : []),
      );
    const [first, last] = [runs[0].total, runs.at(-1).total];
    if (runs.length > 1)
      console.log(
        "  Trend: " + first + " to " + last + " (" + scoreDelta(first, last) +
          ") over " + runs.length + " runs",
      );
  }
  if (!history.length && !invalid.length)
    console.log("No scored reviews found in " + root);
  if (invalid.length) {
    for (const line of invalid) console.error("Invalid " + line);
    process.exitCode = 2;
  }
}

const scoreXml = (value) =>
  value.replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

const scoreClip = (value, length) => {
  const chars = [...value];
  return chars.length > length
    ? chars.slice(0, length - 3).join("") + "..."
    : value;
};

// A static image with no scripts, links or external fonts.
function scoreSvg(score, title) {
  const status = score.meetsThreshold
    ? "Review threshold met"
    : score.blocked
      ? "Browser blockers remain"
      : score.failedTasks
        ? score.failedTasks + " task(s) not completed"
        : "Below the review threshold";
  const line = (y, size, fill, text, weight = 400) =>
    '<text x="80" y="' + y + '" font-size="' + size + '" font-weight="' +
    weight + '" fill="' + fill + '">' + scoreXml(text) + "</text>";
  const label =
    "Banger UI review score " + score.total + " out of 100 for " + title +
    ". A reviewer's judgement.";
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="' +
      scoreXml(label) + '" font-family="system-ui, sans-serif">',
    '<rect width="1200" height="630" fill="#111111"/>',
    line(100, 30, "#bbbbbb", "Banger UI review score", 600),
    line(165, 40, "#ffffff", title),
    line(370, 190, "#ffffff", score.total + "/100", 700),
    line(440, 34, "#ffffff", status + ". Lowest category " + score.lowest + "/10."),
    line(525, 28, "#bbbbbb", "A reviewer's judgement, not a measurement or proof."),
    line(570, 24, "#bbbbbb", "Evidence captured " + score.capturedAt.slice(0, 10)),
    "</svg>",
    "",
  ].join("\n");
}

function scoreCard(bundle, args) {
  const help =
    "Usage: banger card <scored-evidence-directory> [--title TEXT] [--out NEW_FILE.svg]";
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      title: { type: "string" },
      out: { type: "string" },
    },
  });
  if (values.help) return console.log(help);
  if (positionals.length !== 1) throw Error(help);
  const dir = resolve(positionals[0]);
  if (!existsSync(join(dir, "score.json")))
    throw Error("No score.json in " + dir + ". Run banger score first.");
  const score = scoreVerified(dir, scoreRubric(bundle));
  const title = scoreClip(
    scoreText(values.title ?? score.page.replace(/^https?:\/\//, "")),
    52,
  );
  const out = resolve(values.out ?? join(dir, "card.svg"));
  try {
    writeFileSync(out, scoreSvg(score, title), { flag: "wx" });
  } catch (error) {
    if (error.code === "EEXIST")
      throw Error(out + " already exists. Choose a new path for --out.");
    throw error;
  }
  console.log("Wrote " + out);
  console.log("Check the title before sharing: it can reveal a private address.");
}
