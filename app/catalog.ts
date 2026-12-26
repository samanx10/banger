import { readFileSync } from "node:fs";

// Descriptions for docs/NN_*.md, keyed by guide number.
const guides: Record<number, string> = {
  1: "Your first Banger project: how it works, what to ask your coding agent and what you get back.",
  2: "Install, update, remove and check Banger with one command, and see what a good install looks like.",
  3: "What Claude Code, Codex, Gemini CLI and other tools get from Banger, how to start and which extras to add.",
  4: "A cheat sheet of Banger’s 17 skills, 5 roles and 4 slash commands, and when to ask for each one.",
  5: "The repeatable UI workflow behind Banger: three tracks, from a quick fix to a full product, and every stage.",
  6: "Review layouts, typography, interaction states and content for common problems in generated interfaces.",
  7: "Test an interface across screen sizes and score screenshots, accessibility and interactions.",
  8: "Prompts for planning and designing UI with a coding agent: product understanding to design system (P01–P07).",
  9: "How every project gets its own design system, and how agents choose fonts, colours and spacing without asking.",
  10: "Fixes for common problems installing and using Banger, starting with the doctor command.",
  11: "Quick answers about Banger: what it is, cost, privacy, existing apps, teams and supported tools.",
  12: "Plain-English meanings of the design and agent terms used in Banger’s docs.",
  13: "Find relevant interface references and translate their design principles into original work.",
  14: "Record feedback from design reviews and reuse it to improve the next UI build.",
  15: "Identify missing product screens, error states, account flows and support surfaces before release.",
  16: "How Claude Code, Codex, Gemini CLI and other tools find Banger’s instructions, roles and skills, and how to mix models.",
  17: "Optional strict-mode hooks plus blind critique, mystery-user tests, UX writing and the dark-pattern guard.",
  18: "Prompts for building UI with a coding agent: components, pages and states (P08–P13).",
  19: "Prompts for reviewing and releasing UI: critique, QA, usability and launch checks (P14–P20).",
  20: "Trust surfaces every product needs: legal pages, privacy, security, accessibility and support.",
  21: "Growth, delight and inclusion: the small touches that make products stand out and work for everyone.",
  23: "Implement transitions and gestures with CSS, AffectUI, Motion, Anime.js and TweenJS.",
  24: "Play a Lottie asset, animate a Two.js drawing, edit a Konva canvas or build a LUME scene.",
  25: "Render walkthroughs, diagrams and GIFs with Remotion, Motion Canvas, Manim and gifenc.",
  26: "Connect AffectUI feedback to real chat and agent states in React.",
  27: "Choose a Two.js renderer, animate the scene graph and release drawing resources.",
  28: "Time Remotion animations in frames using interpolation, springs and keyframes.",
  22: "Extra surfaces for each kind of app, from e-commerce to SaaS, plus supporting tool picks.",
};
export type Entry = {
  id: string;
  title: string;
  description: string;
  group: "Skills" | "Workflows" | "References" | "Docs";
  slug: string;
};
const data: Omit<Entry, "slug">[] = JSON.parse(
  readFileSync("public/content/index.json", "utf8"),
);
export const entries: Entry[] = data.map((entry) => {
  const { id, group } = entry;
  const name = entry.title
    .replace("(Creative) ", "")
    .replace(/\{\{.*?\}\}/g, "")
    .replace(/^\d+ - /, "")
    // Guide titles keep their subtitle ("Product Completeness: Trust Surfaces").
    .replace(group === "Docs" ? / \(.*$/ : / (?:[(:]|- round).*$/, "")
    .replace(/[: -]+$/, "")
    .trim();
  const kind = id.startsWith("prompt-")
    ? "prompt"
    : id.startsWith("template-")
      ? "template"
      : group === "References"
        ? "reference"
        : group === "Docs"
          ? "guide"
          : "skill";
  // Asides such as "(builder self-check)" are prompt notes, not part of the name,
  // and reference titles use a hyphen where the source had a dash.
  const title =
    kind === "template"
      ? name + " template"
      : kind === "prompt"
        ? name
        : kind === "reference"
          ? entry.title.replace(" - ", ": ")
          : entry.title;
  const slug =
    kind === "skill"
      ? id
      : kind === "template"
        ? id.toLowerCase().replaceAll("_", "-")
        : kind +
          "-" +
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/-$/, "");
  const description =
    kind === "guide"
      ? (guides[Number(id.slice(-2))] ?? entry.description)
      : kind === "template"
        ? "Use this " +
          name.toLowerCase() +
          " template with your coding agent. Copy the Markdown or download it for your project."
        : entry.description
            .replaceAll("*", "")
            .replaceAll("`", "")
            .replace("{{idea}}", "your idea");
  return { ...entry, title, slug, description };
});

// Words from the title and description, plus the tags on reference cards.
function words({ id, title, description }: Entry) {
  const tags = readFileSync("public/content/" + id + ".md", "utf8").match(
    /^tags: \[(.*)\]$/m,
  )?.[1];
  return new Set([
    ...((title + " " + description).toLowerCase().match(/[a-z]{4,}/g) ?? []),
    ...(tags?.match(/[\w-]+:[\w-]+/g) ?? []),
  ]);
}
const terms = new Map(entries.map((entry) => [entry, words(entry)]));
const uses = new Map<string, number>();
for (const set of terms.values())
  for (const word of set) uses.set(word, (uses.get(word) ?? 0) + 1);

// Shared words and tags, rare ones counting for more, same section first.
export function related(entry: Entry, exclude: Entry[] = [], limit = 3) {
  const own = terms.get(entry)!;
  return entries
    .filter((other) => other !== entry && !exclude.includes(other))
    .map((other) => ({
      other,
      score:
        (other.group === entry.group ? 2 : 1) *
        [...terms.get(other)!].reduce(
          (sum, word) => sum + (own.has(word) ? 1 / uses.get(word)! ** 2 : 0),
          0,
        ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ other }) => other);
}
