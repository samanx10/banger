import { readFileSync } from "node:fs";

const guides = [
  "How coding agents can turn a product idea into a UI brief, implementation plan and review process.",
  "A guide to choosing design skills, browser tools and reference sources for a coding agent.",
  "Manual configuration for agent skills, optional integrations and browser checks across four coding tools.",
  "How a director, designer, builder, critic and QA reviewer divide the work of shipping an interface.",
  "Choose a workflow for a new product, a new screen or a small UI fix and see what each stage produces.",
  "Review layouts, typography, interaction states and content for common problems in generated interfaces.",
  "Test an interface across screen sizes and score screenshots, accessibility and interactions.",
  "Twenty prompts covering UI planning, visual direction, implementation, testing and release review.",
  "Define reusable typography, color and spacing tokens and apply them across interface components.",
  "Research notes on changes in coding agents, browser capabilities and UI development tools.",
  "Compare the available UI skills, integrations and testing tools by purpose and readiness.",
  "A non-designer’s guide to giving an agent a brief and reviewing a build with the full toolchain.",
  "Find relevant interface references and translate their design principles into original work.",
  "Record feedback from design reviews and reuse it to improve the next UI build.",
  "Identify missing product screens, error states, account flows and support surfaces before release.",
  "How Claude Code, Codex, Grok Build and Gemini CLI discover project instructions and UI skills.",
  "Optional tools for stricter reviews, usability tests, interface writing and design preferences.",
];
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
    .replace(/ (?:[(:]|- round).*$/, "")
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
  const title = kind === "template" ? name + " template" : entry.title;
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
      ? guides[Number(id.slice(-2)) - 1]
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
