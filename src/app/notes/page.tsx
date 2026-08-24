import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Working notes",
  description:
    "Short field notes on performance and reliability engineering — raw material that later becomes articles.",
};

export default function NotesPage() {
  const items = listContent("notes");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Working notes</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Short, unpolished observations. These are deliberately narrower than the
        articles: one idea, stated once, usually the seed of something longer.
      </p>
      {items.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
          No notes published yet.
        </p>
      ) : (
        <div className="mt-10 grid gap-4">
          {items.map((item) => (
            <Link key={item.slug} href={`/notes/${item.slug}`}>
              <Card className="hover:border-primary/40">
                <CardHeader>
                  <p className="font-mono text-xs text-muted-foreground">{item.date}</p>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
