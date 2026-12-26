// Build the site content, the kit downloads and the CLI bundle.
// Run from the repo root: node scripts/assets.mjs
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const KIT = ".agents/skills/banger-ui/";
export const POINTER = `<!-- banger-ui:v2 -->
For UI work or when asked to use Banger, read ${KIT}SKILL.md and follow its instructions. Resolve kit resources relative to that file. Respect project rules.
<!-- /banger-ui -->
`;
const SETTINGS = /^\.(claude|gemini)\/settings\.json$|^\.codex\/hooks\.json$/;
const NATIVE =
  /^\.(claude\/(agents|commands)|gemini\/(agents|commands)|codex\/(agents|prompts))\//;

// All text is shipped with LF line endings so a Windows checkout builds the same bundle.
export const lf = (text) => String(text).replaceAll("\r\n", "\n");
const clean = (text) => text.replaceAll("\u2014", "-");

function walk(dir, prefix = "", out = {}) {
  for (const file of readdirSync(dir).sort()) {
    if ([".DS_Store", "state", ".gitkeep"].includes(file)) continue;
    const path = dir + "/" + file;
    if (statSync(path).isDirectory()) walk(path, prefix + file + "/", out);
    else out[prefix + file] = lf(readFileSync(path, "utf8"));
  }
  return out;
}

// files:    every path the installer writes, relative to the project root (or home)
// strict:   extra kit files installed with --strict
// settings: hook settings merged into each tool's own settings file with --strict
export function buildBundle({ kitDir = "agent-kit", docsDir = "docs" } = {}) {
  const files = {};
  const strict = {};
  const settings = {};
  for (const [key, data] of Object.entries(walk(kitDir))) {
    const skill = key.match(/^\.agents\/skills\/([^/]+)\/SKILL\.md$/);
    if (skill) files[KIT + "skills/" + skill[1] + ".md"] = data;
    else if (SETTINGS.test(key)) settings[key] = data;
    else if (key.startsWith(".ui-hooks/")) strict[KIT + key] = data;
    else if (NATIVE.test(key)) files[key] = data;
    else if (key === "CLAUDE.md" || /^\.(agents|claude|codex|gemini)\//.test(key))
      continue;
    else files[KIT + key] = data;
  }
  if (existsSync(docsDir))
    for (const [key, data] of Object.entries(walk(docsDir)))
      files[KIT + "ui-system-docs/" + key] = data;
  if (files[KIT + "AGENTS.md"])
    files[KIT + "AGENTS.md"] = clean(files[KIT + "AGENTS.md"])
      .replace(/^## Skills .+$/m, "## Skills (read skills/<name>.md inside the kit)");
  return { files, strict, settings, pointer: POINTER };
}

export function readVersion(root = ".") {
  const { version } = JSON.parse(readFileSync(root + "/package.json", "utf8"));
  if (!/^\d+\.\d+\.\d+/.test(version ?? ""))
    throw Error('package.json needs a "version" such as "3.1.0".');
  return version;
}

export function readLegacy(path = "scripts/legacy-files.json") {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")).files : {};
}

// The installer source followed by a call carrying the whole payload.
export function renderCli(bundle, { version, legacy = {}, cli = true }) {
  const source = lf(
    readFileSync(fileURLToPath(new URL("installer.mjs", import.meta.url)), "utf8"),
  );
  const checks = lf(
    readFileSync(fileURLToPath(new URL("check.mjs", import.meta.url)), "utf8"),
  );
  const scoring = lf(readFileSync(fileURLToPath(new URL("score.mjs", import.meta.url)), "utf8"));
  const payload = JSON.stringify({ version, ...bundle, legacy });
  return (
    (cli ? "#!/usr/bin/env node\n" : "") +
    source +
    "\n" +
    checks +
    "\n" +
    scoring +
    "\nmain(" +
    payload +
    ", " +
    cli +
    ").catch(reportError);\n"
  );
}

export function cliPackage(version) {
  return (
    JSON.stringify(
      {
        name: "banger-ui",
        version,
        description: "Install the Banger UI kit for Claude Code, Codex and Gemini CLI.",
        license: "MIT",
        repository: "github:samanx10/banger",
        bin: { banger: "banger.mjs" },
        files: ["banger.mjs", "README.md", "LICENSE"],
        engines: { node: ">=22" },
      },
      null,
      2,
    ) + "\n"
  );
}

// Zip downloads for the site. Each is extracted at a project root.
function packs(bundle) {
  const kitFiles = Object.entries(bundle.files).filter(([k]) => k.startsWith(KIT));
  const native = (family) =>
    Object.entries(bundle.files).filter(
      ([k]) => k.startsWith("." + family + "/") && !k.startsWith(".codex/prompts/"),
    );
  const pointers = (...names) => names.map((name) => [name, bundle.pointer]);
  const all = ["claude", "codex", "gemini"].flatMap(native);
  const hooks = [
    ...Object.entries(bundle.strict),
    ...Object.entries(bundle.settings).map(([k, v]) => [
      k,
      v.replaceAll(".ui-hooks/", KIT + ".ui-hooks/"),
    ]),
  ];
  return {
    standard: [...kitFiles, ...all, ...pointers("AGENTS.md", "CLAUDE.md", "GEMINI.md")],
    strict: [
      ...kitFiles,
      ...all,
      ...hooks,
      ...pointers("AGENTS.md", "CLAUDE.md", "GEMINI.md"),
    ],
    claude: [...kitFiles, ...native("claude"), ...pointers("AGENTS.md", "CLAUDE.md")],
    codex: [...kitFiles, ...native("codex"), ...pointers("AGENTS.md")],
    gemini: [...kitFiles, ...native("gemini"), ...pointers("AGENTS.md", "GEMINI.md")],
    // Grok Build's native agent folders are not verified, so it gets the kit and pointers only.
    grok: [...kitFiles, ...pointers("AGENTS.md", "CLAUDE.md")],
  };
}

function siteContent(bundle) {
  const read = (file) => lf(readFileSync(file, "utf8"));
  const write = (file, data) => writeFileSync("public/" + file, data);
  const entries = [];
  function add(group, id, title, description, source) {
    entries.push({ group, id, title: clean(title), description: clean(description) });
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
    "motion-design": [
      "Motion Design",
      "Design accessible transitions, animate vector or canvas scenes, and render videos, diagrams and GIFs.",
    ],
    "ui-retro": [
      "UI Retro",
      "Turn review findings into improvements for your next project.",
    ],
    "data-and-forms": [
      "Data and Forms",
      "Pick the right chart, design tables that hold real data and build forms people can finish.",
    ],
    "redesign-and-handoff": [
      "Redesign and Handoff",
      "Redesign an existing app without losing behaviour, or build from a screenshot or Figma file and compare.",
    ],
    "landing-page": [
      "Landing Page",
      "Structure and write a marketing page that explains the product and asks for one action.",
    ],
    "accessibility-audit": [
      "Accessibility Audit",
      "Check an interface against WCAG 2.2 AA with automated and manual steps, then report fixes.",
    ],
    "mobile-and-rtl": [
      "Mobile and RTL",
      "Adapt an interface for touch screens, right-to-left languages and translated content.",
    ],
    "design-review": [
      "Design Review",
      "Review a pull request by comparing the running base and head, and report visual regressions.",
    ],
  };
  for (const [id, [title, description]] of Object.entries(skills)) {
    const source = bundle.files[KIT + "skills/" + id + ".md"];
    if (source) add("Skills", id, title, description, source);
  }
  for (const file of readdirSync("docs").sort()) {
    if (!/^\d\d.*\.md$/.test(file) || !statSync("docs/" + file).isFile()) continue;
    const md = read("docs/" + file);
    const title = md.split("\n")[0].replace(/^#+\s*(\d+\s*[\u2014-]\s*)?/, "").split(" (")[0];
    const headings = md.match(/^## (.+)/gm) ?? [];
    add(
      "Docs",
      "guide-" + file.slice(0, 2),
      title,
      headings
        .slice(0, 2)
        .map((s) => s.replace(/^## (\d+\. )?/, "").split(" (")[0])
        .join(" · ") || title,
      md,
    );
    const footer = md.match(/Shared footer.*?:\*\* (.*)/)?.[1];
    if (/^(08|18|19)/.test(file) && footer)
      for (const part of md.split(/^## P/m).slice(1)) {
        const id = part.slice(0, 2);
        add(
          "Workflows",
          "prompt-" + id,
          part.split("\n")[0].slice(5),
          part.match(/Objective:\*\* (.+)/)?.[1] || "Run this step with the project brief.",
          part
            .slice(part.indexOf("\n"))
            .replace(/\s*---\s*$/, "")
            .trim() +
            "\n\n" +
            footer,
        );
      }
  }
  for (const file of readdirSync("agent-kit/design-intel/references/cards").sort()) {
    const md = read("agent-kit/design-intel/references/cards/" + file);
    add(
      "References",
      file.slice(0, 8),
      md.match(/^title: (.*)/m)?.[1] ?? file,
      md.split("## What it is")[1]?.trim().split("\n")[0] ?? "",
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
}

async function main() {
  const { zipSync } = await import("fflate");
  for (const dir of ["content", "kits"]) mkdirSync("public/" + dir, { recursive: true });
  const version = readVersion();
  const legacy = readLegacy();
  const bundle = buildBundle();
  siteContent(bundle);
  for (const [mode, entries] of Object.entries(packs(bundle)))
    writeFileSync(
      "public/kits/" + mode + ".zip",
      zipSync(
        Object.fromEntries(entries.map(([k, v]) => [k, new TextEncoder().encode(v)])),
      ),
    );
  writeFileSync("public/kits/banger.mjs", renderCli(bundle, { version, legacy, cli: false }));
  mkdirSync(".cli", { recursive: true });
  writeFileSync(".cli/banger.mjs", renderCli(bundle, { version, legacy }), { mode: 0o755 });
  writeFileSync(".cli/package.json", cliPackage(version));
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) await main();
