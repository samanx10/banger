import type { MetadataRoute } from "next";
import { absolute } from "./search";
export const dynamic = "force-static";

// Banger is built for coding agents and publishes /llms.txt, so AI crawlers
// and agent fetchers are welcome. Cloudflare's managed robots.txt must be off
// in the dashboard, or it prepends rules that block these bots.
const agents = [
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Google-Extended",
  "GoogleOther",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot-Extended",
  "CCBot",
  "meta-externalagent",
  "Amazonbot",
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
