import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvidenceBadge } from "@/components/evidence-badge";
import { getLab, labs } from "@/lib/labs";
import { site } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return labs.map((lab) => ({ slug: lab.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lab = getLab(slug);
  if (!lab) return {};
  return {
    title: lab.title,
    description: lab.description,
    alternates: { canonical: `${site.url}/labs/${lab.slug}` },
  };
}

export default async function LabPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const lab = getLab(slug);
  if (!lab) notFound();
  const Tool = lab.Component;
  const query = await searchParams;
  const sourceHref = site.github
    ? `${site.github}/performance-reliability-portfolio/blob/main/${lab.sourcePath}`
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="flex flex-wrap items-center gap-3">
        <EvidenceBadge kind="labs" />
        <p className="font-mono text-xs tracking-widest text-primary uppercase">
          Lab · {lab.stage}
        </p>
      </div>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{lab.title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        {lab.description}
      </p>
      {sourceHref ? (
        <p className="mt-3 text-sm">
          <a className="underline decoration-primary/50" href={sourceHref}>
            View source
          </a>
        </p>
      ) : null}
      <div className="mt-10">
        <Tool query={query} />
      </div>
      <section className="mt-12 grid gap-6 md:grid-cols-3">
        <LabNotes title="Assumptions" items={lab.assumptions} />
        <LabNotes title="Formulas" items={lab.formulas} />
        <LabNotes title="Limitations" items={lab.limitations} />
      </section>
    </div>
  );
}

function LabNotes({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
