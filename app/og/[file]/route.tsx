import { ImageResponse } from "next/og";
import { entries } from "../../catalog";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () =>
  entries.map(({ slug }) => ({ file: slug + ".png" }));

const kinds: Record<string, string> = {
  Skills: "UI skill",
  Workflows: "Workflow",
  References: "Design reference",
  Docs: "Guide",
};

// A 1200x630 social card per library page, rendered once at build time.
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const entry = entries.find((e) => e.slug + ".png" === file);
  if (!entry) return new Response("Not found", { status: 404 });
  const kind = entry.id.startsWith("prompt-")
    ? "Prompt"
    : entry.id.startsWith("template-")
      ? "Template"
      : kinds[entry.group];
  const description =
    entry.description.length > 150
      ? entry.description.slice(0, 147).replace(/\s+\S*$/, "") + "…"
      : entry.description;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#fffaf0",
        color: "#102f26",
        borderTop: "18px solid #bdddf6",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width="56" height="40" viewBox="0 0 56 40">
          <path
            fill="#102f26"
            d="M0 35 13 5h11L11 35zm16 0L29 5h11L27 35zm16 0L45 5h11L43 35z"
          />
        </svg>
        <span style={{ fontSize: 40, fontWeight: 700 }}>Banger</span>
        <span
          style={{
            marginLeft: 18,
            fontSize: 26,
            padding: "8px 20px",
            borderRadius: 40,
            background: "#e4ecdf",
          }}
        >
          {kind}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: entry.title.length > 40 ? 64 : 80,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
          }}
        >
          {entry.title}
        </div>
        <div style={{ fontSize: 32, lineHeight: 1.35, color: "#45564e" }}>
          {description}
        </div>
      </div>
      <div style={{ fontSize: 26, color: "#45564e" }}>
        UI design skills for AI coding agents · lab.samanp.xyz
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
