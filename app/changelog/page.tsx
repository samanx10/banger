import Markdown from "react-markdown";
import gfm from "remark-gfm";
import Shell from "../shell";
import { meta } from "../search";
import { releases } from "../releases";

export const metadata = meta(
  "/changelog/",
  "Changelog | Banger",
  "What changed in each Banger release: new skills, installer commands, fixes and site updates. Subscribe with RSS.",
);
const format = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
export default function Changelog() {
  return (
    <Shell>
      <div className="sheet">
        <h1>Changelog</h1>
        <p>
          What changed in each release. Install a specific version with its tag,
          for example <code>npx github:samanx10/banger#cli-v3.1.1</code>.{" "}
          <a href="/changelog/rss.xml">Follow with RSS</a>
        </p>
        {releases().map((release) => (
          <section key={release.id} id={release.id} className="release">
            <h2>
              {release.version}{" "}
              <small>
                {release.date ? format(release.date) : "Unreleased"}
              </small>
            </h2>
            <Markdown remarkPlugins={[gfm]}>{release.body}</Markdown>
          </section>
        ))}
      </div>
    </Shell>
  );
}
