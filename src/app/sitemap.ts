import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site-config";
import { getAllDocsArticles } from "@/lib/docs-articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1.0 },
    { path: "/us", priority: 1.0 },
    { path: "/bd", priority: 0.9 },
    { path: "/meta-ads", priority: 0.95 },
    { path: "/us/meta-ads", priority: 0.95 },
    { path: "/web-engineering", priority: 0.9 },
    { path: "/us/web-engineering", priority: 0.9 },
    { path: "/post-ai-application-security", priority: 0.9 },
    { path: "/us/post-ai-application-security", priority: 0.9 },
    { path: "/seo-in-core-software-system", priority: 0.9 },
    { path: "/us/seo-in-core-software-system", priority: 0.9 },
    { path: "/docs", priority: 0.85 },
    ...getAllDocsArticles().map((article) => ({
      path: `/docs/${article.slug}`,
      priority: 0.75,
    })),
    { path: "/privacy", priority: 0.3 },
    { path: "/terms", priority: 0.3 },
  ];

  return routes.map((route) => ({
    url: `${SITE.domain}${route.path}`,
    changeFrequency: "weekly",
    priority: route.priority,
    lastModified: new Date(),
  }));
}
