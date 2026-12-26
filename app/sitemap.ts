import type { MetadataRoute } from "next";
import { origin } from "./search";
import { entries } from "./catalog";
import { entryDate, pageDate } from "./dates";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  const pages = [
    "/",
    "/auto/",
    "/about/",
    "/benchmarks/",
    "/showcase/",
    "/library/",
    "/changelog/",
    "/privacy/",
  ].map((path) => ({ url: origin + path, lastModified: pageDate(path) }));
  return [
    ...pages,
    ...entries.map((entry) => ({
      url: origin + "/library/" + entry.slug + "/",
      lastModified: entryDate(entry),
    })),
  ];
}
