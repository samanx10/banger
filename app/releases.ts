import { readFileSync } from "node:fs";

export type Release = {
  version: string;
  date: string | null;
  id: string;
  body: string;
};

// Parses the Keep a Changelog headings in CHANGELOG.md:
// "## [3.1.0] - Unreleased" or "## [3.0.0] - 2026-12-14".
export function releases(): Release[] {
  const source = readFileSync("CHANGELOG.md", "utf8").replace(/\r\n/g, "\n");
  const links = /^\[[^\]]+\]: .*$/gm;
  return source
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [heading, ...rest] = part.split("\n");
      const version = heading.match(/\[([^\]]+)\]/)?.[1] ?? heading.trim();
      const date = heading.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? null;
      return {
        version,
        date,
        id: "v" + version.replace(/[^0-9a-z]+/gi, "-"),
        body: rest.join("\n").replace(links, "").trim(),
      };
    });
}
