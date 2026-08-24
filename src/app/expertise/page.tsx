import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { expertiseAreas } from "@/lib/expertise";

export const metadata: Metadata = {
  title: "Expertise",
  description:
    "Performance engineering, reliability, distributed systems, observability, cloud performance, and AI-assisted engineering.",
};

export default function ExpertiseIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Expertise</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground leading-7">
        These pages are practice areas, not a skills matrix. Each one states a
        thesis, the questions that matter, and the engineering habits that
        follow. They are meant to be read by people who already operate systems.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {expertiseAreas.map((area) => (
          <Link key={area.slug} href={`/expertise/${area.slug}`}>
            <Card className="h-full hover:border-primary/40">
              <CardHeader>
                <CardTitle>{area.title}</CardTitle>
                <CardDescription>{area.thesis}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
