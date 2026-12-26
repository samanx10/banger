# A/B evaluation protocol

Use this protocol to test whether the Banger kit improves agent-built UI on the six fixed prompts in `briefs.json`. The unit of comparison is a **paired brief**, built once without the kit and once with it. Screenshots, scores, and automated checks answer different questions; keep them separate.

## 1. Freeze the plan before running

Record the Banger release or commit, brief IDs, agent and model versions, system prompts, tool permissions, operating system, browser version, starter repository commit, dependency lockfile, and the review rubric. Use the same frozen brief and starter for both arms. Decide the number of repetitions, stopping rule, budget, primary outcome, exclusions, and aggregation rule before seeing results. Do not choose only the best-looking output after a run.

Run the six briefs in `briefs.json` unless a smaller pilot is explicitly labeled a pilot. Each brief tests a different product shape, so report per-brief results as well as any aggregate. A single run per brief is a demonstration, not a stable estimate of improvement. Repeat with fresh sessions and predeclared seeds where the agent supports them; record nondeterministic settings and failures.

## 2. Keep the two arms comparable

| Control | Treatment |
|---|---|
| Same brief in a clean starter project, without Banger files or instructions | Same brief and starter, with the pinned Banger release installed |

Use the **same builder model, agent version, tool access, context, time limit, token or cost cap, and allowed revision rounds** for both arms. Keep the same access to external references and assets. Use separate fresh workspaces and sessions so the control cannot read treatment files or conversation history. Alternate or randomize which arm runs first for each brief. Record the assignment and any interrupted or over-budget run. Never extend one arm's budget because its result looks promising.

The kit may add instructions and steps by design. Count their token, time, and cost use in the treatment budget. If treatment needs a different budget to complete, report that as a separate comparison.

`node evals/run.mjs prepare G1 --out <run-dir> --model <model> --config <path>` writes the fixed prompt and run metadata. Prepare a separate directory for each arm and repetition. Give the builder that directory's `prompt.md`, then retain the full transcript, code, lockfile, build logs, usage, and elapsed time. Record any human intervention verbatim. A human fix to one output invalidates that pair unless the same intervention rule was set in advance.

## 3. Capture browser evidence

Run the produced app under the same Node version, dependencies, browser, viewport, locale, timezone, and data fixtures for both arms. Use `node evals/run.mjs capture --out <run-dir> --url <app-url> [--artifact <path>]` for each run. The capture saves screenshots at 320, 375, 768, 1280, 1440, and 1920 pixel widths, plus browser errors, overflow checks, and axe results. Keep source outputs alongside the evidence. Where possible, disable animations and wait for fonts and network idle before capture. Log any dynamic content that cannot be frozen.

Inspect every required screen and state from the brief, including empty, loading, error, and interactive states where relevant. Walk the primary flow with mouse and keyboard. Record what each control actually does, broken routes, console and network failures, and any inaccessible state. Automated checks are useful hard evidence but cannot establish visual quality or task completion. The browser capture is a sample of states, not proof that every state works.

## 4. Review without revealing the arm

Create a review packet for each pair with the brief, matching screenshots, short screen recordings or a browser session when interaction matters, functional findings, and the fixed rubric in `docs/07_VISUAL_QA_AND_SCORING.md`. Rename arms A and B, strip Banger references from filenames and metadata visible to reviewers, and randomize left/right order. Preserve the mapping separately until scores are locked. A reviewer may infer the arm from the UI, so describe the process as **masked review**, not guaranteed blindness.

Use reviewers who did not build either output and have not seen the arm mapping. Have each reviewer score both outputs independently before discussion: rubric category scores, a pairwise preference (A, B, tie), task completion, severe usability or accessibility blockers, and a short evidence-based rationale. A different model family can be a supplemental critic, but label its scores as model judgments. Prefer at least two independent human reviewers for claims about design quality; record disagreements rather than forcing consensus. Keep the original ratings and any adjudication separate.

## 5. Analyze and report

Use the paired brief or paired repetition as the analysis unit. Report wins, losses, ties, missing runs, and budget overruns, with the denominator visible. Show per-brief scores and the distribution of score differences, not just a mean. If repetitions share a brief, account for that grouping when estimating uncertainty; do not treat six viewport screenshots as six independent trials. State the interval method, sample size, and any exclusions. With only six briefs, a wide interval or an inconclusive result is expected. Do not claim statistical significance or broad generalization from a small convenience set.

Keep separate columns for visual preference, task completion, functional failures, axe findings, time, tokens, and cost. A prettier screenshot does not compensate for a broken task. Preserve run IDs and evidence paths in `results.json`; leave scores `null` until an independent review has actually happened. Publish the frozen protocol, all attempted runs, source outputs, review packets, raw ratings, aggregate method, and limitations with any result. Label hand-built examples and selected screenshots as illustrations. Never turn them into measured before/after claims.

