import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Technical essays and working notes on performance, reliability, and AI-assisted engineering.",
};

export default function WritingPage() {
  const articles = listContent("articles");
  const notes = listContent("notes");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Writing</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Each essay starts from a specific engineering claim. If it cannot be
        falsified, it does not ship. Shorter observations live as working notes.
      </p>
      <h2 className="mt-12 text-xl font-semibold">Technical essays</h2>
      <div className="mt-6 grid gap-4">
        {articles.map((item) => (
          <Link key={item.slug} href={`/articles/${item.slug}`}>
            <Card className="hover:border-primary/40">
              <CardHeader>
                <EvidenceBadge kind="articles" provenance={item.provenance} />
                <p className="font-mono text-xs text-muted-foreground">{item.date}</p>
                <CardTitle className="text-xl">{item.title}</CardTitle>
                <CardDescription>{item.thesis ?? item.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 text-xl font-semibold">Working notes</h2>
      <div className="mt-6 grid gap-4">
        {notes.map((item) => (
          <Link key={item.slug} href={`/notes/${item.slug}`}>
            <Card className="hover:border-primary/40">
              <CardHeader>
                <EvidenceBadge kind="notes" provenance={item.provenance} />
                <p className="font-mono text-xs text-muted-foreground">{item.date}</p>
                <CardTitle className="text-xl">{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
