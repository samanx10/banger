# 10 — Troubleshooting

Start with `npx github:samanx10/banger#cli-v3.1.1 doctor`. It writes nothing, and it says what's missing and how to fix it.

---

## Installing

**`npx` says Node is too old, or prints a syntax error.**
Banger needs Node.js 22 or newer. Check with `node --version`. Install the current LTS from nodejs.org (or with a
version manager such as `nvm` or `fnm`), open a new terminal and run the command again.

**"git: command not found", or the download fails.**
The command downloads Banger from GitHub with Git. Install Git (git-scm.com), open a new terminal and retry. Behind a
company proxy, ask IT whether GitHub is reachable. No Node or Git at all? Use the zip ([02 §8](02_INSTALL_AND_SETUP.md)).

**The download is slow.**
The first run can take a minute or more while Git fetches the repo. Later runs are faster.

**It installed somewhere I didn't expect.**
Without options, Banger installs in the folder you ran it from. From your home folder it asks first. Run `doctor` to
see where it is, `uninstall` (with `--global` if needed) to remove it, then install again with `--cwd <path>` or from
inside the project.

**It says a file was edited and kept it.**
You (or a teammate) changed a Banger file. Update and uninstall keep your edits instead of overwriting them. Compare
your copy with the new one, keep what you need, then delete the file you don't want and run the command again.

**I want to see what it will do first.**
Add `--dry-run` to any command.

## The agent doesn't use Banger

**It answers as if Banger isn't there.**
1. Start a **new** session. Agents read their instructions when a session starts.
2. Run `doctor`. If the instruction block is missing, you may have used `--kit-only`; run the install again without it.
3. Say it directly: "Read `.agents/skills/banger-ui/SKILL.md` and follow it." For a global install the path is
   `~/.agents/skills/banger-ui/SKILL.md`.

**It asks me about fonts, colours or layout.**
Reply "Your call. Follow Banger's rules." If it keeps asking, it hasn't loaded the rules: see above.

**`/banger` doesn't appear.**
Claude Code and Gemini CLI: start a new session and run `doctor`. Codex reads commands only from
`~/.codex/prompts/` (a `--global` install) and names them `/prompts:banger`. Any tool: "Use Banger to …" does the
same thing.

**The roles don't show up.**
Claude Code: `/agents` should list them; if not, run `doctor`. Gemini CLI: subagent support depends on your version;
without it, the agent plays each role itself. Cursor and other tools: roles aren't installed, so ask for them by name.

## During a project

**It says it's done but there are no screenshots.**
Say "Show me the evidence." On the Standard and Full tracks, "done" needs screenshots and a critic score of 85+.

**It can't take screenshots.**
Your agent has no browser tool. Add Playwright ([03 Optional extras](03_TOOL_QUICKSTARTS.md#optional-extras-for-every-tool)),
or connect your tool's own browser feature, and ask again.

**A small fix is taking forever.**
It's probably on the Standard or Full track. Use `/banger-quick` or say "Use Banger (quick) to …".

**The score is stuck below 85.**
After two rounds that barely improve, the critic should suggest a bigger change. After 5 rounds the director comes
back to you with screenshots and two options. Pick one, or narrow the request.

**The critic changed my code.**
It shouldn't. In Claude Code the critic has no Edit tool and writes only its own report; in Gemini CLI it has no write
tools; in Codex it's read-only by instruction. Run the critique in a fresh session, or, in Claude Code, turn on strict
mode, which locks the critic to `reviews/` ([17 §1](17_STRICT_MODE_AND_ADVANCED_CHECKS.md)).

## Strict mode (only if you used `--strict`)

**The agent won't stop and keeps saying it needs a review.**
That's the gate working on a Standard or Full task (`design/TRACK`). Let it run the review round: the critic and QA
reports must pass and cite screenshots under `evidence/` that are newer than the last UI edit. It sends the agent back
at most twice per change, then lets it stop and logs "stopped UNVERIFIED" in `design/gate-log.md`. If you need to stop
now, start the tool with the environment variable `UI_HOOKS=off` for that session.

**The gate says the critic report wasn't written by design-critic (Claude Code).**
In Claude Code the critic must write `reviews/critic-round-N.md` itself. Ask the agent to rerun the design-critic agent
rather than saving or editing the report from the main session.

**The gate rejects a report that has a passing score.**
The score needs evidence: the reports must cite project-relative paths such as `evidence/round-2/home__375.png` that
exist, and any cited `axe*.json` must have no serious or critical violations.

**The agent stopped to ask a question.**
It wrote `design/ESCALATION.md` with a `question:` line. Answer it and tell the agent to continue.

**Codex ignores the hooks.**
Run `/hooks`, review the project hooks and trust them. Do it again after each update.

**The hooks don't seem to do anything.**
They fail open: if `node` isn't on your PATH or the hook script moved, every action goes ahead unchecked. Run `doctor`;
with strict mode on it reports whether `node` is on the PATH and whether the hook script exists. Also check you're in a
git repository and that the task has a Standard or Full track (`design/TRACK`); Quick changes have no gate.

## Still stuck?

Ask the agent "Explain what you're doing in simple words." If that doesn't help, open an issue at
[github.com/samanx10/banger/issues](https://github.com/samanx10/banger/issues) with the output of `doctor`, your
tool and its version, and what you asked.
