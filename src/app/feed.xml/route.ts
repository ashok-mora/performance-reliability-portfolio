import { listContent, provenanceLabels, type ContentKind } from "@/lib/content";
import { site } from "@/lib/site";

const FEED_SECTIONS: { kind: ContentKind; prefix: string }[] = [
  { kind: "articles", prefix: "/articles" },
  { kind: "case-studies", prefix: "/case-studies" },
  { kind: "frameworks", prefix: "/frameworks" },
  { kind: "notes", prefix: "/notes" },
];

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(date: string) {
  const parsed = date ? new Date(`${date}T00:00:00Z`) : new Date();
  return Number.isNaN(parsed.valueOf())
    ? new Date().toUTCString()
    : parsed.toUTCString();
}

export const dynamic = "force-static";

export function GET() {
  const items = FEED_SECTIONS.flatMap(({ kind, prefix }) =>
    listContent(kind).map((doc) => ({ doc, prefix })),
  ).sort((a, b) => (a.doc.date < b.doc.date ? 1 : -1));

  const entries = items
    .map(({ doc, prefix }) => {
      const url = `${site.url}${prefix}/${doc.slug}`;
      const summary = [doc.thesis, doc.description].filter(Boolean).join(" — ");
      const label = doc.provenance ? provenanceLabels[doc.provenance] : null;
      return [
        "    <item>",
        `      <title>${escapeXml(doc.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${rfc822(doc.date)}</pubDate>`,
        `      <description>${escapeXml(summary)}</description>`,
        `      <category>${escapeXml(kindLabel(doc.kind))}</category>`,
        label ? `      <category>${escapeXml(label)}</category>` : null,
        ...doc.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`${site.name} · ${site.title}`)}</title>`,
    `    <link>${escapeXml(site.url)}</link>`,
    `    <description>${escapeXml(site.description)}</description>`,
    "    <language>en</language>",
    `    <lastBuildDate>${items[0] ? rfc822(items[0].doc.date) : new Date().toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${site.url}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    entries,
    "  </channel>",
    "</rss>",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

function kindLabel(kind: ContentKind) {
  switch (kind) {
    case "case-studies":
      return "Case study";
    case "articles":
      return "Article";
    case "frameworks":
      return "Framework";
    case "notes":
      return "Note";
    default:
      return kind;
  }
}
