import type { MetadataRoute } from "next";

/**
 * robots.txt
 *
 * Policy notes:
 *  - Public pages and rendering assets stay crawlable.
 *  - `/admin` and `/api/` are disallowed: they are private and have nothing to index.
 *  - `/thank-you` is deliberately NOT disallowed. It carries a `noindex` meta tag, and
 *    a crawler has to be able to fetch a page to see that directive. Blocking it in
 *    robots.txt would leave the URL eligible to appear in results without a snippet.
 *  - AI / answer-engine crawlers are allowed to read public marketing content. This is
 *    an explicit business decision in favour of generative search visibility, not a
 *    ranking tactic. Reversing it is a one-line change here.
 */
export default function robots(): MetadataRoute.Robots {
  const isPreview = process.env.ROBOTS_NOINDEX === "1" || process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development" || process.env.NODE_ENV === "development";
  if (isPreview) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  const aiAgents = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-User",
    "PerplexityBot",
    "Google-Extended",
    "Applebot-Extended",
    "Amazonbot",
    "meta-externalagent",
    "cohere-ai",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
      {
        // Answer engines: same public access as everyone else, no extra restrictions.
        userAgent: aiAgents,
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: "https://trupaidbilling.com/sitemap.xml",
    host: "https://trupaidbilling.com",
  };
}
