# Golden brief runs

These six fixed prompts mirror `agent-kit/templates/golden-briefs.md`. Keep them unchanged when comparing runs.

## Paired evaluations

Read [the protocol](USAGE.md) before starting. Use Node 22 or newer, install the repo dependencies and install Chromium with `pnpm exec playwright install chromium`. Set `CHROME_PATH` to use an existing browser.

### 1. Sign in without your own setup

The builders never see your home directory, so they need their own credential. Your config and instruction files are never copied.

| CLI | Credential | How it reaches the builder |
|---|---|---|
| codex | `CODEX_API_KEY` (or `OPENAI_API_KEY`) | Environment variable for that session |
| codex with a ChatGPT plan | `--auth-file` from a separate login: `mkdir ~/banger-eval-auth && CODEX_HOME=~/banger-eval-auth codex login`, then pass `~/banger-eval-auth/auth.json` | Only that file is copied into the throwaway `CODEX_HOME`, and a refreshed token is written back. Your `~/.codex/auth.json` is refused |
| claude | `CLAUDE_CODE_OAUTH_TOKEN` from `claude setup-token`, or `ANTHROPIC_API_KEY` | Environment variable for that session |

A builder runs shell commands, so it can read its own credential. Those values are replaced with `[redacted]` in saved logs and project files. Use a key with a spending limit and revoke it after the study.

### 2. Build every pair

```sh
export CLAUDE_CODE_OAUTH_TOKEN=...
node evals/pair.mjs launch --out ~/banger-study --cli claude --model MODEL --repeat 3 --minutes 20
```

This prepares the study, runs every build in its recorded order and captures the screenshots. Add `--preflight-only` first to check the isolation without calling a model. Use `--brief G3 --repeat 1` for a pilot, `--starter DIR` for a clean starter project, and `--cli codex` for Codex. Run the same command again to continue an interrupted study. Finished builds are skipped and changed settings are refused.

For each build:

- The project is copied to a new temporary directory with a neutral name. `HOME`, `CODEX_HOME` and `CLAUDE_CONFIG_DIR` point inside it, and the environment is rebuilt from scratch. The treatment arm also gets the commands the kit installer puts in the home directory.
- On macOS the builder runs under `sandbox-exec`. It cannot read your home directory (apart from the CLI and Node installs), other temporary files, this repository or the study, and it can write only to its workspace. This replaces the Codex sandbox, because sandboxes cannot nest. Network access stays open.
- The preflight refuses to start if instructions exist above the workspace, if user-level or system-level instructions or skills are readable, or (Codex) if `codex debug prompt-input` shows any in the model context.
- Both arms get the frozen brief followed by the same delivery note: the time limit and a static `index.html`.
- Logs, elapsed time, exit status and token usage go to `<arm>/logs` and `<arm>/launch.json`, outside the review packet. A build over the time limit is killed and marked. Token counts can be missing for a killed build.
- Logs that mention a user-level skill directory, the study, this repository or (baseline only) the kit flag the arm. `mask` refuses a flagged pair. Report it as excluded.

Without `sandbox-exec` (Linux), or with `--no-sandbox`, the preflight passes only where those files do not exist, such as a fresh container or a new user account. Nothing then stops a builder from reading the other arm, so use a throwaway machine.

### 3. Collect a masked review

```sh
node evals/pair.mjs mask --out ~/banger-study --brief G3
```

Repeated pairs are named `G3`, `G3-r2`, `G3-r3`. Mask and record each one. Prefer a reviewer from a different model family than the builder, or a person.

Share only the pair's `review/` directory, copied somewhere the reviewer cannot reach the rest of the study. It contains the brief, rubric, anonymous screenshots and automated summaries. Inspect screenshots for identifying content before sharing. Keep the mapping private. For functional review, provide anonymous demos and let the reviewer test the required flows. Check both viewing orders and record a tie when the preference flips.

Ask an independent reviewer to copy `review.json` outside the packet, identify themselves and their reviewer type, confirm independence, and fill out every field. Each category needs a score from 0 to 10 and an evidence reference. List hard failures and usability blockers separately. Use `[]` when none were found. Record preference as `A`, `B` or `tie`. Keep additional reviewers' original ratings separate.

### 4. Record and inspect results

```sh
node evals/pair.mjs record --out ~/banger-study --brief G3 \
  --review ~/G3-review.json --results ~/banger-study/results.json
node evals/pair.mjs summary --out ~/banger-study --results ~/banger-study/results.json
```

`summary` reports kit minus baseline for each brief (mean, standard deviation, range, preferences) and overall, where each brief counts equally. It states how many of the planned pairs it used and lists flagged or interrupted builds. Point it at `evals/studies/2026-12-26` and `evals/results.json` to reproduce the earlier study.

The runner checks the frozen inputs, packet, captures and rating fields, locks the review and writes both rows together. The score is the weighted first-round total rounded to one decimal. A completed task can still have hard failures. A single review does not establish a release verdict. Record interrupted builds separately and report omissions against the planned denominator.

Inspect results and evidence for private data. To include reviewed rows on the site, use `--results evals/results.json` when recording, or merge the reviewed rows into that file by unique run ID. Rebuild the site and check the benchmarks page. Keep the pilot separate from the six-brief comparison.

### Manual builds

`prepare` still creates the projects for you to run by hand (`--model`, `--agent`, `--budget`, optional `--repeat` and `--starter`). Give each builder `evidence/prompt.md` in a fresh session, with the order in `order.json`, then capture each running app:

```sh
node evals/run.mjs capture --out ~/banger-study/G3/baseline/evidence \
  --url http://127.0.0.1:4100/ --artifact ~/banger-study/G3/baseline/project
```

Manual builds have no preflight or contamination check. You are responsible for the isolation.

Run `node --test evals/*.test.mjs` to verify the workflow with a stub CLI and private fixtures. No model is called.

## Single-run capture

Prepare a run before building:

```sh
node evals/run.mjs prepare G1 --out /tmp/banger-g1 --model gpt-6-sol --config agent-kit/AGENTS.md
```

Give the builder `/tmp/banger-g1/prompt.md`. Build the brief using the Full track, then capture the running app and copy output files into the same run:

```sh
node evals/run.mjs capture --out /tmp/banger-g1 --url http://127.0.0.1:3000 --artifact path/to/output
```

The capture visits 320, 375, 768, 1280, 1440, and 1920 pixel widths. It saves screenshots, horizontal overflow results, browser errors, and an axe report. Add more `--artifact` arguments for additional files or directories. Keep the run directory with the code or archive it. Review screenshots and flows manually; automated checks do not determine visual quality or task completion. Record critic scores only from a real, independent critic report.
