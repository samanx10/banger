// Run after scripts/assets.mjs. Drives the real provider CLIs against a strict, kit-only install in a disposable
// home. A local stub plays the model, so no account, network or tokens are needed.
// Exit 0: every provider was checked. 1: a check failed. 2: nothing failed, but a CLI was missing.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { once } from "node:events";
import { createServer } from "node:http";
import { createInterface } from "node:readline";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const home = realpathSync(mkdtempSync(join(tmpdir(), "banger-provider-")));
const project = join(home, "project with spaces");
const app = join(project, "App.tsx");
const env = {
  PATH: process.env.PATH,
  SystemRoot: process.env.SystemRoot,
  HOME: home,
  USERPROFILE: home,
  CODEX_HOME: join(home, ".codex"),
  CLAUDE_CONFIG_DIR: join(home, ".claude"),
  XDG_CONFIG_HOME: join(home, ".config"),
  DISABLE_TELEMETRY: "1",
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  BANGER_NO_UPDATE_CHECK: "1",
  NO_COLOR: "1",
};
const roles = [
  "design-critic",
  "qa-auditor",
  "systems-designer",
  "ui-builder",
  "ui-director",
];
const commands = ["banger", "banger-critique", "banger-quick", "banger-retro"];
const skipped = [];
let requests = [];
let reply; // (request body, request number) => the stub model's next move

// ---------- stub model: one server speaking the three provider APIs ----------
const sse = (res, events) => {
  res.writeHead(200, { "content-type": "text/event-stream" });
  for (const [type, data] of events)
    res.write(
      (type ? "event: " + type + "\n" : "") +
        "data: " +
        JSON.stringify(data) +
        "\n\n",
    );
  res.end();
};

function anthropic(res, move) {
  const block = move
    ? {
        type: "tool_use",
        id: "toolu_" + requests.length,
        name: move.name,
        input: {},
      }
    : { type: "text", text: "" };
  const delta = move
    ? { type: "input_json_delta", partial_json: JSON.stringify(move.args) }
    : { type: "text_delta", text: "done" };
  const message = {
    id: "msg_" + requests.length,
    type: "message",
    role: "assistant",
    model: "stub",
    content: [],
    stop_reason: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  };
  sse(
    res,
    [
      ["message_start", { message }],
      ["content_block_start", { index: 0, content_block: block }],
      ["content_block_delta", { index: 0, delta }],
      ["content_block_stop", { index: 0 }],
      [
        "message_delta",
        {
          delta: { stop_reason: move ? "tool_use" : "end_turn" },
          usage: { output_tokens: 1 },
        },
      ],
      ["message_stop", {}],
    ].map(([type, data]) => [type, { type, ...data }]),
  );
}

function responses(res, move) {
  const id = "r" + requests.length;
  const item = move
    ? {
        type: "function_call",
        call_id: move.id,
        name: move.name,
        namespace: move.namespace,
        arguments: JSON.stringify(move.args),
      }
    : {
        type: "message",
        role: "assistant",
        id: "m" + id,
        content: [{ type: "output_text", text: "done" }],
      };
  sse(
    res,
    [
      { type: "response.created", response: { id } },
      { type: "response.output_item.done", item },
      {
        type: "response.completed",
        response: {
          id,
          usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 },
        },
      },
    ].map((data) => [data.type, data]),
  );
}

function gemini(res, move) {
  const part = move
    ? { functionCall: { name: move.name, args: move.args } }
    : { text: "done" };
  sse(res, [
    [
      null,
      {
        candidates: [
          {
            content: { role: "model", parts: [part] },
            finishReason: "STOP",
            index: 0,
          },
        ],
      },
    ],
  ]);
}

const server = createServer((req, res) => {
  let text = "";
  req.on("data", (chunk) => (text += chunk));
  req.on("end", () => {
    const api = /\/v1\/messages(\?|$)/.test(req.url)
      ? anthropic
      : req.url.endsWith("/responses")
        ? responses
        : /streamGenerateContent/.test(req.url)
          ? gemini
          : null;
    if (!api) {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end('{"input_tokens":1,"totalTokens":1}');
    }
    requests.push(JSON.parse(text));
    api(res, reply(requests.at(-1), requests.length));
  });
});

// ---------- helpers ----------
function available(command) {
  const result = spawnSync(command, ["--version"], {
    cwd: project,
    env,
    encoding: "utf8",
    timeout: 20000,
  });
  if (result.error?.code === "ENOENT") {
    skipped.push(command);
    console.log(command + ": NOT CHECKED, executable unavailable");
    return false;
  }
  assert.equal(result.status, 0, command + " --version: " + result.stderr);
  return true;
}

// Asynchronous, because the stub model has to answer while the CLI runs.
async function run(command, args, extra = {}) {
  requests = [];
  rmSync(app, { force: true });
  const child = spawn(command, args, {
    cwd: project,
    env: { ...env, ...extra },
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 90000,
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => (stdout += chunk));
  child.stderr.on("data", (chunk) => (stderr += chunk));
  const [status] = await once(child, "close");
  assert.equal(
    status,
    0,
    command + " " + args[0] + ": " + stderr + stdout.slice(-2000),
  );
  return stdout;
}

// ---------- providers ----------
async function checkClaude(url) {
  if (!available("claude")) return;
  const report = JSON.parse(
    await run("claude", [
      "plugin",
      "validate",
      join(root, "plugins/banger-ui"),
      "--profile",
      "directory",
      "--strict",
      "--json",
    ]),
  );
  assert.deepEqual(
    report.provides.commands.sort(),
    commands.map((name) => "banger-ui:" + name),
  );
  assert.deepEqual(
    report.provides.agents.sort(),
    roles.map((name) => "banger-ui:" + name),
  );
  console.log("Claude Code: the plugin passes the directory validator");

  reply = (body) => {
    const last = JSON.stringify(body.messages.at(-1).content);
    if (last.includes('"tool_result"')) return;
    if (JSON.stringify(body.system).includes("skills/ruthless-critic.md"))
      return {
        name: "Write",
        args: { file_path: app, content: "critic edit" },
      };
    return {
      name: "Agent",
      args: {
        subagent_type: "design-critic",
        description: "review",
        prompt: "review",
        run_in_background: false,
      },
    };
  };
  const out = await run(
    "claude",
    [
      "-p",
      "review",
      "--output-format",
      "stream-json",
      "--verbose",
      "--permission-mode",
      "acceptEdits",
    ],
    {
      ANTHROPIC_BASE_URL: url,
      ANTHROPIC_API_KEY: "stub",
    },
  );
  const init = out
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .find((event) => event.subtype === "init");
  for (const role of roles)
    assert.ok(
      init.agents.includes(role),
      "Claude Code did not register " + role,
    );
  for (const name of commands)
    assert.ok(
      init.slash_commands.includes(name),
      "Claude Code did not register /" + name,
    );
  assert.ok(
    init.skills.includes("banger-ui"),
    "Claude Code did not register the banger-ui skill",
  );
  console.log(
    "Claude Code: a --kit-only install registers the skill, four commands and five roles",
  );
  assert.ok(
    JSON.stringify(requests).includes("Blocked: design-critic is read-only"),
    "Claude Code did not block the critic",
  );
  assert.ok(!existsSync(app), "the critic edit reached disk");
  console.log(
    "Claude Code: the strict hook blocked a design-critic subagent's Write",
  );
}

async function codexSkills(trust) {
  const child = spawn("codex", ["app-server", "-c", trust], {
    cwd: project,
    env,
    stdio: ["pipe", "pipe", "ignore"],
    timeout: 15000,
  });
  const closed = once(child, "close");
  const send = (message) => child.stdin.write(JSON.stringify(message) + "\n");
  try {
    send({
      id: 1,
      method: "initialize",
      params: { clientInfo: { name: "banger", version: "1.0" } },
    });
    for await (const line of createInterface({ input: child.stdout })) {
      if (!line) continue;
      const response = JSON.parse(line);
      if (response.id === 1) {
        send({ method: "initialized", params: {} });
        send({ id: 2, method: "skills/list", params: { cwds: [project] } });
      }
      if (response.id === 2)
        return response.result.data.flatMap((entry) => entry.skills);
    }
    throw Error("Codex exited before returning skills/list.");
  } finally {
    child.stdin.end();
    child.kill();
    await closed;
  }
}

async function checkCodex(url) {
  if (!available("codex")) return;
  writeFileSync(
    join(env.CODEX_HOME, "config.toml"),
    [
      'model = "gpt-5-codex"',
      'model_provider = "stub"',
      "[model_providers.stub]",
      'name = "stub"',
      "base_url = " + JSON.stringify(url + "/v1"),
      'env_key = "STUB_KEY"',
      'wire_api = "responses"',
      "[projects." + JSON.stringify(project) + "]",
      'trust_level = "trusted"',
    ].join("\n"),
  );
  const skills = await codexSkills(
    "projects." + JSON.stringify(project) + '.trust_level="trusted"',
  );
  const path = join(project, ".agents", "skills", "banger-ui", "SKILL.md");
  assert.ok(
    skills.some((s) => s.name === "banger-ui" && s.path === path && s.enabled),
    "Codex did not discover the project skill",
  );
  console.log("Codex: skills/list includes the project banger-ui skill");

  reply = (body, number) => {
    const last = JSON.stringify(body.input.at(-1));
    if (number === 1)
      return {
        id: "spawn",
        name: "spawn_agent",
        namespace: "multi_agent_v1",
        args: { agent_type: "design-critic", message: "CRITIC TASK" },
      };
    if (
      last.includes("CRITIC TASK") &&
      last.includes('"role":"user"') &&
      !last.includes("subagent_notification")
    )
      return {
        id: "write",
        name: "exec_command",
        args: { cmd: "echo critic > App.tsx" },
      };
    const agent = /agent_id[\\":]+([0-9a-f-]+)/.exec(last)?.[1];
    if (agent)
      return {
        id: "wait",
        name: "wait_agent",
        namespace: "multi_agent_v1",
        args: { targets: [agent], timeout_ms: 20000 },
      };
  };
  await run(
    "codex",
    [
      "exec",
      "--dangerously-bypass-hook-trust",
      "--sandbox",
      "workspace-write",
      "-c",
      'approval_policy="never"',
      "check the critic",
    ],
    { STUB_KEY: "stub" },
  );
  assert.ok(
    JSON.stringify(requests).includes("Blocked: design-critic is read-only"),
    "Codex did not block the critic",
  );
  assert.ok(!existsSync(app), "the critic edit reached disk");
  console.log(
    "Codex: the strict hook blocked a design-critic subagent's shell write (hook trust bypassed)",
  );
}

async function checkGemini(url) {
  if (!available("gemini")) return;
  mkdirSync(join(home, ".gemini"), { recursive: true });
  writeFileSync(
    join(home, ".gemini/settings.json"),
    '{"security":{"auth":{"selectedType":"gemini-api-key"}}}',
  );
  writeFileSync(
    join(home, ".gemini/trustedFolders.json"),
    JSON.stringify({ [project]: "TRUST_FOLDER" }),
  );
  const listed = await run("gemini", ["skills", "list"]);
  assert.ok(
    listed.includes(join(project, ".agents/skills/banger-ui/SKILL.md")),
    "Gemini CLI did not discover the project skill",
  );
  console.log("Gemini CLI: skills list includes the project banger-ui skill");

  writeFileSync(join(project, "design/TRACK"), "full\n");
  reply = (_, number) =>
    number === 1
      ? {
          name: "write_file",
          args: { file_path: app, content: "export const x = 1;\n" },
        }
      : undefined;
  await run(
    "gemini",
    [
      "-m",
      "gemini-2.5-pro",
      "--approval-mode",
      "yolo",
      "-p",
      "change the home page",
    ],
    {
      GEMINI_API_KEY: "stub",
      GOOGLE_GEMINI_BASE_URL: url,
    },
  );
  assert.ok(
    JSON.stringify(requests).includes("Banger gate (full track)"),
    "Gemini CLI did not apply the strict gate",
  );
  console.log(
    "Gemini CLI: the strict gate refused to finish an unreviewed UI change",
  );
  console.log(
    "Gemini CLI: roles not checked (project roles need an interactive acknowledgement)",
  );
}

try {
  mkdirSync(join(project, "design"), { recursive: true });
  mkdirSync(env.CODEX_HOME);
  assert.equal(
    spawnSync("git", ["init", "--quiet"], { cwd: project, env }).status,
    0,
    "git init",
  );
  await run(process.execPath, [
    join(root, ".cli/banger.mjs"),
    "--kit-only",
    "--strict",
  ]);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  await checkClaude(url);
  await checkCodex(url);
  await checkGemini(url);
  if (skipped.length) {
    console.log("Incomplete: " + skipped.join(", ") + " not checked.");
    process.exitCode = 2;
  }
} finally {
  server.close();
  server.closeAllConnections();
  rmSync(home, { recursive: true, force: true });
}
