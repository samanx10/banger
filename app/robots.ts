import type { MetadataRoute } from "next";
import { absolute } from "./search";
export const dynamic = "force-static";

// Cloudflare manages training crawler rules. Keep search and user fetchers explicit.
const agents = [
  "Claude-User",
  "Claude-SearchBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "DuckAssistBot",
  "MistralAI-User",
];
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: agents, allow: "/" },
    ],
    sitemap: absolute("/sitemap.xml"),
  };
}
