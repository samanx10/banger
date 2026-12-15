import type { MetadataRoute } from "next";
import { origin } from "./search";
import { entries } from "./catalog";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  return [
    "/",
    "/auto/",
    "/library/",
    "/changelog/",
    "/privacy/",
    ...entries.map((e) => "/library/" + e.slug + "/"),
  ].map((path) => ({ url: origin + path }));
}
