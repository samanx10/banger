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
  <a href="https://github.com/samanx10/banger/actions/workflows/ci.yml"><img src="https://github.com/samanx10/banger/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

# Banger

**Install once. Describe the screen you want.** Banger gives your coding agent a design process it can follow every
time you ask for UI. You can skip the design jargon and get straight to what people need to do.

## Get started

With Node.js 22+, run this in your project folder:

```sh
npx banger-ui@3.2.1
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

Banger’s [10 skills and 5 roles](docs/04_SKILLS_CHEAT_SHEET.md) guide three parts of the job.

1. **Plan the screen.** Identify the main task, decide what deserves attention first and check the conventions
   already in your project.
2. **Build in your stack.** Choose layout, typography, spacing and copy that support that task. Keep your existing
   framework and design system.
3. **Review the result.** In Verified mode, an independent critic scores it from screenshots on phone and desktop, keyboard use and every state (empty, loading, error). Give your agent browser access. Lean mode runs code checks and reports that the UI was not visually verified.

It sizes the process to the request: **Quick** for small fixes (self-check only), **Standard** for a screen or
feature (build, critic, fix) and **Full** for a new product (everything, plus a usability test). Type `/banger`,
`/banger-quick`, `/banger-critique` or `/banger-retro`, or just say “Use Banger to …”.

The kit also ships 16 reference cards, templates and the standards the agent reads. No account, MCP server or
runtime dependency is required.

**Strict mode is optional.** Add `--strict` to install quality hooks. In Verified mode, the finish gate requires a passing review. In Lean mode, it records an unverified exit without claiming a visual pass. [More about strict mode](docs/17_STRICT_MODE_AND_ADVANCED_CHECKS.md).

## Update

```sh
npx banger-ui@3.2.1 update
```

Use the same scope you installed with (add `--global` if you used it). Files you haven’t changed are updated; files
you edited are kept and listed. Your cross-project learnings in `~/.banger/learnings.md` are never touched. See what
changed in the [changelog](CHANGELOG.md). Use `--no-strict` in the same scope to remove Banger hooks while keeping the kit.

**Coming from v1, v2 or v3?** Run `update` in the same scope, then `doctor`. Older versions installed a `.banger/`
folder (v1) or other skill copies; `doctor` lists any old Banger files it finds so you can remove them.

## Uninstall

```sh
npx banger-ui@3.2.1 uninstall
```

It removes the kit, roles, commands and the Banger blocks. Your own text, your code, your project’s `design/`,
`evidence/` and `reviews/` folders and `~/.banger/learnings.md` stay. Add `--global` for a computer-wide install and
`--dry-run` to preview.

## Troubleshooting

Start with `npx banger-ui@3.2.1 doctor`. It changes nothing and tells you what’s missing.

- **The agent ignores Banger:** start a new session. Still nothing? Say “Read `.agents/skills/banger-ui/SKILL.md`
  and follow it.”
- **`npx` fails:** check `node --version` (22 or newer) and your npm connection.
- **A small fix takes too long:** use `/banger-quick` or say “Use Banger (quick) to …”.
- **No screenshots:** your agent needs a browser tool. See [optional extras](docs/03_TOOL_QUICKSTARTS.md#optional-extras-for-every-tool).

More: [docs/10 Troubleshooting](docs/10_TROUBLESHOOTING.md).

## FAQ

- **Do I need to know design?** No. You say who it’s for and what they need to do; the agent decides the how.
- **What does it cost?** Nothing. It’s MIT-licensed. You pay only for your coding agent.
- **Does it send data anywhere?** No. The kit is plain files on your computer.
- **Does it work with my existing app?** Yes. It keeps your framework and design system.
- **Are hooks required?** No. They’re the optional strict mode.

More: [docs/11 FAQ](docs/11_FAQ.md) · Unfamiliar words: [Glossary](docs/12_GLOSSARY.md)

## Contributing and license

Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
Report security issues as described in [SECURITY.md](SECURITY.md). Banger is released under the [MIT License](LICENSE).
