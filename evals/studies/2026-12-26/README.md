# Six paired UI builds

One build per condition for each of the six fixed briefs. The kit came from commit `5a46b5a` on the benchmark branch. The frozen plan, rubric, and protocol are in this folder. Each pair has its own build order, masked packet, assignment mapping and locked review. The aggregate and individual scores are in [the results](../../results.json).

## Method

- Each builder received a fresh session, a separate project and the same one-pass instructions. The treatment had the local 3.2.1 kit and the builder could use Lean mode. The baseline started empty. Sessions shared the host filesystem and were instructed to stay in their assigned directory. No per-session operating system sandbox was enforced.
- Contamination: every builder session, baselines included, inherited the operator's global instructions, which tell the agent to read a user-level Banger skill for UI work. Builder tool logs show that none of the 12 sessions opened that skill or the kit source, but the baseline was not a clean environment. A rerun needs an isolated provider home for each builder.
- The limit was 20 minutes per build. Elapsed times are builder estimates. Exact token usage, cost and full session transcripts were unavailable. All builds used self-contained HTML with local data. Builders chose their own fixtures, so differences in demo data can affect the scores.
- Chromium captured six widths with reduced motion, UTC and an English locale. Axe ran at 375 px. The first capture timed out because the local server was blocked. The capture harness switched to asynchronous execution and retried the unchanged build.
- Each pair went to a fresh GPT-6 reviewer who had built neither demo. The reviewer received the brief, rubric, randomized A/B screenshots, automated summaries and local interactive demos. The assignment mapping stayed outside the review folder. Model judgments can reflect shared preferences and reviewers may infer a condition. These were model reviews without human adjudication.
- Scores use the weighted 15-category rubric. Preference, task completion and browser findings are recorded separately. Each brief contributes one pair. Report differences as the kit score minus baseline, using the six pairs as the denominator. No build revisions or exclusions. The review harness originally loaded HTML into a page without a storage origin. This affected G1 and G4. The same masked reviewers retested both demos in each affected pair with a virtual localhost origin. The initial ratings are retained in `initial-rating.json`. Only the corrected reviews enter the results.

## Results

| Brief | Baseline | With kit | Difference | Preferred |
|---|---:|---:|---:|---|
| [G1](G1/locked-review.json) | 65.2 | 73.5 | +8.3 | With kit |
| [G2](G2/locked-review.json) | 67.8 | 76.2 | +8.4 | With kit |
| [G3](G3/locked-review.json) | 72.6 | 75.6 | +3.0 | With kit |
| [G4](G4/locked-review.json) | 74.6 | 74.7 | +0.1 | Baseline |
| [G5](G5/locked-review.json) | 74.1 | 72.6 | -1.5 | Baseline |
| [G6](G6/locked-review.json) | 78.9 | 79.5 | +0.6 | Baseline |

The kit scored higher on five of six briefs. The mean paired difference was +3.15 points out of 100. Reviewers preferred each condition three times. A preference can differ from the weighted score. The sample is descriptive and too small to establish a general effect.

Baseline had serious or critical automated accessibility findings in G1, G2, G5.
With kit had serious or critical automated accessibility findings in G1, G4, G5.

The reviewers reported core task completion in all 12 demos and listed no hard failures. Automated findings are separate. The baseline inbox overflowed at 320, 375 and 768 px. Browser captures reported no console or page errors. These scores do not establish release readiness.

## Reproduce

Open each arm's `outputs/index.html` locally in a disposable browser profile. The demos simulate operations with local data. Use only synthetic inputs. The `review` directory contains the original masked screenshots and check summaries. Match them to variants via `mapping.json`. The locked review preserves the original A/B ratings. Where available, additional interaction screenshots are named `state.png`.

The complete axe reports are compressed as `axe.json.gz`. For an interactive replay, run `node ../replay.cjs` from a brief folder with Playwright and Chromium installed. It loads both demos in the original review order through the corrected local harness. The original reviewer instructions are included here.

For a new run, follow [the runner instructions](../../README.md). For this run, the project was served over loopback with external network requests and form submissions blocked. The reviewer used a local browser harness to exercise controls with network requests blocked.
