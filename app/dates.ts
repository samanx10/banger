import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { entries, type Entry } from "./catalog";

const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 32e6 });

// Last commit date of every tracked file. A shallow clone reports the clone
// boundary for old files, so it gets no dates at all rather than wrong ones.
function history() {
  const dates = new Map<string, string>();
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() !== "false")
      return dates;
    let date = "";
    for (const line of git("log", "--format=>%cI", "--name-only").split("\n"))
      if (line.startsWith(">")) date = line.slice(1);
      else if (line && !dates.has(line)) dates.set(line, date);
  } catch {
    // Not a git checkout.
  }
  return dates;
}
const dates = history();

const latest = (values: (string | undefined)[]) =>
  values
    .filter((value) => value !== undefined)
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0];

const changed = (...paths: string[]) =>
  latest(
    [...dates]
      .filter(([file]) =>
        paths.some((path) => file === path || file.startsWith(path + "/")),
      )
      .map(([, date]) => date),
  );

const matching = (folder: string, prefix: string) =>
  readdirSync(folder)
    .filter((file) => file.startsWith(prefix))
    .map((file) => folder + "/" + file);

function sources({ id, group }: Entry) {
  if (group === "Skills")
    return ["agent-kit/.agents/skills/" + id + "/SKILL.md"];
  if (group === "References")
    return matching("agent-kit/design-intel/references/cards", id);
  if (id.startsWith("template-"))
    return ["agent-kit/templates/" + id.slice("template-".length) + ".md"];
  if (group === "Docs")
    return matching("docs", id.slice("guide-".length) + "_");
  // Prompts P01 to P20 are split across the three prompt library guides.
  const n = Number(id.slice("prompt-".length));
  return matching("docs", (n <= 7 ? "08" : n <= 13 ? "18" : "19") + "_");
}

export const entryDate = (entry: Entry) => changed(...sources(entry));

export function pageDate(path: string) {
  if (path === "/library/") return latest(entries.map(entryDate));
  const files: Record<string, string[]> = {
    "/": ["app/page.tsx", "app/library.tsx"],
    "/auto/": ["app/auto"],
    "/about/": ["app/about"],
    "/benchmarks/": ["app/benchmarks", "evals/results.json"],
    "/showcase/": ["app/showcase", "evals/studies"],
    "/changelog/": ["CHANGELOG.md"],
    "/privacy/": ["app/privacy"],
  };
  return changed(...(files[path] ?? []));
}
