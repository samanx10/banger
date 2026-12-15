import { origin } from "../../search";
import { releases } from "../../releases";

export const dynamic = "force-static";

const site = origin || "https://lab.samanp.xyz";
const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function GET() {
  const items = releases().map((release) => {
    const link = site + "/changelog/#" + release.id;
    return [
      "<item>",
      `<title>Banger ${escape(release.version)}${release.date ? "" : " (unreleased)"}</title>`,
      `<link>${link}</link>`,
      `<guid isPermaLink="false">banger-${escape(release.version)}</guid>`,
      release.date
        ? `<pubDate>${new Date(release.date + "T00:00:00Z").toUTCString()}</pubDate>`
        : "",
      `<description>${escape(release.body)}</description>`,
      "</item>",
    ]
      .filter(Boolean)
      .join("");
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Banger changelog</title>
<link>${site}/changelog/</link>
<atom:link href="${site}/changelog/rss.xml" rel="self" type="application/rss+xml"/>
<description>Releases of Banger, UI design skills for coding agents.</description>
<language>en</language>
${items.join("\n")}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
