import type { Metadata } from "next";

const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : null;
if (
  site &&
  (!["https:", "http:"].includes(site.protocol) ||
    site.pathname !== "/" ||
    site.search ||
    site.hash ||
    site.username ||
    site.password)
) {
  throw new Error(
    "SITE_URL must be a public origin without a path, credentials, query or fragment.",
  );
}
export const origin = site?.origin ?? "";
export const absolute = (path: string) => (origin ? origin + path : undefined);
export function meta(
  path: string,
  title: string,
  description: string,
  {
    image = "/banger-social.jpg",
    alt = "Banger UI design skills for coding agents",
    type = "website",
  }: { image?: string; alt?: string; type?: "website" | "article" } = {},
): Metadata {
  const url = absolute(path);
  const images = origin
    ? [{ url: origin + image, width: 1200, height: 630, alt }]
    : undefined;
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type,
      siteName: "Banger",
      url,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}
export function Schema({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
