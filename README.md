<p align="center">
  <a href="https://lab.samanp.xyz/"><img src="public/banger-social.jpg" width="540" alt="Banger | UI design skills for coding agents"></a>
</p>

<p align="center">
  <strong><a href="https://lab.samanp.xyz/">lab.samanp.xyz</a></strong> ·
  <a href="https://lab.samanp.xyz/#walkthrough">Watch the demo</a> ·
  <a href="https://lab.samanp.xyz/#process">See the difference</a> ·
  <a href="https://lab.samanp.xyz/library/">Browse the library</a>
</p>

<p align="center">
  <a href="https://github.com/samanx10/banger/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/samanx10/banger/ci.yml?label=CI&style=flat" alt="CI"></a>
  <a href="https://www.npmjs.com/package/banger-ui"><img src="https://img.shields.io/npm/dt/banger-ui?label=npm%20downloads&style=flat" alt="Total npm downloads"></a>
</p>

# Banger

**Install once. Describe the screen you want.** Banger gives your coding agent a design process it can follow every
time you ask for UI. You can skip the design jargon and get straight to what people need to do.

## Get started

With Node.js 22+, run this in your project folder:

```sh
npx banger-ui@3.2.2
```

From your home folder instead, it asks whether to install for all projects, for a project path you type, or to
cancel.

Start a fresh session with your coding agent and try the prompt from the demo.

On the first UI task in a session, your agent asks you to choose **Lean** or **Verified**. Lean reads only the guidance needed for the task and skips browser review to save tokens. Verified includes screenshots and visual critique. Banger keeps that choice for the session. The kit's `INDEX.md` routes the work; its full `CATALOG.md` is for lookup, not startup.

> Build a landing page for my writing retreat.

That’s the whole prompt. In the [side-by-side example](https://lab.samanp.xyz/#process), the first version buries the
dates and asks visitors to “Learn more.” With Banger, visitors see **12–16 June · Tuscany** first and know exactly how
to **Reserve a spot**.

Prefer to have your agent handle setup? [Open Auto mode](https://lab.samanp.xyz/auto/), choose where to install and
copy the instructions into your agent.

Next: [Your first project](docs/01_YOUR_FIRST_PROJECT.md) · [Everyday use](USE.md) · [All docs](docs/README.md)

## Install through your coding tool

The CLI above installs the shared kit, agent roles, and commands in a project or on your device. You can also use each tool's extension system:

```sh
claude plugin install samanx10/banger
codex plugin marketplace add samanx10/banger
gemini extensions install https://github.com/samanx10/banger
npx skills add samanx10/banger
```

After adding the Codex marketplace, install **Banger UI** from the plugin directory. The skills.sh command installs the skill, while the CLI installs the full provider setup. [Compare the options](docs/03_TOOL_QUICKSTARTS.md).

## Choose where Banger lives

| Goal | What to do |
| --- | --- |
| Check the changes first | Add `--dry-run` to the command. |
| Share the setup with your team | Run the command in the repo. Review and commit the added files so they travel with every clone. |
| Use it across projects on one computer | Add `--global`. Run it once per computer. |
| Install into another folder | Add `--cwd "path/to/project"`. |
| Leave `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` alone | Add `--kit-only`. |

The kit lives in `.agents/skills/banger-ui/` (or `~/.agents/skills/banger-ui/` with `--global`). Your agent starts at
its `SKILL.md`. The installer also places Banger’s 5 roles and 4 slash commands where Claude Code, Codex and Gemini CLI
look for them, and adds a short, marked block to `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` pointing to the kit. Your own
text in those files is kept. Cursor, Copilot and other tools that read `AGENTS.md` use the same block.
Per-tool steps: [docs/03](docs/03_TOOL_QUICKSTARTS.md).

## What your agent does

Banger’s [17 skills and 5 roles](docs/04_SKILLS_CHEAT_SHEET.md) guide three parts of the job.

1. **Plan the screen.** Identify the main task, decide what deserves attention first and check the conventions
   already in your project.
2. **Build in your stack.** Choose layout, typography, spacing and copy that support that task. Keep your existing
   framework and design system.
3. **Review the result.** In Verified mode, an independent critic scores it from screenshots on phone and desktop, keyboard use and every state (empty, loading, error). Give your agent browser access. Lean mode runs code checks and reports that the UI was not visually verified.

It sizes the process to the request: **Quick** for small fixes (self-check only), **Standard** for a screen or
feature (build, critic, fix) and **Full** for a new product (everything, plus a usability test). Type `/banger`,
`/banger-quick`, `/banger-critique` or `/banger-retro`, or just say “Use Banger to …”.

The kit also ships 23 reference cards, templates and the standards the agent reads. No account, MCP server or
runtime dependency is required.

**Strict mode is optional.** Add `--strict` to install quality hooks. In Verified mode, the finish gate requires a passing review. In Lean mode, it records an unverified exit without claiming a visual pass. Strict installs also say at session start when a newer release is out (`BANGER_NO_UPDATE_CHECK=1` turns that off). [More about strict mode](docs/17_STRICT_MODE_AND_ADVANCED_CHECKS.md).

## Check a running page

From a trusted project, install the optional browser tools once. Start your app, then run the check against a page you control.

```sh
pnpm add -D playwright @axe-core/playwright
pnpm exec playwright install chromium
npx banger-ui check "$APP_URL"  # the address of your running app
```

Each run creates a fresh directory under `evidence/`. Use `--out evidence/round-1/home` to choose a new path. The command visits the page in a fresh Chromium context at six widths from 320 to 1920 pixels, waits for the network to settle and saves viewport and full-page PNG screenshots alongside two reports. Browser errors, failed requests and overflow findings go in `checks.json` and accessibility violations in `axe.json`. Pass `--color-scheme dark` to check the dark theme. If the page redirects, the command says so and checks the final page. It does not click or type, and it cannot sign in. Review the files before sharing them because screenshots, console output and DOM snippets can contain private data.

Exit code 0 means the automated checks found no blockers. Code 1 means overflow, browser errors or serious or critical axe violations. Code 2 means the run failed. Use the evidence for a separate visual and usability review.

### Score a review

Run `npx banger-ui score "$APP_URL"` to capture browser evidence and create a blank `review.json`. Give the reviewer the screenshots, brief and [rubric](docs/07_VISUAL_QA_AND_SCORING.md). The reviewer lists each task tried, whether it completed and what happened. For each category, they enter an integer from 0 to 10, a screenshot filename such as `page__375.png`, and a reason. Then run `npx banger-ui score evidence/check-XXXXXX` with the actual directory. This writes a single `score.json` and returns exit code 1 for browser blockers, an unfinished task, a total below 85 or a category below 6. Use a fresh run for each revision.

The review is tied to its capture, and edited or swapped evidence files are rejected. These are local files with no signature, so anyone determined can still fabricate them. Treat a score as a reviewer's judgement, not as proof.

### Track and share scores

Run `npx banger-ui report` to see the scores under `evidence/`, grouped by page address and colour scheme, with the change from one run to the next. A different port or path counts as a different page. Pass a folder to limit the report to the runs in it.

Run `npx banger-ui card evidence/check-XXXXXX` to make `card.svg` from a scored run. It states that the score is a reviewer's judgement. The title is the page address, so replace it with `--title "My app"` if the address is private.

## Check pull requests on GitHub

The composite action in [.github/actions/check](.github/actions/check/action.yml) runs `check` against a URL that the runner can reach, such as a preview deployment. It uploads the screenshots and reports as an artifact and writes a job summary. The job fails on automated blockers (exit 1) or a failed run (exit 2). Use a Linux runner.

`version` has to be 3.2.2 or newer, the first release that includes `check`.

```yaml
name: UI check
on: pull_request
permissions: {}
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: samanx10/banger/.github/actions/check@main # pin a commit SHA
        with:
          url: https://preview.example.com/
          version: "X.Y.Z" # an exact release with check
```

Use the `pull_request` event, not `pull_request_target`. Anyone who can download the run's artifacts can see the screenshots, so do not point it at pages with private data. The check does not sign in and does not score the page.

## Update

```sh
npx banger-ui@3.2.2 update
```

Use the same scope you installed with (add `--global` if you used it). Files you haven’t changed are updated; files
you edited are kept and listed. Your cross-project learnings in `~/.banger/learnings.md` are never touched. See what
changed in the [changelog](CHANGELOG.md). Use `--no-strict` in the same scope to remove Banger hooks while keeping the kit.

**Coming from v1, v2 or v3?** Run `update` in the same scope, then `doctor`. Older versions installed a `.banger/`
folder (v1) or other skill copies; `doctor` lists any old Banger files it finds so you can remove them.

## Uninstall

```sh
npx banger-ui@3.2.2 uninstall
```

It removes the kit, roles, commands and the Banger blocks. Your own text, your code, your project’s `design/`,
`evidence/` and `reviews/` folders and `~/.banger/learnings.md` stay. Add `--global` for a computer-wide install and
`--dry-run` to preview.

## Troubleshooting

Start with `npx banger-ui@3.2.2 doctor`. It changes nothing and tells you what’s missing.

- **The agent ignores Banger:** start a new session. Still nothing? Say “Read `.agents/skills/banger-ui/SKILL.md`
  and follow it.”
- **`npx` fails:** check `node --version` (22 or newer) and your npm connection.
- **A small fix takes too long:** use `/banger-quick` or say “Use Banger (quick) to …”.
- **No screenshots:** your agent needs a browser tool. See [optional extras](docs/03_TOOL_QUICKSTARTS.md#optional-extras-for-every-tool).

More: [docs/10 Troubleshooting](docs/10_TROUBLESHOOTING.md).

## FAQ

- **Do I need to know design?** No. You say who it’s for and what they need to do; the agent decides the how.
- **What does it cost?** Nothing. It’s MIT-licensed. You pay only for your coding agent.
- **Does it send data anywhere?** No project data. The kit is plain files on your computer. `doctor` and strict mode's
  update notice ask a public server for the latest release number; `BANGER_NO_UPDATE_CHECK=1` turns that off.
- **Does it work with my existing app?** Yes. It keeps your framework and design system.
- **Are hooks required?** No. They’re the optional strict mode.

More: [docs/11 FAQ](docs/11_FAQ.md) · Unfamiliar words: [Glossary](docs/12_GLOSSARY.md)

## Contributing and license

Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
Report security issues as described in [SECURITY.md](SECURITY.md). Banger is released under the [MIT License](LICENSE).
