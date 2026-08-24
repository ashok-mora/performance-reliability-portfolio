import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { listContent } from "@/lib/content";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Frameworks",
  description: "Named working models, starting with the Performance Engineering Lifecycle.",
};

export default function FrameworksPage() {
  const items = listContent("frameworks");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Frameworks</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Concepts that should attach to the name, not a job history. Start with
        PEL; add more only when they earn a name.
      </p>
      <div className="mt-10 grid gap-4">
        {items.map((item) => (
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
