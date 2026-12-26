# Contributing to Banger

Thanks for helping. Banger is a design kit for coding agents (Claude Code, Codex, Gemini CLI) plus the
installer that puts it in a project and the website at the root of this repo. Small, focused pull requests
are easiest to review.

## Development setup

You need:

- **Node 22 or newer.** The version is pinned in `.nvmrc`, so `nvm use` (or `fnm use`) picks it up.
- **pnpm 12.16.1.** The lockfile uses pnpm 12's format and older pnpm versions fail with
  `ERR_PNPM_BROKEN_LOCKFILE`. Either enable Corepack, which reads the `packageManager` field:

  ```sh
  corepack enable
  pnpm --version   # 12.16.1
  ```

  or run pnpm through npx without installing it: `npx pnpm@12.16.1 <command>`.

Then:

```sh
pnpm install --frozen-lockfile
pnpm check        # TypeScript typecheck
pnpm build        # builds the kit bundles (scripts/assets.mjs) and the static site into out/
pnpm test         # installer tests, site export tests, hook tests
```

`pnpm test` runs `scripts/run-tests.mjs`. The tests read the built kits and pages from `out/`, so build first.
If `out/` is missing, the runner builds it once for you.

### Provider checks

Run `node scripts/assets.mjs` followed by `node scripts/provider-check.mjs`. It makes a strict, kit-only install in a
temporary Git repo and home directory, then drives the real `claude`, `codex` and `gemini` binaries on PATH against a
local stub that plays the model, so it needs no account and spends no tokens. It checks that Claude Code registers the
skill, commands and roles and that Codex and Gemini CLI find the skill. It also checks that the strict hooks block a
critic's write (Claude Code and Codex) and an unreviewed finish (Gemini CLI). Exit code 2 means a CLI was missing and
was not checked. It depends on each CLI's current tool names, so a failure after a CLI upgrade needs a look at both.

The stub cannot show whether a real model picks Banger for a request. Check that by hand: open a fresh session, ask for
a small UI change without naming Banger, then try `/banger-quick` (Claude Code, Gemini CLI) or `$banger-ui` (Codex).

### Browser tests

The browser tests (Playwright + axe, several viewport widths) run against the exported site on port 4617:

```sh
pnpm build
pnpm serve                                  # terminal 1: serves out/ at http://127.0.0.1:4617/
pnpm exec playwright install chromium       # once
pnpm test:browser                           # terminal 2
```

To use an installed Chrome instead of Playwright's Chromium, set `CHROME_PATH` to its executable.
To test another URL, set `TEST_URL`.

### Trying the installer locally

After `pnpm build`, the CLI bundle is at `out/kits/banger.mjs`. Run it against a scratch folder, never your
home directory:

```sh
node out/kits/banger.mjs --cwd ../scratch-project --dry-run
node out/kits/banger.mjs --cwd ../scratch-project
node out/kits/banger.mjs doctor --cwd ../scratch-project
```

### Line endings

The repo is LF only (`.gitattributes` enforces it). The kit bundle embeds files byte for byte, so CRLF
endings would change what users get. If you cloned on Windows before `.gitattributes` existed, run
`git add --renormalize .` once.

## CI

Every pull request runs `.github/workflows/ci.yml`: typecheck, build and all tests on Ubuntu, the installer
tests on Ubuntu, Windows and macOS, and the browser tests. Please make sure `pnpm check` and `pnpm test` pass
locally before you open a PR.

## Proposing a skill

Skills are Markdown instructions that live in `agent-kit/` and are listed in `agent-kit/SKILL.md`. Before
writing one, open a feature request so we can agree on scope. A good proposal says:

- **When** an agent should read the skill (the kind of request it fits), so it can go in the routing table.
- **What it changes** in the agent's output, as concrete, checkable rules rather than adjectives.
- **What "done" looks like** and which track it belongs to (Quick, Standard or Full).
- **How you tested it**: the prompt you gave an agent, with and without the skill, and what changed.

Refer to other skills as "read `skills/<name>.md`", relative to the kit folder, never "load the <name> skill".

## Proposing a reference card

Reference cards (`agent-kit/design-intel/references/cards/`) explain why a real product's design works, so
agents can borrow the idea rather than the pixels. Start from `_TEMPLATE_card.md` and add your card to
`INDEX.md`, or open a "Submit a design reference card" issue if you would rather we write it up.

- **Original diagrams only.** Do not add screenshots, logos, icons or other assets from third-party products,
  even cropped. Describe the product in your own words and link to it. Any image must be a diagram you made.
- Write rules an agent can check (spacing scale, type sizes, states, density), not taste words.
- Say when the pattern is the wrong choice.

## Commit messages

Write one plain sentence describing the effect for users, in the present tense, without a prefix. Examples
from the history:

- `Install Banger roles where each coding agent looks for them`
- `Let visitors choose the install location in the hero and terminal`

Add a body if the reason is not obvious. Keep unrelated changes in separate commits.

## Conduct and security

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Please report security
problems privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
