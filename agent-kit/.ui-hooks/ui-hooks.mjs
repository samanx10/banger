#!/usr/bin/env node
// Banger strict-mode hooks: one shared script for Claude Code (Grok Build reads the same config),
// Codex and Gemini CLI. No dependencies. Node 18+.
//
// Usage (called by each tool's hook config):
//   node .ui-hooks/ui-hooks.mjs <tool> <check>
//   tool:  claude | codex | gemini
//   check: pre | lint | gate | context        (secrets and critic-lock are kept as aliases of pre)
//
// Turn everything off for one session:   UI_HOOKS=off
// Turn off permanently:                   set "enabled": false in .ui-hooks/config.json
//
// Failure policy: every check fails OPEN. If this script crashes it prints a note to stderr and exits 0,
// so a broken or misplaced hook never blocks the agent's writes. See README.md "Failure policy".

import { readFileSync, existsSync, statSync, readdirSync, mkdirSync, writeFileSync, appendFileSync, writeSync } from 'node:fs';
import { join, dirname, extname, basename, relative, isAbsolute, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const HERE = dirname(fileURLToPath(import.meta.url));
const [, , TOOL = 'claude', CHECK_ARG = ''] = process.argv;
const CHECK = { secrets: 'pre', 'critic-lock': 'pre' }[CHECK_ARG] || CHECK_ARG;
const BIG = 1e9; // "unknown size": changes made through a shell

// ---------- helpers ----------
function readStdin() {
  let j = {};
  try { const raw = readFileSync(0, 'utf8'); j = raw.trim() ? JSON.parse(raw) : {}; } catch {}
  // Some Claude-compatible tools (e.g. Grok Build) document camelCase fields; accept both.
  const alias = { toolName: 'tool_name', toolInput: 'tool_input', toolResponse: 'tool_response', sessionId: 'session_id',
    agentType: 'agent_type', stopHookActive: 'stop_hook_active', hookEventName: 'hook_event_name' };
  for (const [c, s] of Object.entries(alias)) if (j[s] === undefined && j[c] !== undefined) j[s] = j[c];
  const ti = j.tool_input;
  if (ti && typeof ti === 'object') for (const [c, s] of [['filePath', 'file_path'], ['oldString', 'old_string'], ['newString', 'new_string']]) if (ti[s] === undefined && ti[c] !== undefined) ti[s] = ti[c];
  return j;
}
function loadConfig() {
  const defaults = {
    enabled: true,
    minScore: 85,
    minCategory: 6,
    maxGateBlocksPerChange: 2,
    quickMaxChangedFiles: 2,
    quickMaxChangedLines: 30,
    reviewsDir: 'reviews',
    evidenceDir: 'evidence',
    trackFiles: ['design/TRACK', 'design/01-brief.md'],
    escalationFile: 'design/ESCALATION.md',
    gateLog: 'design/gate-log.md',
    requireAxe: false,
    readOnlyRoles: { 'design-critic': ['reviews/'], 'qa-auditor': ['evidence/', 'tests/', 'e2e/', 'reviews/'] },
    uiExtensions: ['.tsx', '.jsx', '.vue', '.svelte', '.astro', '.css', '.scss', '.html', '.mdx'],
    ignoreDirs: ['node_modules', '.next', 'dist', 'build', 'out', 'coverage', 'evidence', 'reviews',
      'design', 'design-intel', 'templates', 'ui-system-docs', 'tests', 'e2e', '.ui-hooks',
      '.claude', '.gemini', '.codex', '.agents', '.git'],
    tokenFiles: ['tokens.css', 'tokens.json', 'globals.css', 'theme.css', 'tailwind.config.ts', 'tailwind.config.js'],
  };
  let user = {};
  try { user = JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8')); } catch {}
  const cfg = { ...defaults, ...user };
  if (user.maxGateBlocksPerSession != null && user.maxGateBlocksPerChange == null) cfg.maxGateBlocksPerChange = user.maxGateBlocksPerSession;
  return cfg;
}
function git(args, cwd) {
  try { return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); }
  catch { return null; }
}
function gitRoot(cwd) { const r = git(['rev-parse', '--show-toplevel'], cwd); return r ? resolve(r.trim()) : null; }
function projectRoot(input) {
  const cwd = input.cwd || process.cwd();
  return gitRoot(cwd) || cwd;
}
function safeMtime(p) { try { return statSync(p).mtimeMs; } catch { return 0; } }
function readText(p) { try { return readFileSync(p, 'utf8'); } catch { return ''; } }
function posix(p) { return String(p).split(sep).join('/').replace(/\\/g, '/'); }
function relTo(root, abs) { return posix(relative(root, abs)); }
function lines(s) { return String(s || '').replace(/\r\n/g, '\n').split('\n'); }
function insideRoot(rel) { return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel) && !/^[A-Za-z]:/.test(rel); }

function isIgnored(rel, cfg) {
  return posix(rel).split('/').some((seg) => cfg.ignoreDirs.includes(seg));
}
function isUiFile(rel, cfg) {
  rel = posix(rel);
  if (!rel || !insideRoot(rel) || isIgnored(rel, cfg)) return false;
  if (/\.(test|spec|stories)\.[a-z]+$/i.test(basename(rel))) return false;
  return cfg.uiExtensions.includes(extname(rel).toLowerCase());
}
function isEnvFile(p) {
  const b = basename(posix(p));
  return /^\.env(\..+)?$/.test(b) && !/\.(example|sample|template|dist|defaults)$/.test(b);
}

// State lives outside the kit (the installed kit stays unchanged): <git dir>/banger/, else the OS temp dir.
function stateDir(root) {
  const gd = git(['rev-parse', '--absolute-git-dir'], root);
  const dir = gd ? join(gd.trim(), 'banger')
    : join(tmpdir(), 'banger-ui-hooks', createHash('sha1').update(String(root)).digest('hex').slice(0, 12));
  try { mkdirSync(dir, { recursive: true }); } catch {}
  return dir;
}
function sessionFile(root, input) {
  const sid = String(input.session_id || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
  return join(stateDir(root), `session-${sid}.json`);
}
function readJson(file) { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; } }
function writeJson(file, obj) { try { writeFileSync(file, JSON.stringify(obj)); } catch {} }
function logState(root, line) { try { appendFileSync(join(stateDir(root), 'gate.log'), `${new Date().toISOString()} ${line}\n`); } catch {} }
// Bypasses the owner should see go to a project file as well as the state log.
function logProject(root, cfg, line) {
  try {
    const f = join(root, cfg.gateLog);
    mkdirSync(dirname(f), { recursive: true });
    if (!existsSync(f)) writeFileSync(f, '# Banger gate log\n\nEach time the strict-mode gate let the agent stop without a passing review, it is recorded here.\n\n');
    appendFileSync(f, `- ${new Date().toISOString()} ${line}\n`);
  } catch {}
  logState(root, line);
}

// ---------- output adapters ----------
function out(obj) { writeSync(1, JSON.stringify(obj)); process.exit(0); }
function silentAllow() { process.exit(0); }

function emitGateBlock(msg) {
  if (TOOL === 'gemini') out({ decision: 'deny', reason: msg }); // AfterAgent: retry with reason
  out({ decision: 'block', reason: msg }); // claude + codex (Stop)
}
function emitGateNote(msg) {
  if (TOOL === 'gemini' || TOOL === 'claude') out({ systemMessage: msg });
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
  writeSync(1, text); process.exit(0); // claude + codex: plain stdout becomes context
}

// ---------- tool input normalisation ----------
const SHELL_TOOLS = /^(bash|powershell|run_shell_command|shell|local_shell|exec_command|unified_exec)$/i;
function toolName(input) { return String(input.tool_name || ''); }
function isShell(input) {
  const ti = input.tool_input || {};
  if (SHELL_TOOLS.test(toolName(input))) return true;
  return !toolName(input) && typeof ti.command === 'string' && !/^\*\*\* Begin Patch/m.test(ti.command);
}
function isPowerShell(input) { return /^powershell$/i.test(toolName(input)); }
function shellCommand(input) {
  const c = (input.tool_input || {}).command;
  return Array.isArray(c) ? c.join(' ') : String(c || '');
}
function patchText(input) {
  if (isShell(input)) return '';
  const ti = input.tool_input || {};
  const c = [ti.command, ti.patch, ti.input].find((x) => typeof x === 'string') || '';
  return /^\*\*\* (Begin Patch|Add File|Update File|Delete File)/m.test(c) ? c : '';
}
// Parse an apply_patch body into { file: { added: [...], removed: [...] } }.
function parsePatch(text) {
  const files = {};
  let cur = null;
  for (const l of lines(text)) {
    const m = l.match(/^\*\*\* (Add|Update|Delete) File: (.+)$/);
    if (m) { cur = m[2].trim(); files[cur] = files[cur] || { added: [], removed: [] }; continue; }
    const mv = l.match(/^\*\*\* Move to: (.+)$/);
    if (mv && cur) { const t = mv[1].trim(); files[t] = files[cur]; cur = t; continue; }
    if (!cur || l.startsWith('***') || l.startsWith('@@')) continue;
    if (l.startsWith('+')) files[cur].added.push(l.slice(1));
    else if (l.startsWith('-')) files[cur].removed.push(l.slice(1));
  }
  return files;
}
// Files an edit tool names directly (not shell commands).
function editedFiles(input, root) {
  const ti = input.tool_input || {};
  const base = input.cwd || root;
  const files = [];
  for (const k of ['file_path', 'path', 'notebook_path', 'absolute_path']) if (typeof ti[k] === 'string') files.push(ti[k]);
  if (Array.isArray(ti.edits)) ti.edits.forEach((e) => e && typeof e.file_path === 'string' && files.push(e.file_path));
  Object.keys(parsePatch(patchText(input))).forEach((f) => files.push(f));
  return [...new Set(files)].map((f) => (isAbsolute(f) ? resolve(f) : resolve(base, f)));
}
function proposedText(input) {
  const ti = input.tool_input || {};
  const chunks = [];
  for (const k of ['content', 'new_string', 'new_source', 'command']) {
    if (typeof ti[k] === 'string') chunks.push(ti[k]);
    if (Array.isArray(ti[k])) chunks.push(ti[k].join(' '));
  }
  if (Array.isArray(ti.edits)) ti.edits.forEach((e) => e && typeof e.new_string === 'string' && chunks.push(e.new_string));
  return chunks.join('\n');
}
// Multiset difference: lines of a that are not in b.
function lineDiff(a, b) {
  const counts = new Map();
  for (const l of b) counts.set(l, (counts.get(l) || 0) + 1);
  const res = [];
  for (const l of a) { const c = counts.get(l) || 0; if (c) counts.set(l, c - 1); else res.push(l); }
  return res;
}
function churn(before, after) { return Math.max(lineDiff(after, before).length, lineDiff(before, after).length); }
// Estimated changed-line count per file for an edit tool call, computed BEFORE the edit runs.
function estimateChanges(input, root) {
  const ti = input.tool_input || {};
  const res = {};
  for (const [f, d] of Object.entries(parsePatch(patchText(input)))) res[resolve(input.cwd || root, f)] = Math.max(1, churn(d.removed, d.added));
  const pairs = [];
  if (typeof ti.old_string === 'string' || typeof ti.new_string === 'string') pairs.push([ti.old_string || '', ti.new_string || '']);
  if (Array.isArray(ti.edits)) ti.edits.forEach((e) => e && pairs.push([e.old_string || '', e.new_string || '']));
  for (const abs of editedFiles(input, root)) {
    if (res[abs] != null) continue;
    let n;
    if (typeof ti.content === 'string') n = churn(lines(readText(abs)), lines(ti.content));
    else if (pairs.length) n = pairs.reduce((s, [o, w]) => s + churn(lines(o), lines(w)), 0);
    else if (typeof ti.new_source === 'string') n = lines(ti.new_source).length;
    else n = BIG;
    res[abs] = Math.max(1, n);
  }
  return res;
}

// ---------- shell parsing (best effort; see README "What the shell checks catch") ----------
// Tokenise a bash or PowerShell command into words, separators and redirects, respecting quotes.
function lex(cmd, ps) {
  const toks = []; let buf = ''; let has = false; let q = null;
  const push = () => { if (has) toks.push({ t: 'w', v: buf }); buf = ''; has = false; };
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i];
    if (q) {
      if (c === q) q = null;
      else if (!ps && c === '\\' && q === '"' && /["\\$`]/.test(cmd[i + 1] || '')) buf += cmd[++i];
      else buf += c;
      continue;
    }
    if (c === '"' || c === "'") { q = c; has = true; continue; }
    if (!ps && c === '\\' && i + 1 < cmd.length) { if (cmd[i + 1] !== '\n') { buf += cmd[i + 1]; has = true; } i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { push(); continue; }
    if (c === '\n' || c === ';') { push(); toks.push({ t: 'op' }); continue; }
    if (c === '|' || c === '&') {
      if (c === '&' && cmd[i + 1] === '>') { push(); i++; if (cmd[i + 1] === '>') i++; toks.push({ t: 'redir' }); continue; }
      push(); if (cmd[i + 1] === c) i++; toks.push({ t: 'op' }); continue;
    }
    if (c === '>') {
      if (/^\d$/.test(buf) || buf === '*') { buf = ''; has = false; } else push();
      if (cmd[i + 1] === '>' || cmd[i + 1] === '|') i++;
      if (cmd[i + 1] === '&') { i++; while (/[0-9-]/.test(cmd[i + 1] || '')) i++; continue; } // 2>&1
      toks.push({ t: 'redir' }); continue;
    }
    if (c === '<') { push(); continue; }
    buf += c; has = true;
  }
  push();
  return toks;
}
const NULL_SINKS = /^(\/dev\/(null|stdout|stderr|tty)|nul|\$null|con)$/i;
// Drop heredoc bodies: they are data, not commands.
function stripHeredocs(cmd) {
  return cmd.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g, '$3');
}
// Returns { targets: paths written, opaque: may write in a way we can't see, git: subcommands, gitCalls }
function shellWrites(cmd, ps = false) {
  const toks = lex(stripHeredocs(cmd), ps);
  const res = { targets: [], opaque: false, git: [], gitCalls: [] };
  const segs = [[]];
  for (let i = 0; i < toks.length; i++) {
    const k = toks[i];
    if (k.t === 'op') { segs.push([]); continue; }
    if (k.t === 'redir') {
      const nx = toks[i + 1];
      if (nx && nx.t === 'w') { i++; if (!NULL_SINKS.test(nx.v)) res.targets.push(nx.v); }
      continue;
    }
    segs[segs.length - 1].push(k.v);
  }
  for (let words of segs) {
    while (words.length && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(words[0]) || /^(sudo|command|exec|env|nohup|time|xargs|&|\.)$/.test(words[0]))) words = words.slice(1);
    if (!words.length) continue;
    const prog = basename(posix(words[0])).toLowerCase().replace(/\.exe$/, '');
    const args = words.slice(1);
    const pos = args.filter((a) => !a.startsWith('-'));
    const has = (re) => args.some((a) => re.test(a));
    const valueOf = (names) => { const r = []; args.forEach((a, j) => { if (names.test(a) && args[j + 1]) r.push(args[j + 1]); }); return r; };
    switch (prog) {
      case 'tee': res.targets.push(...pos); break;
      case 'sed': case 'gsed':
        if (has(/^(-[a-zA-Z]*i|--in-place)/)) res.targets.push(...(has(/^(-e|-f|--expression|--file)/) ? pos : pos.slice(1)));
        break;
      case 'perl': case 'ruby':
        if (has(/^-[a-zA-Z]*i/)) res.targets.push(...pos.slice(1));
        else if (/\b(open|File\.write)\b/.test(args.join(' '))) res.opaque = true;
        break;
      case 'cp': case 'install': case 'ln': case 'rsync': case 'scp':
        if (pos.length) res.targets.push(pos[pos.length - 1]); break;
      case 'mv': res.targets.push(...pos); break;
      case 'rm': case 'rmdir': case 'touch': case 'mkdir': case 'truncate': case 'unlink': case 'shred':
        res.targets.push(...pos); break;
      case 'chmod': case 'chown': res.targets.push(...pos.slice(1)); break;
      case 'dd': args.forEach((a) => a.startsWith('of=') && res.targets.push(a.slice(3))); break;
      case 'patch': res.opaque = true; break;
      case 'node': case 'python': case 'python3': case 'py': case 'deno': case 'bun': case 'php':
        if (/write(File|FileSync)|appendFile|createWriteStream|copyFile|rename(Sync)?\(|rm(Sync)?\(|unlink|open\([^)]*['"][wax]|\.write_text|shutil\./.test(args.join(' '))) res.opaque = true;
        break;
      // PowerShell cmdlets and their common aliases
      case 'set-content': case 'add-content': case 'out-file': case 'clear-content': case 'sc': case 'ac': {
        const named = valueOf(/^-(path|literalpath|filepath)$/i);
        res.targets.push(...(named.length ? named : pos.slice(0, 1))); break;
      }
      case 'new-item': case 'ni': case 'remove-item': case 'ri': case 'del': case 'erase': case 'rd': case 'rename-item': case 'ren': {
        const named = valueOf(/^-(path|literalpath)$/i);
        res.targets.push(...(named.length ? named : pos.slice(0, 1))); break;
      }
      case 'copy-item': case 'cpi': case 'copy': case 'move-item': case 'mi': case 'move': {
        const dest = valueOf(/^-destination$/i);
        const named = valueOf(/^-(path|literalpath)$/i);
        const positional = pos.filter((p) => !dest.includes(p) && !named.includes(p));
        res.targets.push(...(dest.length ? dest : positional.slice(-1)));
        if (/^(move-item|mi|move)$/.test(prog)) res.targets.push(...(named.length ? named : positional.slice(0, 1)));
        break;
      }
      case 'git': {
        let j = 0;
        while (j < args.length && args[j].startsWith('-')) j += /^-(C|c)$/.test(args[j]) ? 2 : 1;
        const sub = args[j];
        if (sub) { res.git.push(sub); res.gitCalls.push({ sub, args: args.slice(j + 1) }); }
        break;
      }
      default: break;
    }
  }
  for (const t of res.targets) if (/[$`*?]/.test(t) && !NULL_SINKS.test(t)) res.opaque = true;
  return res;
}
function shellOf(input) { return shellWrites(shellCommand(input), isPowerShell(input)); }

// ---------- state recording (runs in the PreToolUse hook) ----------
function recordTouches(input, root, cfg) {
  const sf = sessionFile(root, input);
  const st = readJson(sf);
  st.touched = st.touched || {};
  let changed = false;
  const add = (abs, n) => {
    const rel = relTo(root, abs);
    if (!isUiFile(rel, cfg)) return;
    st.touched[rel] = Math.min(BIG, (st.touched[rel] || 0) + n); changed = true;
  };
  if (isShell(input)) shellOf(input).targets.forEach((t) => add(resolve(input.cwd || root, t), BIG));
  else for (const [abs, n] of Object.entries(estimateChanges(input, root))) add(abs, n);
  if (changed) writeJson(sf, st);
}
// Who last wrote each review file. Only Claude Code reports agent_type; elsewhere nothing is recorded.
function recordAuthors(input, root, cfg) {
  if (TOOL !== 'claude' && !input.agent_type) return;
  const agent = String(input.agent_type || 'main').toLowerCase();
  const files = isShell(input) ? shellOf(input).targets.map((t) => resolve(input.cwd || root, t)) : editedFiles(input, root);
  const prefix = cfg.reviewsDir.replace(/\/?$/, '/');
  const rels = files.map((f) => relTo(root, f)).filter((r) => r.startsWith(prefix));
  if (!rels.length) return;
  const af = join(stateDir(root), 'authors.json');
  const a = readJson(af);
  for (const r of rels) a[r] = { agent, at: Date.now() };
  writeJson(af, a);
}

// ---------- secrets ----------
const SECRET_RULES = [
  /sk-ant-[A-Za-z0-9_-]{20,}/, /\bsk-[A-Za-z0-9_-]{32,}/, /\bsk_live_[A-Za-z0-9]{16,}/, /\brk_live_[A-Za-z0-9]{16,}/,
  /AKIA[0-9A-Z]{16}/, /AIza[0-9A-Za-z_-]{35}/, /\bghp_[A-Za-z0-9]{36}\b/, /github_pat_[A-Za-z0-9_]{40,}/,
  /xox[baprs]-[A-Za-z0-9-]{10,}/, /rzp_live_[A-Za-z0-9]{10,}/, /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
];
function secrets(input, root) {
  const text = proposedText(input);
  if (isShell(input)) {
    const sw = shellOf(input);
    const envT = sw.targets.find((t) => isEnvFile(t));
    if (envT) emitToolDeny(`Blocked: shell write to ${basename(posix(envT))}. Ask the owner to put secrets in .env files themselves; never handle credentials without approval.`);
    for (const call of sw.gitCalls) gitSecretCheck(call, input, root);
  } else {
    const envFile = editedFiles(input, root).find((f) => isEnvFile(f));
    if (envFile && /^\s*[A-Z0-9_]+\s*=\s*\S{12,}/m.test(text)) {
      emitToolDeny(`Blocked: writing real-looking secrets into ${basename(envFile)}. Ask the owner to add secrets themselves; never handle credentials without approval.`);
    }
  }
  if (SECRET_RULES.some((re) => re.test(text))) {
    emitToolDeny('Blocked: this content looks like an API key or private key. Never write secrets into project files; use environment variables the owner sets.');
  }
}
function envFilesInStatus(root) {
  const st = git(['status', '--porcelain', '-uall'], root) || '';
  return st.split('\n').filter(Boolean)
    .map((l) => ({ code: l.slice(0, 2), rel: l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop() }))
    .filter((e) => isEnvFile(e.rel));
}
function gitSecretCheck({ sub, args }, input, root) {
  if (sub === 'add' || sub === 'stage') {
    const named = args.filter((a) => !a.startsWith('-') && isEnvFile(a));
    if (named.length) emitToolDeny(`Blocked: staging ${named.join(', ')}. Keep secrets out of git.`);
    const envs = envFilesInStatus(root);
    if (!envs.length) return;
    const broad = args.some((a) => /^(-A|--all|-u|--update|\.|\*|:\/|:\/\*|\.\/)$/.test(a) || /^-[a-zA-Z]*A/.test(a));
    const specs = args.filter((a) => !a.startsWith('-')).map((a) => relTo(root, resolve(input.cwd || root, a)));
    const hit = broad ? envs : envs.filter((e) => specs.some((s) => s === '' || e.rel === s || e.rel.startsWith(s.replace(/\/?$/, '/'))));
    if (hit.length) emitToolDeny(`Blocked: this git add would stage ${hit.map((e) => e.rel).join(', ')}. Stage files by name and add .env files to .gitignore.`);
  }
  if (sub === 'commit') {
    const staged = (git(['diff', '--cached', '--name-only'], root) || '').split('\n').filter((f) => f && isEnvFile(f));
    if (staged.length) emitToolDeny(`Blocked: ${staged.join(', ')} is staged. Unstage it (git restore --staged) before committing.`);
    if (args.some((a) => a === '--all' || /^-[a-zA-Z]*a/.test(a))) {
      const tracked = envFilesInStatus(root).filter((e) => e.code !== '??');
      if (tracked.length) emitToolDeny(`Blocked: git commit -a would commit ${tracked.map((e) => e.rel).join(', ')}.`);
    }
  }
}

// ---------- read-only roles ----------
function readOnlyLock(input, root, cfg) {
  // Only Claude Code passes agent_type (inside subagents). Codex and Gemini tool hooks carry no agent name;
  // there the role instructions and tool lists keep the critic read-only.
  const agent = String(input.agent_type || '').toLowerCase();
  const allowed = cfg.readOnlyRoles[agent];
  if (!agent || !allowed) return;
  const where = allowed.join(', ');
  const ok = (abs) => { const r = relTo(root, abs); return !insideRoot(r) || allowed.some((p) => (r + '/').startsWith(p.replace(/\/?$/, '/'))); };
  if (isShell(input)) {
    const sw = shellOf(input);
    const mutating = sw.git.find((s) => /^(add|stage|commit|checkout|switch|restore|reset|stash|apply|am|merge|rebase|cherry-pick|revert|clean|mv|rm|pull|push|tag|branch|worktree)$/.test(s));
    if (mutating) emitToolDeny(`Blocked: ${agent} is read-only and may not run git ${mutating}. Report findings instead.`);
    if (sw.opaque) emitToolDeny(`Blocked: ${agent} is read-only and this command may write files in a way the hook can't check. Write only to ${where}, with a plain redirect or the Write tool.`);
    const bad = sw.targets.map((t) => resolve(input.cwd || root, t)).filter((abs) => !ok(abs));
    if (bad.length) emitToolDeny(`Blocked: ${agent} is read-only; this command writes ${relTo(root, bad[0])}. It may write only to ${where}.`);
    return;
  }
  const bad = editedFiles(input, root).filter((abs) => !ok(abs));
  if (bad.length) emitToolDeny(`Blocked: ${agent} is read-only; it may write only to ${where}. Report defects instead of fixing source.`);
}

function pre(input, cfg) {
  const root = projectRoot(input);
  try { recordTouches(input, root, cfg); } catch {}
  try { recordAuthors(input, root, cfg); } catch {}
  secrets(input, root);
  readOnlyLock(input, root, cfg);
  silentAllow();
}

// ---------- gate (Stop / AfterAgent) ----------
function declaredTrack(root, cfg) {
  for (const f of cfg.trackFiles) {
    const t = readText(join(root, f));
    if (!t) continue;
    const m = t.match(/^\s*[*_]*track[*_]*:\s*[*_]*\s*(quick|standard|full)\b/im) || (/TRACK$/.test(f) ? t.match(/^\s*(quick|standard|full)\b/i) : null);
    if (m) return m[1].toLowerCase();
  }
  return null;
}
function evidenceRefs(text, cfg) {
  const dir = cfg.evidenceDir.replace(/\/$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:^|[\\s(\\[\`'"|:,<>])(?:\\.\\/)?(${dir}\\/[^\\s)\\]\`'"|,<>]+)`, 'g');
  return [...new Set([...String(text).matchAll(re)].map((m) => m[1].replace(/[.;:]+$/, '')))];
}
// UI files this session changed: those the agent touched (recorded by the PreToolUse hook), plus any
// uncommitted UI file modified after SessionStart. Old dirty files from before the session are ignored.
function changedUiFiles(root, st, cfg) {
  const set = new Map();
  for (const [rel, n] of Object.entries(st.touched || {})) if (isUiFile(rel, cfg)) set.set(rel, n);
  if (st.start) {
    const status = git(['status', '--porcelain', '-uall'], root) || '';
    for (const l of status.split('\n').filter(Boolean)) {
      const rel = l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop();
      if (!isUiFile(rel, cfg) || set.has(rel) || safeMtime(join(root, rel)) <= st.start) continue;
      const ns = git(['diff', 'HEAD', '--numstat', '--', rel], root);
      let n;
      if (ns && ns.trim()) { const [a, d] = ns.trim().split(/\s+/); n = Math.max(Number(a) || 0, Number(d) || 0); }
      else n = lines(readText(join(root, rel))).length;
      set.set(rel, n);
    }
  }
  return [...set.entries()].filter(([rel]) => safeMtime(join(root, rel)) > 0);
}
function gate(input, cfg) {
  const root = gitRoot(input.cwd || process.cwd());
  if (!root) silentAllow(); // can't judge changes without git
  const sf = sessionFile(root, input);
  const st = readJson(sf);
  const changed = changedUiFiles(root, st, cfg);
  if (!changed.length) silentAllow();
  const latestUi = Math.max(...changed.map(([rel]) => safeMtime(join(root, rel))));
  const totalLines = changed.reduce((s, [, n]) => Math.min(BIG, s + n), 0);

  // 1. Track. The kit writes design/TRACK ("standard" or "full") when a Standard or Full task starts.
  //    No track file = Quick track (or not a Banger task): self-check only, no critic round.
  //    A Standard task whose whole change is still tiny is treated as Quick too (quickMaxChanged*; set 0 to disable).
  //    Full is never downgraded.
  const declared = declaredTrack(root, cfg);
  const small = changed.length <= cfg.quickMaxChangedFiles && totalLines <= cfg.quickMaxChangedLines;
  const track = !declared ? 'quick' : (declared === 'standard' && small ? 'quick' : declared);
  if (track === 'quick') {
    if (st.quickFor !== latestUi) {
      st.quickFor = latestUi; writeJson(sf, st);
      logState(root, `quick track (${!declared ? 'no track file' : declared === 'quick' ? 'declared' : `small change: ${changed.length} file(s), ~${totalLines} line(s)`}): critic gate skipped`);
    }
    silentAllow();
  }

  // 2. Explicit escalation: an owner question newer than the last UI edit. Logged, never silent.
  const problems = [];
  const esc = join(root, cfg.escalationFile);
  if (safeMtime(esc) > latestUi) {
    const q = ((readText(esc).match(/^\s*[*_]*question[*_]*:\s*(.+)$/im) || [])[1] || '').trim();
    if (q.length >= 20) {
      if (st.escalatedFor === latestUi) silentAllow();
      st.escalatedFor = latestUi; writeJson(sf, st);
      logProject(root, cfg, `ESCALATION bypass (${track} track, ${changed.length} UI file(s)): ${q.slice(0, 200)}`);
      emitGateNote(`Banger gate: stopping for an owner decision (${cfg.escalationFile}). The UI is NOT verified. Question: ${q.slice(0, 300)}`);
    }
    problems.push(`${cfg.escalationFile} has no "question:" line of at least 20 characters, so it can't be used to stop. Write the exact decision you need from the owner.`);
  }

  // 3. Evidence-backed review.
  problems.push(...reviewProblems(root, cfg, track, latestUi));
  if (problems.length === 0) { st.gate = { ui: latestUi, blocks: 0, passed: true }; writeJson(sf, st); silentAllow(); }

  // 4. Loop guard: honour stop_hook_active, and remind at most maxGateBlocksPerChange times per UI change.
  //    The counter only resets when the UI changes again, so an idle follow-up turn is not blocked forever.
  const g = st.gate && st.gate.ui === latestUi ? st.gate : { ui: latestUi, blocks: 0 };
  const release = () => {
    if (!g.released) {
      g.released = true; st.gate = g; writeJson(sf, st);
      logProject(root, cfg, `stopped UNVERIFIED (${track} track): ${problems[0]}`);
      emitGateNote(`Banger gate: letting the agent stop, but the UI is NOT verified as done:\n- ${problems.join('\n- ')}\nDo not describe this UI as finished.`);
    }
    silentAllow();
  };
  if (input.stop_hook_active === true || input.stop_hook_active === 'true') release();
  if (g.blocks >= cfg.maxGateBlocksPerChange) release();
  g.blocks += 1; st.gate = g; writeJson(sf, st);
  emitGateBlock(
    `Banger gate (${track} track): UI files changed but the work isn't verified yet:\n- ${problems.join('\n- ')}\n` +
    `Keep working: run the review round, fix, repeat. If you need an owner decision, write it to ${cfg.escalationFile} as a "question:" line, then stop.`
  );
}
function reviewProblems(root, cfg, track, latestUi) {
  const problems = [];
  const rd = cfg.reviewsDir.replace(/\/$/, '');
  const reviews = join(root, rd);
  const rounds = existsSync(reviews)
    ? readdirSync(reviews).map((f) => f.match(/^critic-round-(\d+)\.md$/)).filter(Boolean).map((m) => Number(m[1]))
    : [];
  const n = rounds.length ? Math.max(...rounds) : 0;
  if (!n) return [`No critic report found (${rd}/critic-round-N.md). Run qa-auditor, then design-critic.`];
  const criticRel = `${rd}/critic-round-${n}.md`;
  const critic = join(root, criticRel);
  const ct = readText(critic);
  const total = Number((ct.match(/^\s*total:\s*(\d+)/mi) || [])[1] || NaN);
  const lowest = Number((ct.match(/^\s*lowest_category:\s*(\d+)/mi) || [])[1] || NaN);
  const verdict = ((ct.match(/^\s*verdict:\s*([A-Za-z]+)/mi) || [])[1] || '').toUpperCase();
  if (safeMtime(critic) < latestUi) problems.push(`UI files changed after critic round ${n}. Run a new review round (QA evidence + critic) on the current build.`);
  if (Number.isNaN(total)) problems.push(`Critic round ${n} has no "total:" line in its Gate summary.`);
  else if (total < cfg.minScore) problems.push(`Critic score is ${total}/100 (needs ${cfg.minScore} or more). Fix the top 5 issues and run another round.`);
  if (!Number.isNaN(lowest) && lowest < cfg.minCategory) problems.push(`Lowest rubric category is ${lowest}/10 (needs ${cfg.minCategory} or more).`);
  if (verdict !== 'PASS') problems.push(`Critic verdict is ${verdict || 'not recorded'}, not PASS.`);

  // Authorship: where the tool reported who wrote the critic report (Claude Code), it must be design-critic.
  const author = readJson(join(stateDir(root), 'authors.json'))[criticRel];
  if (author && author.agent !== 'design-critic') problems.push(`${criticRel} was last written by "${author.agent}", not design-critic. The design-critic subagent must write its own report.`);

  // Evidence: the reports must cite files under evidence/ that exist, including a screenshot newer than the last UI change.
  const qaRel = `${rd}/qa-round-${n}.md`;
  const qt = readText(join(root, qaRel));
  const criticRefs = evidenceRefs(ct, cfg);
  const refs = [...new Set([...criticRefs, ...evidenceRefs(qt, cfg)])];
  const exists = (r) => existsSync(join(root, r));
  const missing = refs.filter((r) => !exists(r));
  const shots = refs.filter((r) => exists(r) && /\.(png|jpe?g|webp|avif)$/i.test(r));
  if (missing.length) problems.push(`Reports cite evidence that doesn't exist: ${missing.slice(0, 3).join(', ')}${missing.length > 3 ? ` (+${missing.length - 3} more)` : ''}.`);
  if (!criticRefs.some(exists)) problems.push(`Critic round ${n} cites no existing evidence files (e.g. ${cfg.evidenceDir}/round-${n}/<screen>__375.png). Scores must point at real screenshots.`);
  else if (!shots.some((r) => safeMtime(join(root, r)) >= latestUi)) problems.push(`No screenshot cited in round ${n} is newer than the last UI change. Capture fresh evidence.`);
  const axe = refs.filter((r) => exists(r) && /axe[^/]*\.json$/i.test(r));
  for (const a of axe) {
    try {
      const j = JSON.parse(readText(join(root, a)));
      const v = Array.isArray(j) ? j.flatMap((x) => (x && x.violations) || []) : (j.violations || []);
      const bad = v.filter((x) => /^(serious|critical)$/i.test((x && x.impact) || ''));
      if (bad.length) problems.push(`${a} has ${bad.length} serious/critical accessibility violation(s).`);
    } catch { problems.push(`${a} is not valid axe JSON.`); }
  }
  if (cfg.requireAxe && !axe.length) problems.push(`QA round ${n} cites no axe output (${cfg.evidenceDir}/round-${n}/axe.json).`);

  if (!qt) problems.push(`QA report ${qaRel} is missing.`);
  else {
    if (safeMtime(join(root, qaRel)) < latestUi) problems.push(`UI files changed after QA round ${n}.`);
    const hg = ((qt.match(/^\s*hard_gates:\s*([A-Za-z]+)/mi) || [])[1] || '').toUpperCase();
    if (hg !== 'PASS') problems.push(`QA hard gates are "${hg || 'not recorded'}" (need "hard_gates: PASS").`);
  }

  const ut = readText(join(root, `${rd}/usability-round-${n}.md`));
  if (ut) {
    const b = Number((ut.match(/^\s*blockers:\s*(\d+)/mi) || [])[1] || NaN);
    if (Number.isNaN(b) || b > 0) problems.push(`Usability round ${n} reports ${Number.isNaN(b) ? 'unknown' : b} Blocker friction(s).`);
  } else if (track === 'full') {
    problems.push(`The Full track needs a usability test for round ${n} (${rd}/usability-round-${n}.md). Read skills/usability-test.md.`);
  }
  return problems;
}

// ---------- lint (PostToolUse / AfterTool): only the lines this edit added ----------
const COLOR_PROPS = 'colou?r|background(?:-color)?|bg|fill|stroke|border(?:-[a-z]+)*|outline(?:-color)?|box-shadow|text-shadow|shadow|accent(?:-color)?|caret(?:-color)?|stop-color|text-decoration-color';
const HEX = '#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\\b';
const LINT_RULES = [
  { re: /lorem ipsum|\bipsum dolor\b/i, msg: 'Placeholder text (lorem ipsum): use real content (H2).' },
  { re: /\b(John|Jane) Doe\b|\bItem [0-9]+\b|\bFeature title\b/i, msg: 'Placeholder names/labels: use realistic content (H2).' },
  { re: /\bTODO\b|\bFIXME\b/, msg: 'TODO/FIXME left in UI code: finish or remove (H1/H3).', inComments: true },
  { re: /href=\{?["']#["']\}?/, msg: 'Dead link href="#" (H1).' },
  { re: /on(Click|Submit|Change)=\{\s*\(\s*\w*\s*\)\s*=>\s*(\{\s*\}|null|undefined)\s*\}/, msg: 'Empty event handler: control does nothing (H1/H3).' },
  // Emoji-presentation characters only. Text symbols such as © ® ™ are fine.
  { re: /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u, msg: 'Emoji in a component: use the project icon set (H4).' },
  // Hex only in a colour context (CSS property, custom property, style key, SVG attribute, Tailwind [#..]), so href="#add" is fine.
  { re: new RegExp(`(?:(?:\\b(?:${COLOR_PROPS})|--[\\w-]+)\\s*[:=]\\s*[{("'\`]*\\s*(?:[\\w.%(),-]+\\s+){0,4}|\\[)${HEX}`, 'i'), msg: 'Raw hex colour: use a design token.', notIn: 'tokens' },
  { re: /\b(rgba?|hsla?|oklch)\(\s*\d/, msg: 'Raw colour function: use a design token.', notIn: 'tokens' },
  { re: /-\[\d+(\.\d+)?(px|rem)\]/, msg: 'Arbitrary Tailwind size: use the spacing/type scale.', notIn: 'tokens' },
  { re: /\b(unlock|seamless(ly)?|revolutionary|supercharge|game-?changing|cutting-edge|elevate your)\b/i, msg: 'Filler marketing words: read skills/ux-writing.md.' },
  { re: /only \d+ left|\d+ (people|others) (are )?(viewing|looking)|hurry[,!]/i, msg: 'Possible false urgency: verify it is true and contextual (H12).' },
];
export function lintLine(line, isTokenFile = false) {
  const hits = [];
  const comment = /^\s*(\/\/|\/\*|\*|<!--|\{\s*\/\*)/.test(line);
  for (const r of LINT_RULES) {
    if (r.notIn === 'tokens' && isTokenFile) continue;
    if (comment && !r.inComments) continue;
    if (r.re.test(line)) hits.push(r.msg);
  }
  return hits;
}
// Lines this tool call added to a file (never the untouched rest of the file).
function addedLines(input, abs, rel, root) {
  const ti = input.tool_input || {};
  const tr = input.tool_response || {};
  for (const [f, d] of Object.entries(parsePatch(patchText(input)))) if (resolve(input.cwd || root, f) === abs) return lineDiff(d.added, d.removed);
  if (Array.isArray(tr.structuredPatch) && tr.structuredPatch.length) {
    return tr.structuredPatch.flatMap((h) => (h.lines || []).filter((l) => l.startsWith('+')).map((l) => l.slice(1)));
  }
  const pairs = [];
  if (typeof ti.new_string === 'string') pairs.push([ti.old_string || '', ti.new_string]);
  if (Array.isArray(ti.edits)) ti.edits.forEach((e) => e && typeof e.new_string === 'string' && pairs.push([e.old_string || '', e.new_string]));
  if (pairs.length) return pairs.flatMap(([o, w]) => lineDiff(lines(w), lines(o)));
  if (typeof ti.content === 'string') {
    const head = git(['show', `HEAD:${rel}`], root);
    return head == null ? lines(ti.content) : lineDiff(lines(ti.content), lines(head));
  }
  return [];
}
function lint(input, cfg) {
  const root = projectRoot(input);
  const files = editedFiles(input, root).filter((abs) => isUiFile(relTo(root, abs), cfg));
  if (files.length === 0) silentAllow();
  const findings = [];
  for (const abs of files) {
    const rel = relTo(root, abs);
    const isTokenFile = cfg.tokenFiles.includes(basename(abs));
    const added = new Map();
    for (const l of addedLines(input, abs, rel, root)) if (l.trim()) added.set(l, (added.get(l) || 0) + 1);
    if (!added.size) continue;
    lines(readText(abs)).forEach((line, i) => {
      const c = added.get(line);
      if (!c) return;
      added.set(line, c - 1);
      for (const msg of lintLine(line, isTokenFile)) findings.push(`${rel}:${i + 1} ${msg}`);
    });
  }
  if (findings.length === 0) silentAllow();
  const shown = findings.slice(0, 10);
  emitAfterToolFeedback(`Banger UI tripwire found ${findings.length} issue(s) in the lines you just wrote. Fix them now or justify in writing:\n- ${shown.join('\n- ')}${findings.length > 10 ? `\n- …and ${findings.length - 10} more` : ''}`);
}

// ---------- context (SessionStart) ----------
function context(input) {
  const root = projectRoot(input);
  // Remember when this session started, so the gate only judges UI work done in this session.
  const sf = sessionFile(root, input);
  const st = readJson(sf);
  if (!st.start || input.source === 'startup' || input.source === 'clear') writeJson(sf, { start: Date.now(), touched: {} });
  const parts = [];
  const rec = readText(join(root, 'design-intel', 'learnings', 'critic-recurring-issues.md'));
  const watch = rec.split('\n').filter((l) => /^\|/.test(l) && /\b(WATCH|PROMOTED)\b/.test(l));
  if (watch.length) parts.push('Known weak spots to prevent (from past critic reviews):\n' + watch.slice(0, 8).join('\n'));
  const met = readText(join(root, 'design-intel', 'learnings', 'metrics.md'));
  const rows = met.split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l) && !/Project\s*\|\s*Date/.test(l));
  if (rows.length) parts.push('Recent project scores:\n' + rows.slice(-3).join('\n'));
  if (!parts.length) silentAllow();
  emitContext(('Banger: session context\n' + parts.join('\n\n')).slice(0, 2500));
}

// ---------- main ----------
const cfg = loadConfig();
if (process.env.UI_HOOKS === 'off' || cfg.enabled === false) silentAllow();
const input = readStdin();
try {
  switch (CHECK) {
    case 'pre': pre(input, cfg); break;
    case 'gate': gate(input, cfg); break;
    case 'lint': lint(input, cfg); break;
    case 'context': context(input); break;
    default: silentAllow();
  }
} catch (e) {
  // A broken hook must never brick the agent: fail open, but say so.
  process.stderr.write(`ui-hooks (${CHECK}) error, skipped: ${e && e.message}\n`);
  process.exit(0);
}
