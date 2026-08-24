import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Original technical writing on performance engineering, reliability, and AI-assisted operations — thesis-driven, not listicles.",
};

export default function ArticlesPage() {
  const items = listContent("articles");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Articles</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Each piece starts from a specific engineering claim. If it cannot be
        falsified, it does not ship. Generic “top 10” writing is out of scope.
        Shorter observations live in{" "}
        <Link href="/notes" className="underline decoration-primary/50">
          working notes
        </Link>
        .
      </p>
      <div className="mt-10 grid gap-4">
        {items.map((item) => (
          <Link key={item.slug} href={`/articles/${item.slug}`}>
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
