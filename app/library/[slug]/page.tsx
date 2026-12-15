import { readFileSync } from "node:fs";
import Article from "../../markdown";
import { notFound } from "next/navigation";
import { entries } from "../../catalog";
import { absolute, meta, Schema } from "../../search";
import { CopyButton } from "../../setup";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => entries.map(({ slug }) => ({ slug }));
async function findEntry({ params }: Props) {
  const { slug } = await params;
  return entries.find((e) => e.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const entry = await findEntry(props);
  const suffix =
    entry.group === "Skills"
      ? " skill"
      : entry.id.startsWith("prompt-")
        ? " prompt"
        : entry.group === "References"
          ? " design reference"
          : "";
  return meta(
    "/library/" + entry.slug + "/",
    entry.title + suffix + " | Banger",
    entry.description,
    {
      image: "/og/" + entry.slug + ".png",
      alt: entry.title + suffix + " from Banger",
      type: "article",
    },
  );
}
export default async function Resource(props: Props) {
  const entry = await findEntry(props);
  const path = "/content/" + entry.id + ".md";
  const raw = readFileSync("public" + path, "utf8");
  const siblings = entries.filter((e) => e.group === entry.group);
  const next = siblings[(siblings.indexOf(entry) + 1) % siblings.length];
  return (
    <div className="sheet">
      <Schema
        data={{
          "@type": "TechArticle",
          headline: entry.title,
          description: entry.description,
          url: absolute("/library/" + entry.slug + "/"),
          inLanguage: "en",
          isPartOf: {
            "@type": "CollectionPage",
            name: "Banger design library",
            url: absolute("/library/"),
          },
        }}
      />
      <nav aria-label="Breadcrumb">
        <a href="/library/">Library</a> /{" "}
        <a href={"/library/#" + entry.group.toLowerCase()}>{entry.group}</a>
      </nav>
      <h1>{entry.title}</h1>
      <p>{entry.description}</p>
      {entry.group === "Docs" && (
        <p className="note">
          Guide from the Banger docs. To install the kit with one command, use{" "}
          <a href="/auto/">Auto mode</a>.
        </p>
      )}
      <div className="tools">
        <CopyButton label="Copy Markdown" value={raw} />
        <a href={path} download>
          Download Markdown ↓
        </a>
      </div>
      <Article source={raw} entry={entry} entries={entries} />
      <p>
        Next in {entry.group.toLowerCase()} ·{" "}
        <a href={"/library/" + next.slug + "/"}>{next.title}</a>
      </p>
    </div>
  );
}
