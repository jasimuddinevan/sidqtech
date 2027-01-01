import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site-config";
import { getPublishedDocsArticles } from "@/lib/docs-repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedDocsArticles();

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
    { path: "/domains", priority: 0.85 },
    { path: "/us/domains", priority: 0.85 },
    { path: "/bd/domains", priority: 0.85 },
    { path: "/domains/whois", priority: 0.8 },
    { path: "/us/domains/whois", priority: 0.8 },
    { path: "/bd/domains/whois", priority: 0.8 },
    { path: "/docs", priority: 0.85 },
    ...articles.map((article) => ({
      path: `/docs/${article.slug}`,
      priority: 0.75,
      lastModified: article.updatedAt ? new Date(article.updatedAt) : undefined,
    })),
    { path: "/privacy", priority: 0.3 },
    { path: "/terms", priority: 0.3 },
  ];

  return routes.map((route) => ({
    url: `${SITE.domain}${route.path}`,
    changeFrequency: "weekly",
    priority: route.priority,
    lastModified: "lastModified" in route && route.lastModified ? route.lastModified : new Date(),
  }));
}
