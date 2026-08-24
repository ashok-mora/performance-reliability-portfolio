import type { MetadataRoute } from "next";
import { listContent } from "@/lib/content";
import { expertiseAreas } from "@/lib/expertise";
import { labs } from "@/lib/labs";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "",
    "/expertise",
    "/case-studies",
    "/articles",
    "/labs",
    "/about",
    "/contact",
    "/ai-assisted",
    "/frameworks",
    "/notes",
  ];
  const extra = [
    ...expertiseAreas.map((a) => `/expertise/${a.slug}`),
    ...listContent("articles").map((a) => `/articles/${a.slug}`),
    ...listContent("case-studies").map((a) => `/case-studies/${a.slug}`),
    ...listContent("frameworks").map((a) => `/frameworks/${a.slug}`),
    ...listContent("notes").map((a) => `/notes/${a.slug}`),
    ...labs.map((l) => `/labs/${l.slug}`),
  ];
  return [...staticPaths, ...extra].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
}
