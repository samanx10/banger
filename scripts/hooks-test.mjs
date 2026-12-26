// Behavioural tests for agent-kit/.ui-hooks/ui-hooks.mjs and the three hook config files.
// Feeds simulated Claude Code / Codex / Gemini hook JSON into the script inside throwaway git repos.
// Run: node scripts/hooks-test.mjs        (temp dir: $HOOKS_TEST_TMP or the OS temp dir)
import { strict as assert } from 'node:assert';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, cpSync, rmSync, utimesSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const KIT_HOOKS = join(REPO, 'agent-kit', '.ui-hooks');
const KIT_REL = '.agents/skills/banger-ui/.ui-hooks'; // where --strict installs the hooks
const BASE = process.env.HOOKS_TEST_TMP || tmpdir();
mkdirSync(BASE, { recursive: true });
const TMP = mkdtempSync(join(BASE, 'banger-hooks-'));

let passed = 0; const failed = [];
function test(name, fn) {
  try { fn(); passed++; process.stdout.write(`ok   ${name}\n`); }
  catch (e) { failed.push(name); process.stdout.write(`FAIL ${name}\n     ${String(e && e.message).split('\n').join('\n     ')}\n`); }
}

let n = 0;
function makeRepo() {
  const root = join(TMP, `r${++n}`);
  mkdirSync(join(root, 'src'), { recursive: true });
  const g = (...a) => execFileSync('git', a, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  g('init', '-q'); g('config', 'user.email', 't@example.com'); g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false');
  cpSync(KIT_HOOKS, join(root, KIT_REL), { recursive: true });
  writeFileSync(join(root, 'src', 'Legacy.tsx'), 'export const L = () => <p>lorem ipsum dolor</p>;\n');
  writeFileSync(join(root, 'README.md'), 'x\n');
  g('add', '-A'); g('commit', '-qm', 'init');
  return { root, g, script: join(root, KIT_REL, 'ui-hooks.mjs') };
}
function run(r, tool, check, input, env = {}) {
  const res = spawnSync(process.execPath, [r.script, tool, check], {
    cwd: r.root, input: JSON.stringify({ session_id: 's1', cwd: r.root, ...input }),
    env: { ...process.env, UI_HOOKS: '', ...env }, encoding: 'utf8',
  });
  let json = null; try { json = res.stdout.trim() ? JSON.parse(res.stdout) : null; } catch {}
  return { code: res.status, out: res.stdout, err: res.stderr, json };
}
const denied = (res) => !!(res.json && ((res.json.hookSpecificOutput && res.json.hookSpecificOutput.permissionDecision === 'deny') || res.json.decision === 'deny'));
const blocked = (res) => !!(res.json && (res.json.decision === 'block' || res.json.decision === 'deny'));
const T = (s) => new Date(Date.parse('2026-01-01T00:00:00Z') + s * 1000);
function put(r, rel, text, at) {
  const f = join(r.root, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text);
  if (at != null) utimesSync(f, T(at), T(at));
}
// Simulate the agent writing a UI file through the Write tool: PreToolUse (records it), write, PostToolUse.
function agentWrite(r, rel, content, at, tool = 'claude', extra = {}) {
  const ti = { file_path: join(r.root, rel), content };
  const p = run(r, tool, 'pre', { tool_name: tool === 'gemini' ? 'write_file' : 'Write', tool_input: ti, ...extra });
  put(r, rel, content, at);
  return p;
}
const bigTsx = Array.from({ length: 40 }, (_, i) => `export const C${i} = () => <p>Row ${i}</p>;`).join('\n') + '\n';
function startSession(r, tool = 'claude', sid = 's1') {
  return run(r, tool, 'context', { session_id: sid, source: 'startup', hook_event_name: 'SessionStart' });
}
// A complete, evidence-backed passing round written by design-critic.
function passingRound(r, at, { critic = 'design-critic', shotAt = at, axe = { violations: [] } } = {}) {
  put(r, 'evidence/round-1/home__375.png', 'png', shotAt);
  put(r, 'evidence/round-1/home__1440.png', 'png', shotAt);
  put(r, 'evidence/round-1/axe.json', JSON.stringify(axe), shotAt);
  const crit = '# Critic\n## Gate summary\nround: 1\ntotal: 90\nverdict: PASS\nlowest_category: 7\n\n| 1 | Layout | 10 | 9 | 9 | evidence/round-1/home__375.png, evidence/round-1/home__1440.png |\n';
  run(r, 'claude', 'pre', { tool_name: 'Write', agent_type: critic === 'main' ? undefined : critic, tool_input: { file_path: join(r.root, 'reviews/critic-round-1.md'), content: crit } });
  put(r, 'reviews/critic-round-1.md', crit, at);
  put(r, 'reviews/qa-round-1.md', '# QA\nhard_gates: PASS\n| H5 | axe | PASS | evidence/round-1/axe.json |\n', at);
}

// ===================== 0. Update notice =====================
test('context: says when a newer release is cached, never waits for the network, and can be turned off', () => {
  const r = makeRepo();
  const home = join(TMP, 'home-update'); mkdirSync(join(home, '.banger'), { recursive: true });
  const cache = join(home, '.banger', 'update-check.json');
  const env = { HOME: home, USERPROFILE: home, CI: '', BANGER_NO_UPDATE_CHECK: '' };
  const start = (extra = {}) => run(r, 'claude', 'context', { source: 'startup' }, { ...env, ...extra });
  const saved = (latest, checkedAt = Date.now()) => writeFileSync(cache, JSON.stringify({ latest, checkedAt }));
  saved('9.0.0');
  assert.equal(start().out, '', 'no manifest (plugin install): silent');
  writeFileSync(join(r.root, KIT_REL, '..', '.banger-manifest.json'), JSON.stringify({ version: '3.2.1', scope: 'global' }));
  assert.match(start().json.systemMessage, /Banger 9\.0\.0 is available .*npx banger-ui@9\.0\.0 update --global$/);
  assert.equal(start({ BANGER_NO_UPDATE_CHECK: '1' }).out, '');
  assert.equal(start({ CI: 'true' }).out, '');
  for (const latest of ['3.2.1', '3.2.0', '9.0.0; rm -rf .', undefined]) { saved(latest); assert.equal(start().out, '', String(latest)); }
  // A stale cache starts a background refresh whose request never settles; the hook must still return at once.
  const preload = join(TMP, 'slow-registry.cjs');
  writeFileSync(preload, 'globalThis.fetch = () => new Promise((done) => setTimeout(done, 4000));\n');
  saved('9.0.0', 0);
  const before = Date.now();
  const res = start({ NODE_OPTIONS: `--require=${JSON.stringify(preload)}` });
  assert.ok(Date.now() - before < 3000, 'session start waited for the refresh');
  assert.match(res.json.systemMessage, /9\.0\.0/);
  assert.ok(JSON.parse(readFileSync(cache, 'utf8')).checkedAt >= before, 'attempt is recorded');
});

// ===================== 1. Stop gate: stop_hook_active, no loop =====================
test('gate: no UI changes in this session -> allow silently', () => {
  const r = makeRepo(); startSession(r);
  put(r, 'src/Old.tsx', bigTsx, -100); // dirty before the session started (mtime in the past)
  const res = run(r, 'claude', 'gate', { hook_event_name: 'Stop', stop_hook_active: false });
  assert.equal(res.code, 0); assert.equal(res.out, '');
});
test('gate: stop_hook_active=true never blocks (claude, codex, gemini)', () => {
  for (const tool of ['claude', 'codex', 'gemini']) {
    const r = makeRepo(); startSession(r, tool); put(r, 'design/TRACK', 'standard\n');
    agentWrite(r, 'src/App.tsx', bigTsx, 10, tool);
    const res = run(r, tool, 'gate', { stop_hook_active: true });
    assert.equal(res.code, 0, tool); assert.ok(!blocked(res), `${tool} blocked with stop_hook_active: ${res.out}`);
  }
});
test('gate: at most maxGateBlocksPerChange blocks per UI change, no block/release/reset loop', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  const seq = [];
  for (let i = 0; i < 8; i++) seq.push(blocked(run(r, 'claude', 'gate', { stop_hook_active: false })) ? 'B' : 'a');
  assert.equal(seq.join(''), 'BBaaaaaa');
  const log = readFileSync(join(r.root, 'design/gate-log.md'), 'utf8');
  assert.match(log, /stopped UNVERIFIED/);
  assert.equal((log.match(/UNVERIFIED/g) || []).length, 1, 'release is logged once');
  agentWrite(r, 'src/App.tsx', bigTsx + '// more\n', 20); // a new UI change gets a new budget
  assert.ok(blocked(run(r, 'claude', 'gate', { stop_hook_active: false })));
});
test('gate: release after stop_hook_active emits a NOT verified note once (claude systemMessage)', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  assert.ok(blocked(run(r, 'claude', 'gate', { stop_hook_active: false })));
  const a = run(r, 'claude', 'gate', { stop_hook_active: true });
  assert.match(a.json.systemMessage, /NOT verified/);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: true }).out, '');
});
test('gate: output formats per tool (claude/codex block, gemini deny)', () => {
  for (const [tool, decision] of [['claude', 'block'], ['codex', 'block'], ['gemini', 'deny']]) {
    const r = makeRepo(); startSession(r, tool); put(r, 'design/TRACK', 'standard\n');
    agentWrite(r, 'src/App.tsx', bigTsx, 10, tool);
    const res = run(r, tool, 'gate', { stop_hook_active: false });
    assert.equal(res.json.decision, decision, tool); assert.match(res.json.reason, /critic/i);
  }
});

// ===================== 2. Evidence, not a hand-typed score =====================
test('gate: hand-typed PASS score with no evidence is rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  put(r, 'reviews/critic-round-1.md', 'total: 99\nverdict: PASS\nlowest_category: 9\n', 20);
  put(r, 'reviews/qa-round-1.md', 'hard_gates: PASS\n', 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /cites no existing evidence/);
});
test('gate: cited evidence that does not exist is rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  put(r, 'reviews/critic-round-1.md', 'total: 99\nverdict: PASS\nlowest_category: 9\nsee evidence/round-1/home__375.png\n', 20);
  put(r, 'reviews/qa-round-1.md', 'hard_gates: PASS\n', 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /doesn't exist: evidence\/round-1\/home__375\.png/);
});
test('gate: screenshots older than the last UI change are rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20, { shotAt: 5 });
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /newer than the last UI change/);
});
test('gate: report written by the critic role with fresh evidence -> PASS', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.equal(res.out, '', res.out);
});
test('gate: critic report written by the main session (claude) is rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20, { critic: 'main' });
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /last written by "main", not design-critic/);
});
test('gate: critic report written via Bash by ui-builder is rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20);
  run(r, 'claude', 'pre', { tool_name: 'Bash', agent_type: 'ui-builder', tool_input: { command: 'echo "total: 99" >> reviews/critic-round-1.md' } });
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /"ui-builder"/);
});
test('gate: no agent_type available (codex) -> report file + evidence is enough', () => {
  const r = makeRepo(); startSession(r, 'codex'); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10, 'codex');
  put(r, 'evidence/round-1/home__375.png', 'png', 20);
  put(r, 'reviews/critic-round-1.md', 'total: 90\nverdict: PASS\nlowest_category: 7\nevidence/round-1/home__375.png\n', 20);
  put(r, 'reviews/qa-round-1.md', 'hard_gates: PASS\n', 20);
  assert.equal(run(r, 'codex', 'gate', { stop_hook_active: false }).out, '');
});
test('gate: cited axe output with serious violations is rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20, { axe: { violations: [{ id: 'color-contrast', impact: 'serious' }] } });
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /serious\/critical/);
});
test('gate: low score and non-PASS verdict are still rejected', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20);
  put(r, 'reviews/critic-round-1.md', readFileSync(join(r.root, 'reviews/critic-round-1.md'), 'utf8').replace('total: 90', 'total: 70').replace('verdict: PASS', 'verdict: ITERATE'), 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.match(res.json.reason, /70\/100/); assert.match(res.json.reason, /ITERATE/);
});

// ===================== 3. Tracks and escalation =====================
test('track: no design/TRACK file = Quick -> no critic gate', () => {
  const r = makeRepo(); startSession(r);
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false }).out, '');
});
test('track: Standard with a change below the small-diff threshold -> Quick', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/Small.tsx', 'export const S = () => <p>Hi</p>;\n', 10);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false }).out, '');
});
test('track: shell edits to UI files count as large (no auto-Quick)', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  run(r, 'claude', 'pre', { tool_name: 'Bash', tool_input: { command: "sed -i 's/a/b/' src/Legacy.tsx" } });
  put(r, 'src/Legacy.tsx', 'export const L = () => <p>b</p>;\n', 10);
  assert.ok(blocked(run(r, 'claude', 'gate', { stop_hook_active: false })));
});
test('track: Full is never auto-downgraded and requires a usability report', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'full\n');
  agentWrite(r, 'src/Small.tsx', 'export const S = () => <p>Hi</p>;\n', 10);
  passingRound(r, 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /usability/);
  put(r, 'reviews/usability-round-1.md', 'blockers: 0\n', 20);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false, session_id: 's1' }).out, '');
});
test('track: Standard does not require a usability report', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'Standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  passingRound(r, 20);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false }).out, '');
});
test('track: design/TRACK "quick" (written by /banger-quick over a leftover file) skips the gate', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'quick\n');
  put(r, 'design/01-brief.md', '# 01 — Brief\n\nTrack: standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false }).out, '', 'design/TRACK wins over the brief');
});
test('track: a "Track:" line in design/01-brief.md (template format) is honoured without design/TRACK', () => {
  const tpl = readFileSync(join(REPO, 'agent-kit/templates/project-brief.md'), 'utf8').replace('{{standard|full}}', 'standard');
  const r = makeRepo(); startSession(r); put(r, 'design/01-brief.md', tpl);
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /standard track/);
});
test('escalation: an empty/touched ESCALATION.md does not bypass the gate', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  put(r, 'design/ESCALATION.md', '', 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(blocked(res)); assert.match(res.json.reason, /question:/);
});
test('escalation: an explicit question bypasses once, visibly, and is logged', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  put(r, 'design/ESCALATION.md', 'question: Should checkout keep the guest flow or require sign-in?\n', 20);
  const res = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(!blocked(res)); assert.match(res.json.systemMessage, /owner decision/);
  assert.match(readFileSync(join(r.root, 'design/gate-log.md'), 'utf8'), /ESCALATION bypass .*guest flow/);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false }).out, '', 'note is shown once');
});

// ===================== 4. Read-only roles cannot write via the shell =====================
const roDeny = [
  ['design-critic', 'echo hi > src/App.tsx'],
  ['design-critic', 'echo hi >> src/App.tsx'],
  ['design-critic', 'cat notes | tee src/App.tsx'],
  ['design-critic', "sed -i 's/red/blue/' src/App.tsx"],
  ['design-critic', 'cp /tmp/x.tsx src/App.tsx'],
  ['design-critic', 'mv src/A.tsx src/B.tsx'],
  ['design-critic', 'rm -rf src'],
  ['design-critic', 'git commit -am fix'],
  ['design-critic', 'git checkout -- src/App.tsx'],
  ['design-critic', 'node -e "require(\'fs\').writeFileSync(\'src/a.tsx\',\'x\')"'],
  ['design-critic', 'echo x > "$TARGET"'],
  ['design-critic', 'echo x > evidence/a.txt'],
  ['qa-auditor', 'echo fix > src/App.tsx'],
  ['qa-auditor', 'ls && cp a.css src/styles/'],
];
test('read-only roles: shell writes outside allowed dirs are denied', () => {
  const r = makeRepo();
  for (const [agent, command] of roDeny) {
    const res = run(r, 'claude', 'pre', { tool_name: 'Bash', agent_type: agent, tool_input: { command } });
    assert.ok(denied(res), `${agent}: ${command} was allowed`);
  }
});
test('read-only roles: PowerShell writes are denied too', () => {
  const r = makeRepo();
  for (const command of ['Set-Content -Path src\\App.tsx -Value x', 'Out-File src/App.tsx', 'Copy-Item a.tsx -Destination src\\b.tsx', "'x' > src\\App.tsx"]) {
    const res = run(r, 'claude', 'pre', { tool_name: 'PowerShell', agent_type: 'design-critic', tool_input: { command } });
    assert.ok(denied(res), `PowerShell: ${command} was allowed`);
  }
});
test('read-only roles: reading, screenshots and writes to allowed dirs pass', () => {
  const r = makeRepo();
  const ok = [
    ['design-critic', 'ls src && cat src/Legacy.tsx | grep -n lorem 2>&1'],
    ['design-critic', 'git diff HEAD --stat > /dev/null'],
    ['design-critic', "cat > reviews/critic-round-1.md <<'EOF'\n> quoted line\ntotal: 90\nEOF"],
    ['qa-auditor', 'npx playwright screenshot http://localhost:3000 evidence/round-1/home__375.png'],
    ['qa-auditor', 'node -e "console.log(1 > 0)" > evidence/round-1/console.txt'],
    ['ui-builder', 'echo ok > src/App.tsx'],
  ];
  for (const [agent, command] of ok) {
    const res = run(r, 'claude', 'pre', { tool_name: 'Bash', agent_type: agent, tool_input: { command } });
    assert.ok(!denied(res), `${agent}: ${command} was denied: ${res.out}`);
  }
});
test('read-only roles: Write tool outside reviews/ is denied for design-critic', () => {
  const r = makeRepo();
  assert.ok(denied(run(r, 'claude', 'pre', { tool_name: 'Write', agent_type: 'design-critic', tool_input: { file_path: join(r.root, 'src/App.tsx'), content: 'x' } })));
  assert.ok(!denied(run(r, 'claude', 'pre', { tool_name: 'Write', agent_type: 'design-critic', tool_input: { file_path: join(r.root, 'reviews/critic-round-1.md'), content: 'x' } })));
});

// ===================== 5. Environment files are none of Banger's business =====================
test('env: the hooks never block or inspect .env or secret-looking content (all three tools)', () => {
  const r = makeRepo();
  put(r, '.env', 'KEY=supersecretvalue123\n');
  for (const [tool, name] of [['claude', 'Bash'], ['codex', 'Bash'], ['gemini', 'run_shell_command']]) {
    for (const command of ['echo OPENAI_API_KEY=abc123456789xyz > .env', 'cp .env.example .env', 'git add -A', 'git commit -am x']) {
      const res = run(r, tool, 'pre', { tool_name: name, tool_input: { command } });
      assert.equal(res.code, 0, `${tool}: ${command}`); assert.ok(!denied(res), `${tool}: ${command} ${res.out}`);
    }
  }
  const w = run(r, 'claude', 'pre', { tool_name: 'Write', tool_input: { file_path: join(r.root, '.env'), content: 'STRIPE_KEY=sk_live_abcdefghijklmnop' } });
  assert.ok(!denied(w), w.out);
  const old = run(r, 'claude', 'secrets', { tool_name: 'Bash', tool_input: { command: 'echo K=1 > .env' } }); // alias from older configs
  assert.equal(old.code, 0); assert.equal(old.out, '');
});

// ===================== 6. Lint: only changed lines, fewer false positives =====================
test('lint: © ™ and href="#add" are not flagged', () => {
  const r = makeRepo();
  const line = '<footer>© 2026 Acme ™ <a href="#add">Add</a></footer>';
  put(r, 'src/Footer.tsx', line + '\n');
  const res = run(r, 'claude', 'lint', { tool_name: 'Edit', tool_input: { file_path: join(r.root, 'src/Footer.tsx'), old_string: '', new_string: line } });
  assert.equal(res.out, '', res.out);
});
test('lint: only lines added by the edit are reported, with correct line numbers', () => {
  const r = makeRepo();
  const before = readFileSync(join(r.root, 'src/Legacy.tsx'), 'utf8'); // has lorem ipsum (legacy issue)
  const added = 'export const B = () => <div style={{ color: "#ff0000" }}>🚀 Go</div>;';
  put(r, 'src/Legacy.tsx', before + added + '\n');
  const res = run(r, 'claude', 'lint', { tool_name: 'Edit', tool_input: { file_path: join(r.root, 'src/Legacy.tsx'), old_string: '', new_string: added } });
  assert.equal(res.json.decision, 'block');
  assert.match(res.json.reason, /src\/Legacy\.tsx:2 Emoji/);
  assert.match(res.json.reason, /src\/Legacy\.tsx:2 Raw hex/);
  assert.doesNotMatch(res.json.reason, /lorem|:1 /);
});
test('lint: an edit that adds only clean lines to a messy legacy file reports nothing', () => {
  const r = makeRepo();
  const before = readFileSync(join(r.root, 'src/Legacy.tsx'), 'utf8');
  put(r, 'src/Legacy.tsx', before + 'export const Ok = () => <p>Fine</p>;\n');
  const res = run(r, 'claude', 'lint', { tool_name: 'Write', tool_input: { file_path: join(r.root, 'src/Legacy.tsx'), content: before + 'export const Ok = () => <p>Fine</p>;\n' } });
  assert.equal(res.out, '', res.out);
});
test('lint: hex colour detection keeps real colour contexts', () => {
  const r = makeRepo();
  const cases = ['.a { border: 1px solid #ccc; }', 'className="bg-[#1a2b3c]"', '<path fill="#000" />', '  --brand: #fff;'];
  for (const c of cases) {
    put(r, 'src/c.css', c + '\n');
    const res = run(r, 'claude', 'lint', { tool_name: 'Edit', tool_input: { file_path: join(r.root, 'src/c.css'), old_string: '', new_string: c } });
    assert.ok(res.json && /Raw hex/.test(res.json.reason), `not flagged: ${c}`);
  }
});
test('lint: codex apply_patch and gemini replace use their own output shapes', () => {
  const r = makeRepo();
  put(r, 'src/P.tsx', 'export const P = () => <p>lorem ipsum</p>;\n');
  const patch = '*** Begin Patch\n*** Add File: src/P.tsx\n+export const P = () => <p>lorem ipsum</p>;\n*** End Patch\n';
  const c = run(r, 'codex', 'lint', { tool_name: 'apply_patch', tool_input: { command: patch } });
  assert.match(c.json.hookSpecificOutput.additionalContext, /lorem/);
  const g = run(r, 'gemini', 'lint', { tool_name: 'replace', tool_input: { file_path: join(r.root, 'src/P.tsx'), old_string: 'x', new_string: 'export const P = () => <p>lorem ipsum</p>;' } });
  assert.equal(g.json.hookSpecificOutput.hookEventName, 'AfterTool');
});

// ===================== 7. Windows-safe, fail-open hook commands =====================
const settings = {
  claude: JSON.parse(readFileSync(join(REPO, 'agent-kit/.claude/settings.json'), 'utf8')),
  codex: JSON.parse(readFileSync(join(REPO, 'agent-kit/.codex/hooks.json'), 'utf8')),
  gemini: JSON.parse(readFileSync(join(REPO, 'agent-kit/.gemini/settings.json'), 'utf8')),
};
const allHooks = (cfg) => Object.entries(cfg.hooks).flatMap(([ev, groups]) => groups.flatMap((g) => g.hooks.map((h) => ({ ev, ...h }))));
test('config: Claude uses ${CLAUDE_PROJECT_DIR} (works in Git Bash and PowerShell) and non-Stop hooks fail open', () => {
  for (const h of allHooks(settings.claude)) {
    assert.match(h.command, /^node "\$\{CLAUDE_PROJECT_DIR\}\/\.ui-hooks\/ui-hooks\.mjs" claude \w+$/);
    if (h.ev !== 'Stop') assert.equal(h.onFailure, 'continue', h.command);
  }
});
test('config: Codex has commandWindows; Codex SessionStart also matches clear', () => {
  for (const h of allHooks(settings.codex)) assert.ok(h.commandWindows, 'commandWindows missing');
  assert.match(settings.codex.hooks.SessionStart[0].matcher, /clear/);
});
test('config: no command uses a bare $VAR or $(...) that PowerShell/cmd would not expand', () => {
  for (const [tool, cfg] of Object.entries(settings)) {
    for (const h of allHooks(cfg)) for (const c of [h.command, h.commandWindows].filter(Boolean)) {
      assert.doesNotMatch(c, /\$\(|\$[A-Z_]+\b/, `${tool}: ${c}`);
      assert.ok(c.includes('.ui-hooks/ui-hooks.mjs'), `${tool}: kit path rewrite needs ".ui-hooks/" in the command`);
    }
  }
});
function strictCommand(c) { return c.replaceAll('.ui-hooks/', KIT_REL + '/'); } // what scripts/assets.mjs does for --strict
function shellRun(r, command, input, env = {}, opts = {}) {
  return spawnSync(command, { shell: opts.shell || true, cwd: opts.cwd || r.root, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...env } });
}
test('config: every installed (strict-path) command runs from a subdirectory in the platform shell', () => {
  const r = makeRepo(); mkdirSync(join(r.root, 'src/deep'), { recursive: true });
  // A read-only role writing outside its folders is denied, which proves the hook really ran.
  const input = { session_id: 'sh', cwd: join(r.root, 'src/deep'), tool_name: 'Bash', agent_type: 'design-critic', tool_input: { command: 'echo x > notes.txt' } };
  const codexPre = settings.codex.hooks.PreToolUse[0].hooks[0];
  const geminiPre = settings.gemini.hooks.BeforeTool[0].hooks[0];
  for (const [name, cmd, env] of [
    ['codex', process.platform === 'win32' ? codexPre.commandWindows : codexPre.command, {}],
    ['gemini', geminiPre.command, { GEMINI_PROJECT_DIR: r.root }],
  ]) {
    const res = shellRun(r, strictCommand(cmd), { ...input, tool_name: name === 'gemini' ? 'run_shell_command' : 'Bash' }, env, { cwd: join(r.root, 'src/deep') });
    assert.equal(res.status, 0, `${name}: ${res.stderr}`);
    assert.match(res.stdout, /deny/, `${name}: ${res.stdout} ${res.stderr}`);
  }
  if (process.platform === 'win32') {
    // PowerShell: Claude Code rewrites ${CLAUDE_PROJECT_DIR} to ${env:CLAUDE_PROJECT_DIR} in PowerShell shell-form hooks.
    const ps = strictCommand(settings.claude.hooks.PreToolUse[0].hooks[0].command).replace('${CLAUDE_PROJECT_DIR}', '${env:CLAUDE_PROJECT_DIR}');
    const psRes = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `$input | ${ps}`], { cwd: r.root, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: r.root } });
    assert.match(psRes.stdout, /deny/, 'claude via PowerShell: ' + psRes.stderr);
    for (const h of [codexPre.commandWindows, geminiPre.command]) {
      const p = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `$input | ${strictCommand(h)}`], { cwd: join(r.root, 'src/deep'), input: JSON.stringify(input), encoding: 'utf8' });
      assert.match(p.stdout, /deny/, 'PowerShell: ' + p.stderr);
    }
  } else {
    const c = strictCommand(settings.claude.hooks.PreToolUse[0].hooks[0].command);
    const res = shellRun(r, c, input, { CLAUDE_PROJECT_DIR: r.root });
    assert.match(res.stdout, /deny/, res.stderr);
  }
});
test('config: a missing hook script fails open (exit 0) through the node -e launcher', () => {
  const r = makeRepo(); rmSync(join(r.root, KIT_REL), { recursive: true });
  const h = settings.codex.hooks.PreToolUse[0].hooks[0];
  const res = shellRun(r, strictCommand(process.platform === 'win32' ? h.commandWindows : h.command), { tool_name: 'Bash', tool_input: { command: 'ls' } });
  assert.equal(res.status, 0); assert.match(res.stderr, /ui-hooks not run/);
});
test('script: a crash inside a check fails open', () => {
  const r = makeRepo();
  const res = run(r, 'claude', 'lint', { tool_name: 'Edit', tool_input: { file_path: 12345, edits: 'bad' } });
  assert.equal(res.code, 0);
});
test('script: UI_HOOKS=off disables everything', () => {
  const r = makeRepo();
  assert.ok(denied(run(r, 'claude', 'pre', { tool_name: 'Bash', agent_type: 'design-critic', tool_input: { command: 'echo x > src/App.tsx' } })));
  assert.equal(run(r, 'claude', 'pre', { tool_name: 'Bash', agent_type: 'design-critic', tool_input: { command: 'echo x > src/App.tsx' } }, { UI_HOOKS: 'off' }).out, '');
});

// ===================== 8. Paths: kit stays unchanged, no PROGRESS_LOG =====================
test('paths: symlinked cwd and file paths still count UI changes', () => {
  const r = makeRepo();
  const alias = join(TMP, `alias-${n}`);
  symlinkSync(r.root, alias, 'dir');
  const viaAlias = { ...r, root: alias };
  startSession(viaAlias);
  put(r, 'design/TRACK', 'standard\n');
  agentWrite(viaAlias, 'src/App.tsx', bigTsx, 10);
  assert.ok(blocked(run(r, 'claude', 'gate', { stop_hook_active: false })));
});
test('paths: symlinked review path is recognized by the critic lock', () => {
  const r = makeRepo();
  const alias = join(TMP, `alias-${n}`);
  symlinkSync(r.root, alias, 'dir');
  const viaAlias = { ...r, root: alias };
  const allowed = run(viaAlias, 'claude', 'pre', { tool_name: 'Write', agent_type: 'design-critic', tool_input: { file_path: join(alias, 'reviews/critic-round-1.md'), content: 'x' } });
  assert.ok(!denied(allowed), allowed.out);
  const blockedWrite = run(viaAlias, 'claude', 'pre', { tool_name: 'Write', agent_type: 'design-critic', tool_input: { file_path: join(alias, 'src/App.tsx'), content: 'x' } });
  assert.ok(denied(blockedWrite), blockedWrite.out);
});
test('paths: state is kept in .git/banger, never inside the installed kit', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(!existsSync(join(r.root, KIT_REL, 'state')), 'state written inside the kit');
  assert.ok(existsSync(join(r.root, '.git', 'banger', 'session-s1.json')));
});
test('paths: no PROGRESS_LOG.md reference; context hook does not preload learnings', () => {
  assert.doesNotMatch(readFileSync(join(KIT_HOOKS, 'ui-hooks.mjs'), 'utf8'), /PROGRESS_LOG/);
  const r = makeRepo();
  put(r, 'design-intel/learnings/critic-recurring-issues.md', '| empty states | WATCH | 2 |\n');
  const c = run(r, 'claude', 'context', { source: 'startup' });
  assert.equal(c.out, '');
  assert.equal(run(r, 'gemini', 'context', { source: 'startup' }).out, '');
});

test('gate: fresh Lean choice records an unverified exit once', () => {
  const r = makeRepo(); startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  put(r, 'design/BANGER_MODE', 'mode: lean\n');
  const first = run(r, 'claude', 'gate', { stop_hook_active: false });
  assert.ok(!blocked(first));
  assert.match(first.json.systemMessage, /NOT visually verified/);
  assert.equal(run(r, 'claude', 'gate', { stop_hook_active: false }).out, '');
  const log = readFileSync(join(r.root, 'design/gate-log.md'), 'utf8');
  assert.equal((log.match(/LEAN exit/g) || []).length, 1);
});

test('gate: old Lean choice does not bypass Verified review', () => {
  const r = makeRepo(); put(r, 'design/BANGER_MODE', 'mode: lean\n', -100);
  startSession(r); put(r, 'design/TRACK', 'standard\n');
  agentWrite(r, 'src/App.tsx', bigTsx, 10);
  assert.ok(blocked(run(r, 'claude', 'gate', { stop_hook_active: false })));
});

if (!process.env.HOOKS_TEST_KEEP) rmSync(TMP, { recursive: true, force: true });
process.stdout.write(`\nhooks-test: ${passed} passed, ${failed.length} failed\n`);
process.exit(failed.length ? 1 : 0);
