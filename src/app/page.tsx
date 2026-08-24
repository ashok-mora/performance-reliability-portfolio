import Link from "next/link";
import { PelDiagram } from "@/components/pel-diagram";
import { badgeVariants } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";
import { expertiseAreas } from "@/lib/expertise";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const articles = listContent("articles");
  const featuredArticle =
    articles.find((a) => a.featured) ?? articles[0];
  const cases = listContent("case-studies");
  const featuredCase = cases.find((c) => c.featured) ?? cases[0];

  return (
    <div>
      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">
            Technical platform
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {site.name}
          </h1>
          <p className="mt-3 text-xl text-muted-foreground">{site.title}</p>
          <p className="mt-2 font-mono text-sm text-muted-foreground">
            {site.tagline}
          </p>
          <p className="mt-8 max-w-2xl text-base leading-7 text-muted-foreground">
            This site is for engineering leaders, senior engineers, recruiters
            who read the work, and conference organizers. The claim is
            operational: how to design, measure, scale, troubleshoot, and
            improve complex distributed systems — with AI as an operating layer
            behind the writing, not as a costume.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/frameworks/performance-engineering-lifecycle" className={buttonVariants()}>
              Performance Engineering Lifecycle
            </Link>
            <Link href="/labs" className={buttonVariants({ variant: "outline" })}>
              Interactive labs
            </Link>
            <Link href="/ai-assisted" className={buttonVariants({ variant: "ghost" })}>
              AI-assisted engineering
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Strongest areas
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          What this practice is about
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {expertiseAreas.map((area) => (
            <Link key={area.slug} href={`/expertise/${area.slug}`}>
              <Card className="h-full transition-colors hover:border-primary/40">
                <CardHeader>
                  <CardTitle className="text-base">{area.title}</CardTitle>
                  <CardDescription>{area.kicker}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Signature framework
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Performance Engineering Lifecycle
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Demand is named first. Workload models come before scripts.
            Measurement is designed to falsify. Optimization without a
            bottleneck is decoration. Production is the judge of the lab.
          </p>
          <PelDiagram compact />
          <Link
            href="/frameworks/performance-engineering-lifecycle"
            className={cn(badgeVariants({ variant: "outline" }), "mt-2")}
          >
            Full framework
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 lg:grid-cols-2">
        <div>
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Latest article
          </p>
          {featuredArticle ? (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-xl leading-snug">
                  <Link href={`/articles/${featuredArticle.slug}`}>
                    {featuredArticle.title}
                  </Link>
                </CardTitle>
                <CardDescription>{featuredArticle.thesis}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{featuredArticle.description}</p>
                <Link
                  href={`/articles/${featuredArticle.slug}`}
                  className={cn(buttonVariants({ variant: "link" }), "mt-3 px-0")}
                >
                  Read the article
                </Link>
              </CardContent>
            </Card>
          ) : null}
        </div>
        <div>
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Featured walkthrough
          </p>
          {featuredCase ? (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-xl leading-snug">
                  <Link href={`/case-studies/${featuredCase.slug}`}>
                    {featuredCase.title}
                  </Link>
                </CardTitle>
                <CardDescription>{featuredCase.thesis}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{featuredCase.description}</p>
                <Link
                  href={`/case-studies/${featuredCase.slug}`}
                  className={cn(buttonVariants({ variant: "link" }), "mt-3 px-0")}
                >
                  Open the case study
                </Link>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>
    </div>
  );
}
