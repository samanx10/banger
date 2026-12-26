// Keep the on-demand kit catalog in sync with the files released by the installer.
import { readFileSync, writeFileSync } from "node:fs";
import { buildBundle, KIT } from "./assets.mjs";

const target = "agent-kit/CATALOG.md";
const bundle = buildBundle();
const entries = [...Object.entries(bundle.files), ...Object.entries(bundle.strict)]
  .filter(([path]) => path.startsWith(KIT) && path !== KIT + "CATALOG.md")
  .map(([path, content]) => [path.slice(KIT.length), content]);

const purpose = (path, content) => {
  if (path === "SKILL.md") return "Entry trigger and session mode choice";
  if (path === "AGENTS.md") return "Compact fallback for tools that load agent rules";
  if (path === "INDEX.md") return "Small task router, read at Banger start";
  if (path === "CLAUDE.md") return "Claude-specific pointer";
  if (path.startsWith(".ui-hooks/")) return "Optional strict-mode runtime, never read for ordinary UI work";
  const description = content.match(/^description:\s*(.+)$/m)?.[1];
  const heading = content.match(/^#\s+(.+)$/m)?.[1];
  const title = (description || heading || path.split("/").pop() || path)
    .replaceAll("|", "/").replaceAll("\u2014", "-").trim();
  if (path.startsWith("skills/")) return "Skill: " + title;
  if (path.startsWith("templates/")) return "Copy only when creating: " + title;
  if (path.startsWith("design-intel/references/cards/")) return "Reference card: " + title;
  if (path.startsWith("design-intel/learnings/")) return "Learning record: " + title;
  if (path.startsWith("ui-system-docs/")) return "Detailed guide: " + title;
  if (path.startsWith("rules/")) return "Mode rule: " + title;
  return title;
};

const groups = [
  ["Entry and modes", (path) => !path.includes("/") || path.startsWith("rules/")],
  ["Task skills", (path) => path.startsWith("skills/")],
  ["Templates", (path) => path.startsWith("templates/")],
  ["References and learnings", (path) => path.startsWith("design-intel/")],
  ["Detailed guides", (path) => path.startsWith("ui-system-docs/")],
  ["Strict hooks", (path) => path.startsWith(".ui-hooks/")],
];
const lines = [
  "# Banger file catalog", "",
  "Lookup only. Search for a topic or filename, then open the matching file. Do not read this whole catalog at startup. Paths are relative to the kit root.", "",
];
for (const [name, matches] of groups) {
  lines.push("## " + name, "", "| File | Purpose |", "|---|---|");
  for (const [path, content] of entries.filter(([path]) => matches(path)).sort(([a], [b]) => a.localeCompare(b)))
    lines.push(`| \`${path}\` | ${purpose(path, content)} |`);
  lines.push("");
}
const catalog = lines.join("\n");
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== catalog) throw Error("CATALOG.md is out of date. Run node scripts/catalog.mjs.");
  console.log("Verified " + entries.length + " catalog entries");
} else {
  writeFileSync(target, catalog);
  console.log("Wrote " + entries.length + " catalog entries");
}
