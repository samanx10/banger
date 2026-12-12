#!/usr/bin/env node
// UI Excellence System — shared hook script for Claude Code, Grok Build (via Claude config),
// Gemini CLI and Codex. No dependencies. Node 18+.
//
// Usage (called by each tool's hook config):
//   node .ui-hooks/ui-hooks.mjs <tool> <check>
//   tool:  claude | gemini | codex
//   check: gate | lint | secrets | context | critic-lock
//
// Turn everything off for one session:   UI_HOOKS=off
// Turn off permanently:                   set "enabled": false in .ui-hooks/config.json

import { readFileSync, existsSync, statSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, extname, basename, relative, isAbsolute, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const [, , TOOL = 'claude', CHECK = ''] = process.argv;

// ---------- helpers ----------
function readStdin() {
  try { const raw = readFileSync(0, 'utf8'); return raw.trim() ? JSON.parse(raw) : {}; }
  catch { return {}; }
}
function loadConfig() {
  const defaults = {
    enabled: true,
    minScore: 85,
    minCategory: 6,
    maxGateBlocksPerSession: 3,
    uiExtensions: ['.tsx', '.jsx', '.vue', '.svelte', '.astro', '.css', '.scss', '.html', '.mdx'],
    ignoreDirs: ['node_modules', '.next', 'dist', 'build', 'out', 'coverage', 'evidence', 'reviews',
      'design', 'design-intel', 'templates', 'ui-system-docs', 'tests', 'e2e', '.ui-hooks',
      '.claude', '.gemini', '.codex', '.agents', 'public'],
    tokenFiles: ['tokens.css', 'tokens.json', 'globals.css', 'theme.css', 'tailwind.config.ts', 'tailwind.config.js'],
  };
  try { return { ...defaults, ...JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8')) }; }
  catch { return defaults; }
}
function gitRoot(cwd) {
  try { return execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch { return null; }
}
function safeMtime(p) { try { return statSync(p).mtimeMs; } catch { return 0; } }
function readText(p) { try { return readFileSync(p, 'utf8'); } catch { return ''; } }
function posix(p) { return p.split(sep).join('/'); }

function isIgnored(rel, cfg) {
  const parts = posix(rel).split('/');
  return parts.some((seg) => cfg.ignoreDirs.includes(seg));
}
function isUiFile(rel, cfg) {
  if (isIgnored(rel, cfg)) return false;
  const name = basename(rel);
  if (/\.(test|spec|stories)\.[a-z]+$/i.test(name)) return false;
  return cfg.uiExtensions.includes(extname(rel).toLowerCase());
}

function sessionStateFile(input) {
  const dir = join(HERE, 'state'); mkdirSync(dir, { recursive: true });
  const sid = String(input.session_id || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
  return join(dir, `${sid}.json`);
}
function readState(file) { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; } }
function writeState(file, obj) { try { writeFileSync(file, JSON.stringify(obj)); } catch {} }

// ---------- output adapters ----------
function out(obj) { process.stdout.write(JSON.stringify(obj)); process.exit(0); }
function silentAllow() { process.exit(0); }

function emitGateBlock(msg) {
  if (TOOL === 'gemini') out({ decision: 'deny', reason: msg });
  out({ decision: 'block', reason: msg }); // claude + codex (Stop)
}
function emitGateNote(msg) {
  if (TOOL === 'gemini') out({ systemMessage: msg });
  if (TOOL === 'claude') out({ systemMessage: msg });
  process.stderr.write(msg + '\n'); process.exit(0); // codex: just note
}
function emitToolDeny(msg) {
  if (TOOL === 'gemini') out({ decision: 'deny', reason: msg });
  out({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: msg } });
}
function emitAfterToolFeedback(msg) {
  if (TOOL === 'gemini') out({ hookSpecificOutput: { hookEventName: 'AfterTool', additionalContext: msg } });
  if (TOOL === 'codex') out({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: msg } });
  out({ decision: 'block', reason: msg }); // claude: reason shown next to the tool result
}
function emitContext(text) {
  if (TOOL === 'gemini') out({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } });
  process.stdout.write(text); process.exit(0); // claude + codex: plain stdout becomes context
}

// ---------- tool input normalisation ----------
function touchedFiles(input, root) {
  const ti = input.tool_input || {};
  const files = [];
  if (typeof ti.file_path === 'string') files.push(ti.file_path);
  if (typeof ti.path === 'string') files.push(ti.path);
  if (Array.isArray(ti.edits)) ti.edits.forEach((e) => e && typeof e.file_path === 'string' && files.push(e.file_path));
  // Codex apply_patch: paths live inside the patch text
  const patch = typeof ti.command === 'string' ? ti.command : (Array.isArray(ti.command) ? ti.command.join('\n') : '');
  for (const m of patch.matchAll(/^\*\*\* (?:Add|Update) File: (.+)$/gm)) files.push(m[1].trim());
  return [...new Set(files)].map((f) => (isAbsolute(f) ? f : join(root, f)));
}
function proposedText(input) {
  const ti = input.tool_input || {};
  const chunks = [];
  for (const k of ['content', 'new_string', 'command']) {
    if (typeof ti[k] === 'string') chunks.push(ti[k]);
    if (Array.isArray(ti[k])) chunks.push(ti[k].join(' '));
  }
  if (Array.isArray(ti.edits)) ti.edits.forEach((e) => e && typeof e.new_string === 'string' && chunks.push(e.new_string));
  return chunks.join('\n');
}

// ---------- checks ----------
function gate(input, cfg) {
  const cwd = input.cwd || process.cwd();
  const root = gitRoot(cwd);
  if (!root) silentAllow(); // can't detect changes without git

  // 1. Which UI files changed (uncommitted, incl. untracked)?
  let status = '';
  try { status = execFileSync('git', ['status', '--porcelain', '-uall'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); }
  catch { silentAllow(); }
  const stateFile = sessionStateFile(input);
  const state = readState(stateFile);
  const since = Number(state.start || 0); // set by the SessionStart hook; 0 = judge all uncommitted UI changes
  const changed = status.split('\n').filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop())
    .filter((rel) => isUiFile(rel, cfg))
    .filter((rel) => safeMtime(join(root, rel)) > since);
  if (changed.length === 0) silentAllow();
  const latestUi = Math.max(...changed.map((rel) => safeMtime(join(root, rel))));

  // 2. Escape hatch: the agent stopped to ask the owner something (approval gate).
  const esc = join(root, 'design', 'ESCALATION.md');
  if (safeMtime(esc) > latestUi) silentAllow();

  // 3. Loop guard per session (state loaded above).
  state.blocks = Number(state.blocks || 0);

  // 4. Evidence checks.
  const problems = [];
  const reviews = join(root, 'reviews');
  const rounds = existsSync(reviews)
    ? readdirSync(reviews).map((f) => f.match(/^critic-round-(\d+)\.md$/)).filter(Boolean).map((m) => Number(m[1]))
    : [];
  const n = rounds.length ? Math.max(...rounds) : 0;
  if (!n) {
    problems.push('No critic report found (reviews/critic-round-N.md). Run qa-auditor, then design-critic (ideally a different model family).');
  } else {
    const critic = join(reviews, `critic-round-${n}.md`);
    const qa = join(reviews, `qa-round-${n}.md`);
    const usab = join(reviews, `usability-round-${n}.md`);
    const ct = readText(critic);
    const total = Number((ct.match(/^\s*total:\s*(\d+)/mi) || [])[1] || NaN);
    const lowest = Number((ct.match(/^\s*lowest_category:\s*(\d+)/mi) || [])[1] || NaN);
    const verdict = ((ct.match(/^\s*verdict:\s*([A-Z]+)/mi) || [])[1] || '').toUpperCase();
    if (safeMtime(critic) < latestUi) problems.push(`UI files changed after critic round ${n}. Run a new review round (QA evidence + critic) on the current build.`);
    if (Number.isNaN(total)) problems.push(`Critic round ${n} has no machine-readable "total:" line in its Gate summary.`);
    else if (total < cfg.minScore) problems.push(`Critic score is ${total}/100 (needs ≥ ${cfg.minScore}). Fix the top 5 issues and run another round.`);
    if (!Number.isNaN(lowest) && lowest < cfg.minCategory) problems.push(`Lowest rubric category is ${lowest}/10 (needs ≥ ${cfg.minCategory}).`);
    if (verdict && verdict !== 'PASS') problems.push(`Critic verdict is ${verdict}, not PASS.`);
    const qt = readText(qa);
    if (!qt) problems.push(`QA report reviews/qa-round-${n}.md is missing.`);
    else {
      if (safeMtime(qa) < latestUi) problems.push(`UI files changed after QA round ${n}.`);
      const hg = ((qt.match(/^\s*hard_gates:\s*([A-Z]+)/mi) || [])[1] || '').toUpperCase();
      if (hg !== 'PASS') problems.push(`QA hard gates are "${hg || 'not recorded'}" (need "hard_gates: PASS").`);
    }
    const ut = readText(usab);
    if (ut) {
      const b = Number((ut.match(/^\s*blockers:\s*(\d+)/mi) || [])[1] || NaN);
      if (Number.isNaN(b) || b > 0) problems.push(`Usability round ${n} reports ${Number.isNaN(b) ? 'unknown' : b} Blocker friction(s).`);
    } else if (n >= 2) {
      problems.push(`No mystery-user test for round ${n} (reviews/usability-round-${n}.md). Run the usability-test skill.`);
    }
  }

  if (problems.length === 0) { writeState(stateFile, { ...state, blocks: 0 }); silentAllow(); }

  if (state.blocks >= cfg.maxGateBlocksPerSession) {
    writeState(stateFile, { ...state, blocks: 0 });
    emitGateNote(`UI gate: letting this session stop after ${cfg.maxGateBlocksPerSession} reminders, but the UI is NOT verified as done:\n- ${problems.join('\n- ')}\nDo not describe this UI as finished.`);
  }
  writeState(stateFile, { ...state, blocks: state.blocks + 1 });
  emitGateBlock(
    `UI gate (AGENTS.md "Definition of done"): UI files changed but the work isn't verified yet:\n- ${problems.join('\n- ')}\n` +
    `Keep working: run the review round, fix, repeat. If you need an owner decision (approval gate), write it to design/ESCALATION.md and then stop.`
  );
}

const LINT_RULES = [
  { re: /lorem ipsum|\bipsum dolor\b/i, msg: 'Placeholder text (lorem ipsum) — use real content (H2).' },
  { re: /\b(John|Jane) Doe\b|\bItem [0-9]+\b|\bFeature title\b/i, msg: 'Placeholder names/labels — use realistic content (H2).' },
  { re: /\bTODO\b|\bFIXME\b/, msg: 'TODO/FIXME left in UI code — finish or remove (H1/H3).' },
  { re: /href=\{?["']#["']\}?/, msg: 'Dead link href="#" (H1).' },
  { re: /on(Click|Submit|Change)=\{\s*\(\s*\w*\s*\)\s*=>\s*(\{\s*\}|null|undefined)\s*\}/, msg: 'Empty event handler — control does nothing (H1/H3).' },
  { re: /\p{Extended_Pictographic}/u, msg: 'Emoji in a component — use the project icon set (H4).' },
  { re: /(?:[\[('"]|:\s*)#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b/, msg: 'Raw hex colour — use a design token.', notIn: 'tokens' },
  { re: /\b(rgba?|hsla?|oklch)\(\s*\d/, msg: 'Raw colour function — use a design token.', notIn: 'tokens' },
  { re: /-\[\d+(\.\d+)?(px|rem)\]/, msg: 'Arbitrary Tailwind size — use the spacing/type scale.', notIn: 'tokens' },
  { re: /\b(unlock|seamless(ly)?|revolutionary|supercharge|game-?changing|cutting-edge|elevate your)\b/i, msg: 'Filler marketing words — see ux-writing skill.' },
  { re: /only \d+ left|\d+ (people|others) (are )?(viewing|looking)|hurry[,!]/i, msg: 'Possible false urgency — verify it is true and contextual (H12).' },
];

function lint(input, cfg) {
  const root = gitRoot(input.cwd || process.cwd()) || input.cwd || process.cwd();
  const files = touchedFiles(input, root).filter((abs) => isUiFile(relative(root, abs), cfg));
  if (files.length === 0) silentAllow();
  const findings = [];
  for (const abs of files) {
    const rel = posix(relative(root, abs));
    const isTokenFile = cfg.tokenFiles.includes(basename(abs));
    const lines = readText(abs).split('\n');
    lines.forEach((line, i) => {
      for (const r of LINT_RULES) {
        if (r.notIn === 'tokens' && isTokenFile) continue;
        if (/^\s*(\/\/|\/\*|\*|<!--)/.test(line) && !/TODO|FIXME/.test(r.msg)) continue; // skip comments except TODOs
        if (r.re.test(line)) findings.push(`${rel}:${i + 1} — ${r.msg}`);
      }
    });
  }
  if (findings.length === 0) silentAllow();
  const shown = findings.slice(0, 10);
  emitAfterToolFeedback(`UI slop tripwire found ${findings.length} issue(s) — fix now or justify in writing:\n- ${shown.join('\n- ')}${findings.length > 10 ? `\n- …and ${findings.length - 10} more` : ''}`);
}

const SECRET_RULES = [
  /sk-ant-[A-Za-z0-9_-]{20,}/, /\bsk-[A-Za-z0-9_-]{32,}/, /\bsk_live_[A-Za-z0-9]{16,}/, /\brk_live_[A-Za-z0-9]{16,}/,
  /AKIA[0-9A-Z]{16}/, /AIza[0-9A-Za-z_-]{35}/, /\bghp_[A-Za-z0-9]{36}\b/, /github_pat_[A-Za-z0-9_]{40,}/,
  /xox[baprs]-[A-Za-z0-9-]{10,}/, /rzp_live_[A-Za-z0-9]{10,}/, /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
];
function secrets(input) {
  const root = gitRoot(input.cwd || process.cwd()) || input.cwd || process.cwd();
  const files = touchedFiles(input, root);
  const envFile = files.find((f) => /^\.env(\..+)?$/.test(basename(f)) && !/\.(example|sample|template)$/.test(basename(f)));
  const text = proposedText(input);
  const cmd = String((input.tool_input || {}).command || '');
  if (/\bgit\s+(add|commit)\b[^\n]*\.env(?!\.(example|sample|template))\b/.test(cmd)) {
    emitToolDeny('Blocked: committing a .env file. Keep secrets out of git (AGENTS.md approval gates).');
  }
  if (envFile && /^\s*[A-Z0-9_]+\s*=\s*\S{12,}/m.test(text)) {
    emitToolDeny(`Blocked: writing real-looking secrets into ${basename(envFile)}. Ask the owner to add secrets themselves; never handle credentials without approval.`);
  }
  if (SECRET_RULES.some((re) => re.test(text))) {
    emitToolDeny('Blocked: this content looks like an API key or private key. Never write secrets into project files; use environment variables the owner sets.');
  }
  silentAllow();
}

function criticLock(input) {
  // Claude Code / Grok Build pass agent_type for subagents. Other tools: enforced by their own config.
  const agent = String(input.agent_type || '').toLowerCase();
  if (!agent) silentAllow();
  const root = gitRoot(input.cwd || process.cwd()) || input.cwd || process.cwd();
  const rels = touchedFiles(input, root).map((f) => posix(relative(root, f)));
  if (agent === 'design-critic' && rels.some((r) => !r.startsWith('reviews/'))) {
    emitToolDeny('Blocked: design-critic is read-only. Return your report; only reviews/ may be written.');
  }
  if (agent === 'qa-auditor' && rels.some((r) => !/^(evidence|tests|e2e|reviews)\//.test(r))) {
    emitToolDeny('Blocked: qa-auditor may only write to evidence/, tests/, e2e/ or reviews/. Report defects instead of fixing source.');
  }
  silentAllow();
}

function context(input) {
  // Remember when this session started, so the gate only judges UI work done in this session.
  const sf = sessionStateFile(input);
  const st = readState(sf);
  if (!st.start || input.source === 'startup' || input.source === 'clear') writeState(sf, { ...st, start: Date.now(), blocks: 0 });
  const root = gitRoot(input.cwd || process.cwd()) || input.cwd || process.cwd();
  const parts = [];
  const rec = readText(join(root, 'design-intel', 'learnings', 'critic-recurring-issues.md'));
  const watch = rec.split('\n').filter((l) => /^\|/.test(l) && /\b(WATCH|PROMOTED)\b/.test(l));
  if (watch.length) parts.push('Known weak spots to prevent (from past critic reviews):\n' + watch.slice(0, 8).join('\n'));
  const met = readText(join(root, 'design-intel', 'learnings', 'metrics.md'));
  const rows = met.split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l) && !/Project\s*\|\s*Date/.test(l));
  if (rows.length) parts.push('Recent project scores:\n' + rows.slice(-3).join('\n'));
  const prog = readText(join(root, 'PROGRESS_LOG.md'));
  const pending = prog.split('\n').filter((l) => /⏳|⚠️/.test(l));
  if (pending.length) parts.push('Open items in PROGRESS_LOG.md:\n' + pending.slice(0, 3).map((l) => l.slice(0, 160)).join('\n'));
  if (!existsSync(join(root, 'design-intel', 'owner-taste.md'))) parts.push('Owner taste profile missing — run the owner-taste skill once before the next creative direction.');
  if (!parts.length) silentAllow();
  emitContext(('UI Excellence System — session context\n' + parts.join('\n\n')).slice(0, 2500));
}

// ---------- main ----------
const cfg = loadConfig();
if (process.env.UI_HOOKS === 'off' || cfg.enabled === false) silentAllow();
const input = readStdin();
try {
  switch (CHECK) {
    case 'gate': gate(input, cfg); break;
    case 'lint': lint(input, cfg); break;
    case 'secrets': secrets(input); break;
    case 'critic-lock': criticLock(input); break;
    case 'context': context(input); break;
    default: silentAllow();
  }
} catch (e) {
  // A broken hook must never brick the agent: fail open, but say so.
  process.stderr.write(`ui-hooks (${CHECK}) error, skipped: ${e && e.message}\n`);
  process.exit(0);
}
