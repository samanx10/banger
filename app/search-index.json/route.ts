import { readFileSync } from "node:fs";
import { entries } from "../catalog";

export const dynamic = "force-static";

// Plain-text body of every library item, fetched by the search box on first
// use so the home page stays light.
function plain(markdown: string) {
  return markdown
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/```[^\n]*\n/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, " ")
    .replace(/[`*_|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function GET() {
  const index = Object.fromEntries(
    entries.map((entry) => [
      entry.slug,
      plain(readFileSync("public/content/" + entry.id + ".md", "utf8")),
    ]),
  );
  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
