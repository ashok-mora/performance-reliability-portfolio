import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Engineering Case Studies",
  description:
    "Anonymized, technically rich walkthroughs of latency, capacity, saturation, load testing, and telemetry failure modes.",
};

export default function CaseStudiesPage() {
  const items = listContent("case-studies");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">
        Engineering Case Studies
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        These are reconstructed problem classes with synthetic telemetry. They
        show approach: what was measured, what was confused, and which
        mechanism actually mattered. They are not anonymized client reports and
        they do not invent production outcomes.
      </p>
      <div className="mt-10 grid gap-4">
        {items.map((item) => (
          <Link key={item.slug} href={`/case-studies/${item.slug}`}>
            <Card className="hover:border-primary/40">
              <CardHeader>
                <p className="font-mono text-xs text-muted-foreground">{item.date}</p>
                <CardTitle className="text-xl">{item.title}</CardTitle>
                <CardDescription>{item.thesis ?? item.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
