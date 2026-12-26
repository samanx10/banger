import Markdown from "react-markdown";
import gfm from "remark-gfm";

type Node = {
  type: string;
  value?: string;
  children?: Node[];
  data?: Record<string, unknown>;
};
const field = /\{\{\s*([^}]+?)\s*\}\}/g;
const label = (name: string) =>
  "[" + (name === "idea" ? "your idea" : name) + "]";
const placeholder = (name: string): Node => ({
  type: "placeholder",
  data: {
    hName: "mark",
    hProperties: { className: ["fill"], title: "Replace with your own text" },
  },
  children: [{ type: "text", value: label(name) }],
});

// Shows template fields such as {{idea}} as visible fill-in chips instead of
// raw braces. Code blocks are left alone so copied snippets stay exact.
function fillIns() {
  return (tree: Node) => {
    const walk = (node: Node) => {
      if (!node.children) return;
      node.children = node.children.flatMap((child): Node | Node[] => {
        if (child.type === "inlineCode" && child.value) {
          const whole = child.value.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
          // `{{…}}` on its own explains the syntax; keep it literal.
          return whole && !/^(…|\.\.\.)$/.test(whole[1])
            ? placeholder(whole[1])
            : child;
        }
        if (child.type !== "text" || !child.value?.includes("{{")) {
          walk(child);
          return child;
        }
        const parts: Node[] = [];
        let last = 0;
        for (const match of child.value.matchAll(field)) {
          if (match.index > last)
            parts.push({
              type: "text",
              value: child.value.slice(last, match.index),
            });
          parts.push(placeholder(match[1]));
          last = match.index + match[0].length;
        }
        if (last < child.value.length)
          parts.push({ type: "text", value: child.value.slice(last) });
        return parts;
      });
    };
    walk(tree);
  };
}

const repoFile = "https://github.com/samanx10/banger/blob/main/";
type Linkable = { id: string; slug: string; group: string };

// Where an entry's Markdown lives in the repo, for resolving relative links.
function folder({ id, group }: Linkable) {
  if (group === "Docs") return "docs/";
  if (group === "Skills") return "agent-kit/.agents/skills/" + id + "/";
  if (group === "References") return "agent-kit/design-intel/references/cards/";
  if (id.startsWith("template-")) return "agent-kit/templates/";
  return "docs/";
}
function resolve(href: string, entry: Linkable | undefined, all: Linkable[]) {
  if (
    /^https:\/\/github\.com\/samanx10\/banger\/blob\/[^/]+\/CHANGELOG\.md/.test(
      href,
    )
  )
    return "/changelog/";
  if (/^[a-z][a-z0-9+.-]*:|^\/|^#/i.test(href)) return href;
  const [path, hash = ""] = href.split("#");
  const anchor = hash ? "#" + hash : "";
  if (/(^|\/)CHANGELOG\.md$/.test(path)) return "/changelog/" + anchor;
  const doc = path.match(/(?:^|\/)(\d{2})_[A-Z0-9_]+\.md$/);
  const guide = doc && all.find((e) => e.id === "guide-" + doc[1]);
  if (guide) return "/library/" + guide.slug + "/" + anchor;
  if (!entry) return href;
  // Anything else relative points at a file in the repository.
  const parts = (folder(entry) + path).split("/");
  const out: string[] = [];
  for (const part of parts)
    if (part === "..") out.pop();
    else if (part !== ".") out.push(part);
  return repoFile + out.join("/") + anchor;
}
// GitHub-style heading ids, so links like 03_TOOL_QUICKSTARTS.md#codex land.
const text = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(text).join("")
      : node && typeof node === "object" && "props" in node
        ? text((node.props as { children?: React.ReactNode }).children)
        : "";
const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
function heading(Tag: "h2" | "h3" | "h4") {
  return function Heading({ children }: { children?: React.ReactNode }) {
    return <Tag id={slugify(text(children))}>{children}</Tag>;
  };
}

export default function Article({
  source,
  entry,
  entries = [],
}: {
  source: string;
  entry?: Linkable;
  entries?: Linkable[];
}) {
  const body = source
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .trimStart()
    .replace(/^# .*\n/, "");
  return (
    <article>
      <Markdown
        remarkPlugins={[gfm, fillIns]}
        components={{
          h1: heading("h2"),
          h2: heading("h2"),
          h3: heading("h3"),
          h4: heading("h4"),
          // Wide tables scroll sideways on phones, so keyboards need to reach them.
          table: ({ children }) => <table tabIndex={0}>{children}</table>,
          a: ({ href = "", children }) => (
            <a href={resolve(href, entry, entries)}>{children}</a>
          ),
        }}
      >
        {body}
      </Markdown>
    </article>
  );
}
