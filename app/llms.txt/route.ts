import { entries } from "../catalog";
import { origin } from "../search";

export const dynamic = "force-static";

export function GET() {
  const text = [
    "# Banger",
    "",
    "> UI design skills and project instructions for coding agents. The user describes the product and their agent makes design decisions using the installed kit.",
    "",
    "## Start here",
    "",
    "- [Current installation instructions](" +
      origin +
      "/auto/): Project or user account setup for macOS, Windows and Linux.",
    "- [Library](" + origin + "/library/): HTML versions of all resources.",
    "- [Source](https://github.com/samanx10/ui-lab): Source code and release tags.",
  ];
  for (const group of ["Skills", "Workflows", "References", "Docs"]) {
    text.push(
      "",
      "## " +
        (group === "Docs" ? "Research guides for the full toolkit" : group),
      "",
    );
    for (const entry of entries.filter((item) => item.group === group)) {
      text.push(
        "- [" +
          entry.title +
          "](" +
          origin +
          "/content/" +
          entry.id +
          ".md): " +
          entry.description,
      );
    }
  }
  return new Response(text.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
