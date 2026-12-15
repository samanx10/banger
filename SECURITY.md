# Security policy

Banger's installer writes files into your projects and, with `--global`, into your home directory
(`~/.agents`, `~/.claude`, `~/.codex`, `~/.gemini`). The optional strict-mode hooks run scripts when your coding
agent uses tools. We take problems in any of these seriously.

## Supported versions

Only the latest release (the newest `cli-v*` tag) receives security fixes.

## Reporting a vulnerability

Please **do not open a public issue**. Report it privately through GitHub's private vulnerability reporting:

1. Go to the repository's **Security** tab.
2. Click **Report a vulnerability**
   (direct link: <https://github.com/samanx10/banger/security/advisories/new>).

Include what you found, how to reproduce it, the affected version (`banger doctor` prints it) and the impact
you expect. You should get a first reply within 7 days. We will keep you updated, agree on a disclosure date
with you, and credit you in the advisory unless you would rather stay anonymous.

## Scope

In scope: the installer (`install`, `update`, `uninstall`, `doctor`), files it writes, the strict-mode hooks,
and the website in this repository. Examples: writing outside the target folder, following symlinks,
overwriting user files without asking, hooks that run untrusted input, or leaking secrets.

Out of scope: what a coding agent does with the instructions, and vulnerabilities in the agents themselves.
Report those to the agent's vendor.
