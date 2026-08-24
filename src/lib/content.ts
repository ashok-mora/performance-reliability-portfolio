import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const contentRoot = path.join(process.cwd(), "content");

export type ContentKind =
  | "articles"
  | "case-studies"
  | "notes"
  | "talks"
  | "labs"
  | "frameworks";

/**
 * Where the substance of a piece comes from. Declared per file so the site can
 * label it honestly instead of leaving the reader to guess.
 *
 * - firsthand:    the author's own experience; requires a verified intake brief
 *                 under context/ recorded in `sources`
 * - reconstructed: a problem class rebuilt as a teaching walkthrough, with
 *                 synthetic or modeled telemetry
 * - research:     analysis of public material, models, and published work
 */
export type Provenance = "firsthand" | "reconstructed" | "research";

export const provenanceLabels: Record<Provenance, string> = {
  firsthand: "Firsthand experience",
  reconstructed: "Synthetic walkthrough",
  research: "Technical essay",
};

export type ContentMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  thesis?: string;
  tags: string[];
  kind: ContentKind;
  draft?: boolean;
  featured?: boolean;
  disclaimer?: string;
  provenance?: Provenance;
  evidenceType?: string;
  datePublished?: string;
  dateModified?: string;
  /** Intake briefs under context/ that back a firsthand claim. */
  sources: string[];
};

export type ContentDoc = ContentMeta & {
  body: string;
};

function dirFor(kind: ContentKind) {
  return path.join(contentRoot, kind);
}

export function listContent(kind: ContentKind): ContentMeta[] {
  const dir = dirFor(kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.mdx?$/, "");
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data } = matter(raw);
      return {
        slug,
        title: String(data.title ?? slug),
        description: String(data.description ?? ""),
        date: String(data.date ?? ""),
        thesis: data.thesis ? String(data.thesis) : undefined,
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        kind,
        draft: Boolean(data.draft),
        featured: Boolean(data.featured),
        disclaimer: data.disclaimer ? String(data.disclaimer) : undefined,
        provenance: data.provenance as Provenance | undefined,
        evidenceType: data.evidenceType ? String(data.evidenceType) : undefined,
        datePublished: data.datePublished ? String(data.datePublished) : undefined,
        dateModified: data.dateModified ? String(data.dateModified) : undefined,
        sources: Array.isArray(data.sources) ? data.sources.map(String) : [],
      } satisfies ContentMeta;
    })
    .filter((doc) => !doc.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getContent(kind: ContentKind, slug: string): ContentDoc | null {
  const dir = dirFor(kind);
  const mdx = path.join(dir, `${slug}.mdx`);
  const md = path.join(dir, `${slug}.md`);
  const file = fs.existsSync(mdx) ? mdx : fs.existsSync(md) ? md : null;
  if (!file) return null;
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  if (data.draft) return null;
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date: String(data.date ?? ""),
    thesis: data.thesis ? String(data.thesis) : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    kind,
    featured: Boolean(data.featured),
    disclaimer: data.disclaimer ? String(data.disclaimer) : undefined,
    provenance: data.provenance as Provenance | undefined,
    evidenceType: data.evidenceType ? String(data.evidenceType) : undefined,
    datePublished: data.datePublished ? String(data.datePublished) : undefined,
    dateModified: data.dateModified ? String(data.dateModified) : undefined,
    sources: Array.isArray(data.sources) ? data.sources.map(String) : [],
    body: content,
  };
}
