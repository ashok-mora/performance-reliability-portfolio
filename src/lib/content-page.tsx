import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getContent,
  listContent,
  provenanceLabels,
  type ContentKind,
} from "@/lib/content";
import { renderMdx } from "@/components/mdx";
import { Callout } from "@/components/callout";
import { Badge } from "@/components/ui/badge";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function makeContentPages(kind: ContentKind, pathPrefix: string) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const doc = getContent(kind, slug);
    if (!doc) return {};
    return { title: doc.title, description: doc.description };
  }

  function generateStaticParams() {
    return listContent(kind).map((doc) => ({ slug: doc.slug }));
  }

  async function Page({ params }: Props) {
    const { slug } = await params;
    const doc = getContent(kind, slug);
    if (!doc) notFound();
    const body = await renderMdx(doc.body);
    const url = `${site.url}${pathPrefix}/${doc.slug}`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: doc.title,
      description: doc.description,
      abstract: doc.thesis,
      datePublished: doc.date || undefined,
      dateModified: doc.date || undefined,
      keywords: doc.tags.join(", ") || undefined,
      inLanguage: "en",
      url,
      mainEntityOfPage: url,
      author: { "@type": "Person", name: site.name, url: site.url },
      publisher: { "@type": "Person", name: site.name, url: site.url },
      // State plainly whether the piece rests on lived experience, a teaching
      // reconstruction, or public research.
      creativeWorkStatus: doc.provenance
        ? provenanceLabels[doc.provenance]
        : undefined,
      isAccessibleForFree: true,
    };

    return (
      <article className="mx-auto max-w-3xl px-4 py-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <p className="font-mono text-xs tracking-widest text-primary uppercase">
          {pathPrefix.replace("/", "")}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{doc.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {doc.date ? (
            <p className="font-mono text-xs text-muted-foreground">{doc.date}</p>
          ) : null}
          {doc.provenance ? (
            <Badge
              variant={doc.provenance === "firsthand" ? "default" : "outline"}
              title={
                doc.provenance === "firsthand"
                  ? "Backed by the author's own experience"
                  : doc.provenance === "reconstructed"
                    ? "A problem class rebuilt as a teaching walkthrough, with synthetic or modeled telemetry"
                    : "Analysis of public material, models, and published work"
              }
            >
              {provenanceLabels[doc.provenance]}
            </Badge>
          ) : null}
        </div>
        {doc.thesis ? (
          <p className="mt-6 text-lg leading-7 text-muted-foreground">{doc.thesis}</p>
        ) : null}
        {doc.disclaimer ? (
          <Callout tone="warn" title="Scope">
            {doc.disclaimer}
          </Callout>
        ) : null}
        <div className="mt-8">{body}</div>
      </article>
    );
  }

  return { generateMetadata, generateStaticParams, Page };
}
