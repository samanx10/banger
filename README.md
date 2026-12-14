<p align="center">
  <a href="https://lab.samanp.xyz/"><img src="public/banger-social.jpg" width="540" alt="Banger | UI design skills for coding agents"></a>
</p>

<p align="center">
  <strong><a href="https://lab.samanp.xyz/">lab.samanp.xyz</a></strong> ·
  <a href="https://lab.samanp.xyz/#walkthrough">Watch the demo</a> ·
  <a href="https://lab.samanp.xyz/#process">See the difference</a> ·
  <a href="https://lab.samanp.xyz/library/">Browse the library</a>
</p>

# Banger

**Install once. Describe the screen you want.** Banger gives your coding agent a design process it can follow every time you ask for UI. You can skip the design jargon and get straight to what people need to do.

## Get started

With Node.js 22+, npm and Git installed, run this in your project folder to install there directly. From your home folder, choose all projects, enter an existing project path or cancel.

```sh
npx github:samanx10/banger#cli-v3
```

Start a fresh session with your coding agent and try the prompt from the demo.

> Build a landing page for my writing retreat.

That’s the whole prompt. In the [side-by-side example](https://lab.samanp.xyz/#process), the first version buries the dates and asks visitors to “Learn more.” With Banger, visitors see **12–16 June · Tuscany** first and know exactly how to **Reserve a spot**.

Prefer to have your agent handle setup? [Open Auto mode](https://lab.samanp.xyz/auto/), choose where to install and copy the instructions into your agent.

## Choose where Banger lives

| Goal | What to do |
| --- | --- |
| Check the changes first | Run `npx github:samanx10/banger#cli-v3 --preview`. |
| Share the setup with your team | Run the default command in the repo. Review and commit the added files so they travel with every clone. |
| Use it across projects on one computer | Run `npx github:samanx10/banger#cli-v3 --global` once per device. |
| Install by hand | [Download the standard kit](https://lab.samanp.xyz/kits/standard.zip), unzip it in a temporary folder and merge the files into your project. Include hidden folders. |

## One kit, one entry point

Say **“Use Banger to build a landing page for my writing retreat.”** Your agent starts at `.agents/skills/banger-ui/SKILL.md` in the project or `~/.agents/skills/banger-ui/SKILL.md` for a device install. All ten skills, role definitions, templates and references live together.

The CLI adds short pointers to `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` in the project, or to the corresponding files under `~/.codex`, `~/.claude` and `~/.gemini`. Use `--kit-only` to leave those files alone. Tools without shared skill discovery will need the entry path above.

| Option | What it does |
| --- | --- |
| `--cwd "path/to/project"` | Install into an existing folder from anywhere. |
| `--dry-run` | Preview changes. Add `--verbose` to list every file. |
| `--check` | Check the installation without writing. Include the same scope and `--kit-only` if used. |

**Upgrading from v1 or v2?** Run the new command in the same scope. It replaces unmodified Banger instruction blocks, preserves your rules and leaves the old files in place. Review older copies before removing them. Conflicting edits stop installation.

## What your agent does

Banger’s [10 skills and 5 roles](https://lab.samanp.xyz/library/) guide three parts of the job.

1. **Plan the screen.** Identify the main task, decide what deserves attention first and check the conventions already in your project.
2. **Build in your stack.** Choose layout, typography, spacing and copy that support that task. Keep your existing framework and design system.
3. **Review the result.** Check mobile layouts, keyboard navigation and interaction states. Give your agent browser access if you want it to inspect the rendered UI.

The kit includes adapters for Claude Code, Codex, Gemini CLI and Grok Build. Other tools can read the Markdown instructions directly. No MCP server or runtime dependency is required.
