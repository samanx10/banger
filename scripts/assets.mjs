import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { zipSync } from "fflate";
for (const dir of ["content", "kits"])
  mkdirSync("public/" + dir, { recursive: true });
const read = (file) => readFileSync(file, "utf8");
const write = (file, data) => writeFileSync("public/" + file, data);
const clean = (text) => text.replaceAll("—", "-");
const entries = [];
function add(group, id, title, description, source) {
  entries.push({
    group,
    id,
    title: clean(title),
    description: clean(description),
  });
  write("content/" + id + ".md", clean(source));
}
const skills = {
  "ui-director": [
    "UI Director",
    "Turn goals into a clear UI plan with structure, screens, and implementation steps.",
  ],
  "taste-engine": [
    "Taste Engine",
    "Apply a consistent visual taste across your UI with layout, typography, color, and spacing.",
  ],
  "design-system-builder": [
    "Design System Builder",
    "Create and evolve a coherent design system with tokens, components, and usage guidance.",
  ],
  "visual-qa-loop": [
    "Visual QA Loop",
    "Review UI changes for visual quality, consistency, and regressions, then iterate with fixes.",
  ],
  "ruthless-critic": [
    "Ruthless Critic",
    "Give direct, high-signal feedback on design, UX, and implementation quality.",
  ],
  "product-completeness": [
    "Product Completeness",
    "Check that the product feels complete, cohesive, and ready to ship, and suggest what’s missing.",
  ],
  "owner-taste": [
    "Owner Taste",
    "Optional interview for people who want to share design preferences.",
  ],
  "ux-writing": [
    "UX Writing",
    "Improve labels, errors, onboarding, and the voice of your product.",
  ],
  "usability-test": [
    "Usability Test",
    "Walk through a task as a new user and record where the interface gets in the way.",
  ],
  "ui-retro": [
    "UI Retro",
    "Turn review findings into improvements for your next project.",
  ],
};
for (const [id, [title, description]] of Object.entries(skills))
  add(
    "Skills",
    id,
    title,
    description,
    read("agent-kit/.agents/skills/" + id + "/SKILL.md"),
  );
for (const file of readdirSync("docs").sort()) {
  const md = read("docs/" + file);
  const title = md.split("\n")[0].slice(7).split(" (")[0];
  add(
    "Docs",
    "guide-" + file.slice(0, 2),
    title,
    md
      .match(/^## (.+)/gm)
      .slice(0, 2)
      .map((s) => s.replace(/^## (\d+\. )?/, "").split(" (")[0])
      .join(" · "),
    md,
  );
  if (file.startsWith("08"))
    for (const part of md.split(/^## P/m).slice(1)) {
      const id = part.slice(0, 2);
      add(
        "Workflows",
        "prompt-" + id,
        part.split("\n")[0].slice(5),
        part.match(/Objective:\*\* (.+)/)?.[1] ||
          "Run this step with the project brief.",
        part
          .slice(part.indexOf("\n"))
          .replace(/\s*---\s*$/, "")
          .trim() +
          "\n\n" +
          md.match(/Shared footer.*?:\*\* (.*)/)[1],
      );
    }
}
for (const file of readdirSync(
  "agent-kit/design-intel/references/cards",
).sort()) {
  const md = read("agent-kit/design-intel/references/cards/" + file);
  add(
    "References",
    file.slice(0, 8),
    md.match(/^title: (.*)/m)[1],
    md.split("## What it is")[1].trim().split("\n")[0],
    md,
  );
}
for (const file of readdirSync("agent-kit/templates").sort()) {
  const md = read("agent-kit/templates/" + file);
  add(
    "Workflows",
    "template-" + file.slice(0, -3),
    md.split("\n")[0].replace(/^# /, ""),
    "Reusable Markdown template for your project.",
    md,
  );
}
write("content/index.json", JSON.stringify(entries));
const files = {};
function collect(dir, prefix) {
  for (const file of readdirSync(dir)) {
    const path = dir + "/" + file,
      key = prefix + file;
    if (file === ".DS_Store" || file === "state" || file === ".gitkeep")
      continue;
    if (statSync(path).isDirectory()) collect(path, key + "/");
    else files[key] = readFileSync(path);
  }
}
collect("docs", "ui-system-docs/");
collect("agent-kit", "");
const kit = ".agents/skills/banger-ui/";
const pointer = `<!-- banger-ui:v2 -->
For UI work or when asked to use Banger, read ${kit}SKILL.md and follow its instructions. Resolve kit resources relative to that file. Respect project rules.
<!-- /banger-ui -->
`;
for (const mode of [
  "standard",
  "strict",
  "codex",
  "claude",
  "gemini",
  "grok",
]) {
  const pack = {};
  const family = mode === "grok" ? "claude" : mode;
  const shared = ["standard", "strict"].includes(mode);
  for (const [key, data] of Object.entries(files)) {
    if (key === "CLAUDE.md" || key.startsWith(".claude/skills/")) continue;
    if (/^\.(claude|gemini|codex)\/(settings|hooks)\.json$/.test(key)) {
      if (mode === "strict")
        pack[key] = Buffer.from(
          data.toString().replaceAll(".ui-hooks/", kit + ".ui-hooks/"),
        );
      continue;
    }
    if (key.startsWith(".ui-hooks/") && mode !== "strict") continue;
    if (
      !shared &&
      key.includes("/agents/") &&
      !key.startsWith("." + family + "/")
    )
      continue;
    const dest = key.replace(
      /^\.agents\/skills\/(.+)\/SKILL\.md$/,
      "skills/$1.md",
    );
    pack[kit + dest] = data;
  }
  let rules = clean(files["AGENTS.md"].toString()).replace(
    /^## Skills .+$/m,
    "## Skills (read skills/<name>.md inside the kit)",
  );
  if (mode !== "strict")
    rules = rules.replace(
      /^This is enforced by hooks.*$/m,
      "This kit uses manual reviews. Hooks are available separately in the strict download.",
    );
  pack[kit + "AGENTS.md"] = Buffer.from(rules);
  pack["AGENTS.md"] = Buffer.from(pointer);
  if (shared || family === "claude") pack["CLAUDE.md"] = Buffer.from(pointer);
  if (shared || family === "gemini") pack["GEMINI.md"] = Buffer.from(pointer);
  if (mode === "standard") {
    const payload = Object.fromEntries(
      Object.entries(pack)
        .filter(([path]) => path.startsWith(kit))
        .map(([path, data]) => [path, data.toString()]),
    );
    const installer =
      read("scripts/installer.mjs") +
      "\ninstall(" +
      JSON.stringify(payload) +
      ", " +
      JSON.stringify(pointer);
    write("kits/banger.mjs", installer + ").catch(reportError)\n");
    mkdirSync(".cli", { recursive: true });
    writeFileSync(
      ".cli/banger.mjs",
      "#!/usr/bin/env node\n" + installer + ", true).catch(reportError)\n",
      { mode: 0o755 },
    );
    writeFileSync(
      ".cli/package.json",
      JSON.stringify(
        {
          name: "banger-ui-kit",
          version: "3.0.0",
          private: true,
          bin: { banger: "banger.mjs" },
          engines: { node: ">=22" },
        },
        null,
        2,
      ) + "\n",
    );
  }
  write("kits/" + mode + ".zip", zipSync(pack));
}
