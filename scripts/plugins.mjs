import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const kit = join(root, "agent-kit");
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const description = "Design, build, review, and verify user interfaces with Banger.";
const repository = "https://github.com/samanx10/banger";
const homepage = "https://lab.samanp.xyz/";
const readme = `# Banger UI

Banger helps a coding agent design, build, review and verify user interfaces. Ask for a screen, a redesign, a form, a dashboard, an accessibility pass or a review, and the skill routes the agent to the matching guide instead of loading everything at once.

## What is inside

- One \`banger-ui\` skill with task guides, design rules, reference cards and motion guides.
- Commands for a full request, a quick change, a critique and a retro.
- Five roles: director, systems designer, builder, critic and QA auditor.

## What it runs and sends

The plugin is made of instructions and templates. It registers no hooks and no MCP server, and it sends nothing by itself. Your agent may run tools you already allow, such as a browser or a package manager, when a task needs them. Project notes are written inside your project, and shared lessons go to a \`.banger\` folder in your home directory.

## License

MIT. Source and documentation: [${homepage}](${homepage})
`;
const generated = new Map();

function add(path, content) {
  const raw = typeof content === "string" || Buffer.isBuffer(content);
  generated.set(path, Buffer.from(raw ? content : JSON.stringify(content, null, 2) + "\n"));
}

function adaptSkillText(path, content) {
  content = content.replaceAll(
    "The Banger kit is in `.agents/skills/banger-ui/` in this project, or in `~/.agents/skills/banger-ui/` for a global install.",
    "The Banger kit is the installed `banger-ui` skill directory containing `SKILL.md`."
  );
  if (path.endsWith("/SKILL.md")) {
    content = content.replace(
      /^The folder containing this file is the kit root:.*$/m,
      "The folder containing this file is the skill root. In this repository it is `skills/banger-ui/` or `plugins/banger-ui/skills/banger-ui/`; after installation, use the actual location of this `SKILL.md`. Every path below is relative to that folder unless it starts with `~/` or is a project path (`design/`, `evidence/`, `reviews/`). The supporting guides are in `skills/<name>.md` next to this file."
    );
    content = content.replace(
      /- \*\*Claude Code:\*\* `\.claude\/agents\/<role>\.md` \(or `~\/\.claude\/agents\/`\); start it with the Agent tool\.\n- \*\*Codex:\*\* `\.codex\/agents\/<role>\.toml` \(or `~\/\.codex\/agents\/`\); ask Codex to spawn the agent by name\.\n- \*\*Gemini CLI:\*\* `\.gemini\/agents\/<role>\.md` \(or `~\/\.gemini\/agents\/`\); call the agent by name\./,
      "- Role files are bundled under this skill root: `.claude/agents/<role>.md`, `.codex/agents/<role>.toml`, and `.gemini/agents/<role>.md`. If your tool has not registered them as native agents, read the matching file and perform the role yourself."
    );
    content = content.replace(
      /^`\/banger <request>`.*$/m,
      "Ask for the `banger-ui` skill with a UI request. The bundled kit also contains command prompts in `.claude/commands/`, `.codex/prompts/`, and `.gemini/commands/`; use them when your host registers those commands."
    );
  }
  if (path.endsWith("/AGENTS.md")) content = content.replace(
    /^The installer registers these as native agents:.*$/m,
    "Role files are bundled under this skill root: `.claude/agents/<role>.md`, `.codex/agents/<role>.toml`, and `.gemini/agents/<role>.md`. Use a native agent if the host registers it; otherwise read the matching role file and perform the role yourself."
  );
  if (path.endsWith("/skills/ui-director.md")) content = content.replace(
    /To run a role, use its native agent \("use the systems-designer agent"\).*$/m,
    "To run a role, use its native agent if registered. Otherwise read its role file under this skill root (`.claude/agents/<role>.md`, `.codex/agents/<role>.toml`, or `.gemini/agents/<role>.md`) and act as the role. Run critic, QA, and usability testers in a fresh session when possible."
  );
  return content;
}

function copyTree(source, destination, base = kit) {
  for (const entry of readdirSync(join(base, source), { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isDirectory()) copyTree(from, to, base);
    else if (entry.isFile()) add(to, adaptSkillText(to, readFileSync(join(base, from), "utf8")));
  }
}

function skill(destination) {
  for (const file of ["SKILL.md", "AGENTS.md", "CLAUDE.md", "INDEX.md", "CATALOG.md"]) add(join(destination, file), adaptSkillText(join(destination, file), readFileSync(join(kit, file), "utf8")));
  copyTree("rules", join(destination, "rules"));
  copyTree("templates", join(destination, "templates"));
  copyTree("design-intel", join(destination, "design-intel"));
  copyTree("docs", join(destination, "ui-system-docs"), root);
  copyTree(".ui-hooks", join(destination, ".ui-hooks"));
  for (const entry of readdirSync(join(kit, ".agents/skills"), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(destination, "skills", entry.name + ".md");
    add(path, adaptSkillText(path, readFileSync(join(kit, ".agents/skills", entry.name, "SKILL.md"), "utf8")));
  }
  for (const provider of ["claude", "codex", "gemini"]) copyTree("." + provider, join(destination, "." + provider));
}

skill("skills/banger-ui");
skill("plugins/banger-ui/skills/banger-ui");
copyTree(".claude/agents", "plugins/banger-ui/agents");
copyTree(".claude/commands", "plugins/banger-ui/commands");

add("gemini-extension.json", { name: "banger-ui", version, description });
add("plugins/banger-ui/gemini-extension.json", { name: "banger-ui", version, description });
const icon = readFileSync(join(root, "plugins/banger-ui/.claude-plugin/icon.png"));
add("plugins/banger-ui/README.md", readme);
add("plugins/banger-ui/LICENSE", readFileSync(join(root, "LICENSE"), "utf8"));
add("plugins/banger-ui/assets/icon.png", icon);
add("plugins/banger-ui/plugin.json", {
  $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  name: "banger-ui", version, description,
  author: { name: "Banger" },
  homepage,
  repository,
  license: "MIT",
  keywords: ["ui", "design", "frontend", "accessibility"],
  extensions: { "com.openai": { interface: {
    displayName: "Banger UI", shortDescription: "Design and review interfaces",
    longDescription: "Banger helps your agent design, build, review and verify user interfaces. It covers new screens, redesigns, forms, dashboards, landing pages, motion, mobile layouts, accessibility and design reviews, and loads only the guide each task needs.",
    developerName: "Banger", category: "Productivity", capabilities: [],
    websiteURL: homepage, logo: "./assets/icon.png", composerIcon: "./assets/icon.png",
  } } },
});
add("plugins/banger-ui/.claude-plugin/plugin.json", { name: "banger-ui", version, description, author: { name: "Banger" }, homepage, repository, license: "MIT", icon: "./.claude-plugin/icon.png" });
add(".claude-plugin/marketplace.json", {
  name: "banger", description: "UI design and frontend workflows", owner: { name: "Banger" },
  plugins: [{ name: "banger-ui", source: "./plugins/banger-ui", description }],
});
add(".agents/plugins/marketplace.json", {
  name: "banger", interface: { displayName: "Banger" },
  plugins: [{ name: "banger-ui", source: { source: "local", path: "./plugins/banger-ui" },
    policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" }, category: "Productivity" }],
});

const check = process.argv.includes("--check");
let stale = 0;
for (const [path, content] of generated) {
  const target = join(root, path);
  if (check) {
    if (!existsSync(target) || !readFileSync(target).equals(content)) {
      console.error("Out of sync: " + path);
      stale++;
    }
  } else {
    if (existsSync(target) && readFileSync(target).equals(content)) continue;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}
if (check && stale) process.exitCode = 1;
else console.log(`${check ? "Verified" : "Generated"} ${generated.size} plugin files`);
