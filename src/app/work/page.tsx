import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Selected work",
  description:
    "Engineering walkthroughs and practitioner patterns. Synthetic work is labeled as such.",
};

export default function WorkPage() {
  const walkthroughs = listContent("case-studies");
  const frameworks = listContent("frameworks");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Selected work</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Firsthand selected work appears here only with a verified intake brief.
        Until then, the published record is synthetic walkthroughs and named
        frameworks — labeled, not disguised as client case studies.
      </p>
      <h2 className="mt-12 text-xl font-semibold">Engineering walkthroughs</h2>
      <div className="mt-6 grid gap-4">
        {walkthroughs.map((item) => (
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
      <h2 className="mt-12 text-xl font-semibold">Frameworks</h2>
      <div className="mt-6 grid gap-4">
        {frameworks.map((item) => (
          <Link key={item.slug} href={`/frameworks/${item.slug}`}>
            <Card className="hover:border-primary/40">
              <CardHeader>
                <EvidenceBadge kind="frameworks" provenance={item.provenance} />
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.thesis ?? item.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
