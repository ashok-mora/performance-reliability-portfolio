import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, listContent, type ContentKind } from "@/lib/content";
import { renderMdx } from "@/components/mdx";
import { Callout } from "@/components/callout";
import { AuthorBox } from "@/components/author-box";
import { CopyLink } from "@/components/copy-link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { personSameAs, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function makeContentPages(kind: ContentKind, pathPrefix: string) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const doc = getContent(kind, slug);
    if (!doc) return {};
    const canonical = `${site.url}${pathPrefix}/${doc.slug}`;
    return {
      title: doc.title,
      description: doc.description,
      authors: [{ name: site.name, url: `${site.url}/about` }],
      alternates: { canonical },
      openGraph: {
        title: doc.title,
        description: doc.description,
        url: canonical,
        type: "article",
        publishedTime: doc.datePublished || doc.date || undefined,
        modifiedTime: doc.dateModified || doc.date || undefined,
      },
    };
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
    const published = doc.datePublished || doc.date;
    const modified = doc.dateModified || doc.date;
    const related = listContent(kind)
      .filter((item) => item.slug !== doc.slug)
      .slice(0, 3);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: doc.title,
      description: doc.description,
      abstract: doc.thesis,
      datePublished: published || undefined,
      dateModified: modified || undefined,
      keywords: doc.tags.join(", ") || undefined,
      inLanguage: "en",
      url,
      mainEntityOfPage: url,
      author: {
        "@type": "Person",
        name: site.name,
        url: `${site.url}/about`,
        jobTitle: site.role,
        sameAs: personSameAs.length > 0 ? personSameAs : undefined,
        memberOf: {
          "@type": "Organization",
          name: "IEEE",
          url: "https://www.ieee.org",
        },
      },
      publisher: { "@type": "Person", name: site.name, url: site.url },
      isAccessibleForFree: true,
    };

    return (
      <article className="mx-auto max-w-3xl px-4 py-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: site.url },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: pathPrefix.replace("/", ""),
                  item: `${site.url}${pathPrefix}`,
                },
                { "@type": "ListItem", position: 3, name: doc.title, item: url },
              ],
            }),
          }}
        />
        <div className="flex flex-wrap items-center gap-3">
          <EvidenceBadge
            kind={kind}
            evidenceType={doc.evidenceType}
            provenance={doc.provenance}
          />
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            {pathPrefix.replace("/", "")}
          </p>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{doc.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-mono text-muted-foreground">
          {published ? <span>Published {published}</span> : null}
          {modified && modified !== published ? <span>Updated {modified}</span> : null}
          <CopyLink url={url} />
        </div>
        {doc.thesis ? (
          <p className="mt-6 text-lg leading-7 text-muted-foreground">{doc.thesis}</p>
        ) : null}
        {doc.disclaimer ? (
          <Callout tone="warn" title="Scope">
            {doc.disclaimer}
          </Callout>
        ) : null}
        <TableOfContents body={doc.body} />
        <div className="prose-headings mt-8">{body}</div>
        <AuthorBox />
        {related.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold">Related</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`${pathPrefix}/${item.slug}`} className="underline decoration-primary/50">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    );
  }

  return { generateMetadata, generateStaticParams, Page };
}

function TableOfContents({ body }: { body: string }) {
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((match) => match[1]!);
  if (headings.length < 3) return null;
  return (
    <nav aria-label="Table of contents" className="mt-8 rounded-xl border border-border bg-card p-4 print:hidden">
      <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
        Contents
      </p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
        {headings.map((heading) => (
          <li key={heading}>{heading.replace(/[*`]/g, "")}</li>
        ))}
      </ol>
    </nav>
  );
}
