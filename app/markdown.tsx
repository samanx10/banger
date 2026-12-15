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

export default function Article({ source }: { source: string }) {
  const body = source
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .trimStart()
    .replace(/^# .*\n/, "");
  return (
    <article>
      <Markdown remarkPlugins={[gfm, fillIns]} components={{ h1: "h2" }}>
        {body}
      </Markdown>
    </article>
  );
}
