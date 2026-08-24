import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { labs } from "@/lib/labs";

export const metadata: Metadata = {
  title: "Projects / Labs",
  description:
    "Interactive calculators and reproducible models for capacity, percentiles, and Little’s Law.",
};

export default function LabsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Projects / Labs</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        These tools are meant to be bookmarked. They are teaching models with
        explicit assumptions — not calibrated to a particular production
        estate. Experiments that ship later should include the code that
        produced the figure.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {labs.map((lab) => (
          <Link key={lab.slug} href={`/labs/${lab.slug}`}>
            <Card className="h-full hover:border-primary/40">
              <CardHeader>
                <EvidenceBadge kind="labs" />
                <p className="font-mono text-xs text-primary">{lab.stage}</p>
                <CardTitle>{lab.title}</CardTitle>
                <CardDescription>{lab.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
