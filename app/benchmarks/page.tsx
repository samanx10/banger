import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Shell from "../shell";
import { meta } from "../search";
import styles from "../benchmarks.module.css";

export const metadata = meta(
  "/benchmarks/",
  "Benchmarks | Banger",
  "How Banger compares agent output with and without its UI kit, including the test method, results and limitations.",
);

type Run = {
  id: string;
  briefId: string;
  variant: string;
  builderModel: string;
  criticModel: string | null;
  firstRoundScore: number | null;
  finalScore: number | null;
  rounds: number | null;
  hardFailsFirstRound: number | null;
  usabilityBlockers: number | null;
  verdict: string | null;
  preference?: string;
  checks?: { overflowWidths: number[]; browserErrors: number; violations: unknown[] };
};

function validChecks(value: unknown) {
  return !!value && typeof value === "object" &&
    "overflowWidths" in value && Array.isArray(value.overflowWidths) &&
    value.overflowWidths.every(width => Number.isInteger(width) && width > 0) &&
    "browserErrors" in value && typeof value.browserErrors === "number" &&
    Number.isInteger(value.browserErrors) && value.browserErrors >= 0 &&
    "violations" in value && Array.isArray(value.violations);
}

function readResults(): { runs: Run[]; error: boolean } {
  const path = join(process.cwd(), "evals/results.json");
  if (!existsSync(path)) return { runs: [], error: false };
  try {
    const data: unknown = JSON.parse(readFileSync(path, "utf8"));
    if (!data || typeof data !== "object" || !("schemaVersion" in data) || data.schemaVersion !== 1 ||
      !("runs" in data) || !Array.isArray(data.runs)) return { runs: [], error: true };
    const runs = data.runs.filter((run: unknown): run is Run =>
      !!run && typeof run === "object" &&
      "id" in run && typeof run.id === "string" &&
      "briefId" in run && typeof run.briefId === "string" &&
      "variant" in run && typeof run.variant === "string" &&
      "builderModel" in run && typeof run.builderModel === "string" &&
      "criticModel" in run && (run.criticModel === null || typeof run.criticModel === "string") &&
      "firstRoundScore" in run && (run.firstRoundScore === null || typeof run.firstRoundScore === "number") &&
      "finalScore" in run && (run.finalScore === null || typeof run.finalScore === "number") &&
      "rounds" in run && (run.rounds === null || typeof run.rounds === "number") &&
      "hardFailsFirstRound" in run && (run.hardFailsFirstRound === null || typeof run.hardFailsFirstRound === "number") &&
      "usabilityBlockers" in run && (run.usabilityBlockers === null || typeof run.usabilityBlockers === "number") &&
      "verdict" in run && (run.verdict === null || typeof run.verdict === "string") &&
      (!("preference" in run) || (typeof run.preference === "string" && ["Tie", "Preferred", "Other"].includes(run.preference))) &&
      (!("checks" in run) || validChecks(run.checks)));
    return { runs, error: runs.length !== data.runs.length };
  } catch {
    return { runs: [], error: true };
  }
}

const display = (value: string | number | null) => value === null ? "Pending" : String(value);

export default function Benchmarks() {
  const { runs, error } = readResults();
  const paired = runs.some(run => run.checks);
  const hasFinal = runs.some(run => run.finalScore !== null);
  const reviewed = runs.some((run) => run.firstRoundScore !== null || run.finalScore !== null);
  return (
    <Shell>
      <div className={`sheet ${styles.page}`}>
        <p className={styles.eyebrow}>Evidence, with the gaps visible</p>
        <h1>Benchmarks</h1>
        <p className={styles.lead}>
          We want to know whether Banger improves the interfaces coding agents
          build. This page reports measured comparisons when they exist, along
          with enough detail to judge what the numbers mean.{" "}
          <a className="link" href="/showcase/">
            See screenshots of the demos
          </a>
          .
        </p>

        <section className={styles.status} aria-labelledby="results-heading">
          <div className={styles.statusHead}>
            <span className={styles.signal} aria-hidden="true" />
            <span>Evaluation status</span>
          </div>
          <h2 id="results-heading">{error ? "Results unavailable" : reviewed ? "Results available" : "Results pending"}</h2>
          <p>
            {error
              ? "The results file could not be read completely. We are withholding comparisons until the data is valid."
              : reviewed
              ? "Recorded run results appear below. A score describes only the listed run and is not an aggregate comparison. In the 26 December study, baseline sessions also carried a global instruction to use a Banger skill. Their tool logs show none opened it, but they were not clean controls."
              : runs.length
                ? "Runs have been recorded, but independent review is still pending. No measured comparison is available yet."
                : "No measured comparison has been published yet. We will show scores and failures here after the first reproducible run."}
          </p>
        </section>

        {!error && runs.length > 0 && (
          <section className={styles.section} aria-labelledby="runs-heading">
            <p className={styles.sectionLabel}>Recorded runs</p>
            <h2 id="runs-heading">Run-level evidence</h2>
            <p>Each row is one run. A pending value means that check is missing.</p>
            <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Run results">
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Brief</th>
                    <th>Condition</th>
                    <th>First round</th>
                    {paired && <>
                      <th>Preference</th>
                      <th>Overflow widths</th>
                      <th>Browser errors</th>
                      <th>Axe rules flagged</th>
                    </>}
                    {hasFinal && <th>Final</th>}
                    <th>Builder</th>
                    <th>Critic</th>
                    <th>Rounds</th>
                    <th>Hard fails</th>
                    <th>Usability blockers</th>
                    <th>Verdict</th>
                  </tr>
                </thead>
                <tbody>{runs.map((run) => (
                  <tr key={run.id}>
                    <td>{run.briefId}<span className={styles.runId}>{run.id}</span></td>
                    <td>{run.variant === "banger" ? "With Banger" : run.variant === "baseline" ? "Baseline" : run.variant}</td>
                    <td>{display(run.firstRoundScore)}</td>
                    {paired && <>
                      <td>{run.preference ?? "Pending"}</td>
                      <td>{run.checks ? run.checks.overflowWidths.join(", ") || "None" : "Pending"}</td>
                      <td>{display(run.checks?.browserErrors ?? null)}</td>
                      <td>{display(run.checks?.violations.length ?? null)}</td>
                    </>}
                    {hasFinal && <td>{display(run.finalScore)}</td>}
                    <td>{run.builderModel}</td>
                    <td>{display(run.criticModel)}</td>
                    <td>{display(run.rounds)}</td>
                    <td>{display(run.hardFailsFirstRound)}</td>
                    <td>{display(run.usabilityBlockers)}</td>
                    <td>{display(run.verdict)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
        )}

        <section className={styles.section} aria-labelledby="pilot-heading">
          <p className={styles.sectionLabel}>Exploratory pilot</p>
          <h2 id="pilot-heading">One pair, mixed findings</h2>
          <p>
            We ran the analytics landing and pricing brief once in each condition.
            A masked screenshot review favored the Banger output for visual craft
            (8.7 versus 8.1 out of 10), but favored the control for usability
            (7.5 versus 7.2). The Banger output also had slight overflow at
            narrow phone widths and one more type of axe violation. Both are
            concept prototypes with limited conversion paths.
          </p>
          <p>
            This is a pilot with one model reviewer, not evidence of a general
            improvement. <a href="https://github.com/samanx10/banger/tree/main/evals/pilots/G3">Read the pilot report and inspect the source and screenshots</a>.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="method-heading">
          <p className={styles.sectionLabel}>01 / Method</p>
          <h2 id="method-heading">Same brief, two conditions</h2>
          <p>
            Each evaluation starts from a fixed UI brief in a fresh project. The
            same coding agent builds it once without Banger and once with the
            installed kit. The model, task, budget and tooling should match
            between conditions. Both outputs are captured at mobile and desktop
            widths and checked for functional and accessibility failures.
          </p>
          <p>
            A blind reviewer should score the outputs using the published{" "}
            <a href="https://github.com/samanx10/banger/blob/main/docs/07_VISUAL_QA_AND_SCORING.md">UI quality rubric</a>, without knowing which
            condition produced each one. Results should name the agent, model,
            kit version, brief, run date and any deviations from the protocol.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="limits-heading">
          <p className={styles.sectionLabel}>02 / Interpretation</p>
          <h2 id="limits-heading">What a result can tell you</h2>
          <ul>
            <li>A small set of UI briefs cannot represent every product or workflow.</li>
            <li>Agent output varies between runs, even with the same brief and model.</li>
            <li>Visual scores involve judgment; accessibility checks catch only part of accessibility.</li>
            <li>Provider, model and tool updates can change results after a run.</li>
          </ul>
          <p>
            We will report the tested conditions and raw artifacts alongside any
            summary. A measured win on these briefs would not guarantee a better
            result for your project.
          </p>
        </section>
      </div>
    </Shell>
  );
}
