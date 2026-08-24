import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLab, labs } from "@/lib/labs";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return labs.map((lab) => ({ slug: lab.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lab = getLab(slug);
  if (!lab) return {};
  return { title: lab.title, description: lab.description };
}

export default async function LabPage({ params }: Props) {
  const { slug } = await params;
  const lab = getLab(slug);
  if (!lab) notFound();
  const Tool = lab.Component;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <p className="font-mono text-xs tracking-widest text-primary uppercase">
        Lab · {lab.stage}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{lab.title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        {lab.description}
      </p>
      <div className="mt-10">
        <Tool />
      </div>
    </div>
  );
}
