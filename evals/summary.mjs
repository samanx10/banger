// Paired differences (kit minus baseline) for one study.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
// Sample standard deviation. Undefined for a single value.
const sd = (values) =>
  values.length < 2
    ? null
    : Math.sqrt(values.reduce((sum, value) => sum + (value - mean(values)) ** 2, 0) / (values.length - 1));
const signed = (value) => (value >= 0 ? "+" : "") + value.toFixed(2);
const spread = (values) => (values.length < 2 ? "n/a" : sd(values).toFixed(2));
const range = (values) => signed(Math.min(...values)) + " to " + signed(Math.max(...values));

export function summarize(out, plan, planHash, results) {
  const runs = results.runs.filter((run) => run.pairId?.split("-")[1] === planHash);
  const pairs = new Map();
  for (const run of runs) pairs.set(run.pairId, { ...pairs.get(run.pairId), [run.variant]: run });

  const lines = [
    "| Brief | Pairs recorded / planned | Mean difference | SD | Range | Kit / baseline / tie preferred |",
    "|---|---|---|---|---|---|",
  ];
  const briefMeans = [];
  const all = [];
  for (const brief of plan.briefs) {
    const rows = [...pairs.values()].filter((pair) => pair.banger?.briefId === brief && pair.baseline);
    const diffs = rows.map((pair) => pair.banger.firstRoundScore - pair.baseline.firstRoundScore);
    const count = (variant) => rows.filter((pair) => pair[variant].preference === "Preferred").length;
    const ties = rows.filter((pair) => pair.banger.preference === "Tie").length;
    const size = rows.length + " / " + (plan.repeat ?? 1);
    if (!diffs.length) {
      lines.push("| " + [brief, size, "n/a", "n/a", "n/a", "n/a"].join(" | ") + " |");
      continue;
    }
    briefMeans.push(mean(diffs));
    all.push(...diffs);
    lines.push(
      "| " +
        [brief, size, signed(mean(diffs)), spread(diffs), range(diffs), count("banger") + " / " + count("baseline") + " / " + ties].join(" | ") +
        " |",
    );
  }

  const planned = plan.briefs.length * (plan.repeat ?? 1);
  lines.push("");
  if (!all.length) lines.push("No recorded pairs for this study (0 of " + planned + ").");
  else
    lines.push(
      "Overall mean difference: " + signed(mean(briefMeans)) + " points out of 100 (each brief weighted equally).",
      "SD of brief means: " + spread(briefMeans) + ". Range of single pairs: " + range(all) + ".",
      "Sample: " + all.length + " of " + planned + " planned pairs across " + briefMeans.length + " of " +
        plan.briefs.length + " briefs. Descriptive only.",
    );

  const flagged = (existsSync(out) ? readdirSync(out) : [])
    .filter((unit) => /^G\d(-r\d+)?$/.test(unit))
    .flatMap((unit) =>
      ["baseline", "banger"].flatMap((variant) => {
        const path = join(out, unit, variant, "launch.json");
        if (!existsSync(path)) return [];
        const { flags, timedOut, exit } = JSON.parse(readFileSync(path, "utf8"));
        const notes = [...flags, ...(timedOut ? ["timed out"] : exit !== 0 ? ["exit " + exit] : [])];
        return notes.length ? ["- " + unit + " " + variant + ": " + notes.join("; ")] : [];
      }),
    );
  if (flagged.length) lines.push("", "Flagged or interrupted builds:", ...flagged);
  return lines.join("\n");
}
