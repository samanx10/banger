# Golden brief runs

These six fixed prompts mirror `agent-kit/templates/golden-briefs.md`. Keep them unchanged when comparing runs.

Prepare a run before building:

```sh
node evals/run.mjs prepare G1 --out /tmp/banger-g1 --model gpt-6-sol --config agent-kit/AGENTS.md
```

Give the builder `/tmp/banger-g1/prompt.md`. Build the brief using the Full track, then capture the running app and copy output files into the same run:

```sh
node evals/run.mjs capture --out /tmp/banger-g1 --url http://127.0.0.1:3000 --artifact path/to/output
```

The capture visits 320, 375, 768, 1280, 1440, and 1920 pixel widths. It saves screenshots, horizontal overflow results, browser errors, and an axe report. Add more `--artifact` arguments for additional files or directories. Keep the run directory with the code or archive it. Review screenshots and flows manually; automated checks do not determine visual quality or task completion. Record critic scores only from a real, independent critic report.
