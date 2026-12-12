import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { zipSync } from "fflate";
for (const dir of ["content", "kits", "r"])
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
    "Learn visual preferences through a short interview using real product examples.",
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
for (const file of readdirSync("registry")
  .filter((f) => f.endsWith(".tsx"))
  .sort()) {
  const id = file.slice(0, -4),
    src = read("registry/" + file);
  const { title, description } = JSON.parse(read("registry/items.json"))[id];
  add("Components", id, title, description, src);
  write(
    "r/" + id + ".json",
    JSON.stringify({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: id,
      title,
      description,
      type: "registry:ui",
      files: [{ path: "ui/" + file, type: "registry:ui", content: src }],
    }),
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
for (const id of Object.keys(skills))
  files[".claude/skills/" + id + "/SKILL.md"] =
    files[".agents/skills/" + id + "/SKILL.md"];
for (const mode of [
  "standard",
  "strict",
  "codex",
  "claude",
  "gemini",
  "grok",
]) {
  const pack = {};
  for (const [key, data] of Object.entries(files)) {
    if (
      mode !== "strict" &&
      /^(\.ui-hooks\/|\.codex\/hooks.json|\.(claude|gemini)\/settings.json)/.test(
        key,
      )
    )
      continue;
    if (!["standard", "strict"].includes(mode)) {
      const family = mode === "grok" ? "claude" : mode;
      if (
        key.startsWith(".") &&
        !key.startsWith("." + family + "/") &&
        !(family !== "claude" && key.startsWith(".agents/"))
      )
        continue;
      if (key === "CLAUDE.md" && family !== "claude") continue;
    }
    pack[key] = data;
  }
  if (mode !== "strict") {
    pack["AGENTS.md"] = Buffer.from(
      clean(
        pack["AGENTS.md"]
          .toString()
          .replace(
            /^This is enforced by hooks.*$/m,
            "This kit uses manual reviews. Hooks are available separately in the strict download.",
          ),
      ),
    );
    if (["standard", "gemini"].includes(mode))
      pack[".gemini/settings.json"] = Buffer.from(
        JSON.stringify({ context: { fileName: "AGENTS.md" } }),
      );
  }
  if (mode === "standard") {
    const payload = Object.fromEntries(
      Object.entries(pack).map(([name, data]) => [name, data.toString()]),
    );
    write(
      "kits/banger.mjs",
      read("scripts/installer.mjs") +
        "\ninstall(" +
        JSON.stringify(payload) +
        ")\n",
    );
  }
  write("kits/" + mode + ".zip", zipSync(pack));
}
