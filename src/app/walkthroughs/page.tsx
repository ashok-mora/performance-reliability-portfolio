import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Engineering walkthroughs",
  description:
    "Reconstructed problem classes with synthetic telemetry. Not anonymized client reports.",
};

export default function WalkthroughsPage() {
  const items = listContent("case-studies");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Engineering walkthroughs</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        These are reconstructed problem classes with synthetic telemetry. They
        show approach: what was measured, what was confused, and which mechanism
        actually mattered. They are not client reports and they do not invent
        production outcomes.
      </p>
      <div className="mt-10 grid gap-4">
        {items.map((item) => (
          <Link key={item.slug} href={`/case-studies/${item.slug}`}>
            <Card className="hover:border-primary/40">
              <CardHeader>
                <EvidenceBadge kind="case-studies" provenance={item.provenance} />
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
