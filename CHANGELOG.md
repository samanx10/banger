# Changelog

All notable changes to Banger are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and releases use
[Semantic Versioning](https://semver.org/). Install the current release with `npx banger-ui@latest` or pin a version, for example `npx banger-ui@3.2.2`.

## [3.2.2] - 2026-12-27

### Added

- Library pages list related entries, prompt pages can fill in and open a prompt in Claude or ChatGPT, and a showcase page shows the benchmark screenshots with their limits.
- Benchmark runs launch builders in isolated homes, refuse a contaminated environment and support repeated builds with a summary of the spread.
- Listing files for the Claude plugin directory and an upload archive builder for the OpenAI plugin directory.
- Six task skills: data and forms, redesign and design handoff, landing page and conversion copy, accessibility audit, mobile and right-to-left, and pull request design review. The brief template has a guided brief for vague requests.
- Motion Design skill with six searchable guides for interface motion, animated graphics, rendering, AffectUI, Two.js and Remotion timing.
- `banger check <url>` captures screenshots at six widths and reports overflow, browser errors and axe violations. `banger score` and `banger report` record a reviewer's rubric scores and task results against that evidence.
- A paired benchmark runner with masked review, and six recorded pairs, one build per condition with model reviewers. The sample is too small to show a general effect.
- Site: an About page with feedback routes, bookmarks and search within saved library pages.
- `banger report` groups scored runs by page and shows the change between runs.
- `banger card` makes a shareable SVG from a scored review and says the score is a reviewer's judgement.
- A GitHub composite action that runs `banger check` against a URL, uploads the evidence and writes a job summary.
- Strict installs say at session start when a newer release is on npm. The request runs in the background at most
  once a day, and `BANGER_NO_UPDATE_CHECK=1` turns it off.
- Seven original pattern studies covering mobile recovery, chat sources, checkout, editorial reading, practice feedback, appointment privacy and Indian currency.
- Dated measurements and layout diagrams for most reference cards, each naming the public page measured and what it does not cover.
- A release check for the npm package, the landing page and the install, update, doctor and uninstall commands.

### Changed

- Release notes and this changelog point to the npm install command.

### Fixed

- `doctor` checks npm for a newer version and suggests the npm command.
- `uninstall` removes the Codex prompts folder it created once that folder is empty. Installs made before this
  release keep it.
- `--kit-only` installs add a short skill entry so Claude Code can find the kit.
- Provider checks run the real Claude Code, Codex and Gemini CLI against a local stub model and report a missing CLI as a failure.
- Search terms are masked before analytics sends page and referrer URLs.

## [3.2.1] - 2026-12-21

- Route agent work through a small task index and open kit files only when needed.
- Ask once per session for Lean or Verified mode. Lean skips browser review and visual scores to save tokens.
- Stop strict installs from preloading project learnings at session start. Record Lean exits as unverified.
- Include the full kit catalog and mode rules in plugin distributions.

## [3.2.0] - 2026-12-20

- Package the kit for Claude Code, Codex and Gemini CLI plugins and skills.sh.
- Detect Cursor, Copilot, Windsurf and OpenCode during setup.
- Publish `banger-ui` on npm and verify an install from the registry.
- Check released versions when suggesting an update.

## [3.1.1] - 2026-12-19

- Resolve macOS path aliases when checking UI edits and critic permissions.
- Respect custom provider config directories during global setup.
- Remove Banger hooks with `--no-strict` while keeping the installed kit.
- Support byte range requests in the video walkthrough.
- Leave training crawler policy to Cloudflare and list search and user fetchers explicitly.

## [3.1.0] - 2026-12-15

A reliability release based on a full audit of the kit, installer, docs and site.

### Added

- `update`, `uninstall` and `doctor` commands. Updates track the files Banger wrote, so files you
  have not edited are updated and files you have edited are kept.
- The five roles (ui-director, ui-builder, design-critic, qa-auditor, systems-designer) install where
  Claude Code, Codex and Gemini CLI look for agents.
- Slash commands: `/banger`, `/banger-quick`, `/banger-critique` and `/banger-retro`.
- Three tracks with one definition each: Quick for small changes, Standard for one screen or feature,
  and Full for a new product or major flow.
- `--strict` installs the optional quality hooks. A default install has no hooks.
- Reworked strict-mode hooks. The finish gate now needs real evidence: the review reports must cite
  screenshots under `evidence/` that exist and are newer than the last UI change, and cited axe results
  must be clean. It follows the task's track (`design/TRACK`), reminds the agent at most twice per change
  instead of looping, accepts a `question:` in `design/ESCALATION.md` to stop for your decision, and logs
  unverified stops in `design/gate-log.md`. Hook commands work in sh, PowerShell and cmd, hooks fail open,
  and `doctor` reports whether they can run. Tested with simulated Claude Code, Codex and Gemini CLI input.
- MIT license, contribution guide, code of conduct, security policy and CI that runs the tests.
- Site: a privacy page, this changelog with an RSS feed, full-text library search, light mode by default
  with a remembered dark mode toggle, a proper 404 page and a social image for every library page.

### Changed

- The install command is now `npx github:samanx10/banger#cli-v3.1`. `--check` is replaced by `doctor`.
- The kit tells agents to read `skills/<name>.md`, which matches where the skills are installed.
- The docs describe the one-command setup. Internal research no longer ships in the kit.
- Site: long-term caching for versioned assets, security headers, and AI crawlers are allowed in
  `robots.txt`.

### Fixed

- Roles were installed inside the kit folder, where no tool found them.
- An update stopped completely if any kit file differed from the new version.
- `{{idea}}` and other fill-in fields showed as raw template text on the site.
- The site test counted an internal Next.js folder as a library page.

## [3.0.0] - 2026-12-14

### Changed

- One shared kit folder, `.agents/skills/banger-ui/`, for every tool, with short pointers in
  `AGENTS.md`, `CLAUDE.md` and `GEMINI.md`.
- `--preview` shows changes before writing and `--check` verifies an install.
- Site: choose a project or device install from the hero, live GitHub stars and cookieless analytics.

## [2.0.0] - 2026-12-13

### Added

- Choose a device-wide (`--global`) or project install when the CLI runs from your home folder.
- Site: static pages, metadata and a sitemap for every library resource.

## [1.0.0] - 2026-12-12

### Added

- First release: ten UI skills, five roles, templates, design references and guides, installed with
  one `npx` command instead of manual copying.
- Site with the library, a captioned setup walkthrough and the before/after demo.

[3.2.2]: https://github.com/samanx10/banger/releases/tag/cli-v3.2.2
[3.2.1]: https://github.com/samanx10/banger/releases/tag/cli-v3.2.1
[3.2.0]: https://github.com/samanx10/banger/releases/tag/cli-v3.2.0
[3.1.1]: https://github.com/samanx10/banger/releases/tag/cli-v3.1.1
[3.1.0]: https://github.com/samanx10/banger/releases/tag/cli-v3.1
[3.0.0]: https://github.com/samanx10/banger/releases/tag/cli-v3
[2.0.0]: https://github.com/samanx10/banger/releases/tag/cli-v2
[1.0.0]: https://github.com/samanx10/banger/releases/tag/cli-v1
