import Markdown from "react-markdown";
import gfm from "remark-gfm";

export default function Article({ source }: { source: string }) {
  const body = source
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .trimStart()
    .replace(/^# .*\n/, "");
  return (
    <article>
      <Markdown remarkPlugins={[gfm]} components={{ h1: "h2" }}>
        {body}
      </Markdown>
    </article>
  );
}
