import { readFileSync } from "node:fs";
import { entries } from "./catalog";
import Library from "./library";
import { absolute, meta, Schema } from "./search";

const description =
  "Banger gives coding agents UI design skills. Install once, describe the screen you want, and let your agent choose layout, typography and spacing.";
export const metadata = meta(
  "/",
  "Banger | UI design skills for AI coding agents",
  description,
);

const answers = [
  [
    "What is Banger?",
    "Banger is a set of seventeen UI design skills, five agent roles and project instructions. Your coding agent reads the kit when you ask for an interface and uses it to plan the layout, write the code and review the result.",
  ],
  [
    "Do I need to know design or write special prompts?",
    "No. Describe who the screen is for and what they need to do. For example, ask for a writing retreat page where visitors can see the dates and reserve a spot. Your agent handles the design decisions.",
  ],
  [
    "Which coding agents can use Banger?",
    "Claude Code, Codex and Gemini CLI get native roles and commands. Grok Build and other tools read the Markdown instructions. Automatic use depends on your agent loading those instructions.",
  ],
  [
    "Does Banger add a UI framework to my app?",
    "No. It installs instructions, skills, templates and references. Your agent works with your existing code and design system. Browser checks require access to a browser.",
  ],
  [
    "Will Banger load the whole kit into my agent's context?",
    "No. A short index routes each request to the relevant files. Choose Lean mode to skip browser review and visual scoring, or Verified mode for screenshot-based critique. Your agent asks once per session.",
  ],
  [
    "Can I use the same setup across projects and devices?",
    "Use a project install and commit the reviewed files to share them through Git. For future projects on one computer, use the device option in Auto mode. Repeat that setup on each computer.",
  ],
];
export default function Page() {
  const transcript = readFileSync("public/setup.vtt", "utf8")
    .split("\n")
    .filter((line) => line && line !== "WEBVTT" && !line.includes("-->"))
    .join(" ");
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/day-mobile.webp"
        media="(max-width: 650px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/day.webp"
        media="(width > 650px)"
        fetchPriority="high"
      />
      <Schema
        data={{
          "@type": "WebSite",
          name: "Banger",
          url: absolute("/"),
          description,
          inLanguage: "en",
        }}
      />
      <Schema
        data={{
          "@type": "SoftwareSourceCode",
          name: "Banger",
          description,
          url: absolute("/"),
          codeRepository: "https://github.com/samanx10/banger",
          programmingLanguage: "JavaScript",
        }}
      />
      <Schema
        data={{
          "@type": "FAQPage",
          mainEntity: answers.map(([name, text]) => ({
            "@type": "Question",
            name,
            acceptedAnswer: { "@type": "Answer", text },
          })),
        }}
      />
      {absolute("/") && (
        <Schema
          data={{
            "@type": "VideoObject",
            name: "How Banger guides your coding agent",
            description:
              "Install Banger in a project and see how an agent uses its design skills to build a writing retreat landing page.",
            thumbnailUrl: absolute("/setup.jpg"),
            contentUrl: absolute("/setup.mp4"),
            uploadDate: "2026-12-12",
            duration: "PT45S",
            transcript,
          }}
        />
      )}
      <Library entries={entries} transcript={transcript}>
        <section className="answers" aria-labelledby="questions">
          <h2 id="questions">Questions about Banger</h2>
          {answers.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </Library>
    </>
  );
}
