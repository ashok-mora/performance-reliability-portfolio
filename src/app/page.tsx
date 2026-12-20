import Link from "next/link";
import { PelDiagram } from "@/components/pel-diagram";
import { EvidenceBadge } from "@/components/evidence-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listContent } from "@/lib/content";
import {
  hero,
  impactStatements,
  pillars,
  staffScope,
  supportingCapabilities,
} from "@/lib/positioning";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ProfilePortrait } from "@/components/profile-photo";
import { profilePhoto } from "@/lib/profile";
import { CredentialStrip, RecognitionSection } from "@/components/recognition";
import { talks } from "@/lib/speaking";

export default function HomePage() {
  const articles = listContent("articles");
  const featuredArticle = articles.find((a) => a.featured) ?? articles[0];
  const walkthroughs = listContent("case-studies");
  const featuredWalkthrough = walkthroughs.find((c) => c.featured) ?? walkthroughs[0];

  return (
    <div>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]">
          <div>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              {hero.name}
            </h1>
            <p className="mt-4 max-w-3xl text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {hero.heading}
            </p>
            <p className="mt-4 font-mono text-sm text-muted-foreground">{hero.capabilities}</p>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
              {hero.supporting}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/work" className={buttonVariants()}>
                View selected work
              </Link>
              <Link href="/walkthroughs" className={buttonVariants({ variant: "outline" })}>
                Read engineering walkthroughs
              </Link>
              <Link href="/speaking" className={buttonVariants({ variant: "ghost" })}>
                Speaking and media
              </Link>
            </div>
          </div>
          {profilePhoto.available ? (
            <Link
              href="/about"
              className="mx-auto w-full max-w-sm lg:mx-0"
              aria-label={`About ${site.name}`}
            >
              <ProfilePortrait
                priority
                squareOnMobile={false}
                sizes="(max-width: 1024px) 20rem, 22rem"
              />
            </Link>
          ) : null}
        </div>
      </section>

      <CredentialStrip />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Selected impact
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          Scope of the practice
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          These are areas of work, not scored outcomes. Quantified production
          results are omitted until they can be published with evidence.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {impactStatements.map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <CardTitle className="text-base">{item.title}</CardTitle>
                <CardDescription>{item.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Staff-level scope
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Demand through production feedback
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
            {staffScope}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Practice pillars
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          Three core pillars
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {pillars.map((pillar) => (
            <Link key={pillar.slug} href={pillar.href}>
              <Card className="h-full transition-colors hover:border-primary/40">
                <CardHeader>
                  <CardTitle className="text-base">{pillar.title}</CardTitle>
                  <CardDescription>{pillar.summary}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Supporting capabilities:{" "}
          {supportingCapabilities.map((item, i) => (
            <span key={item.href}>
              {i > 0 ? " · " : null}
              <Link href={item.href} className="underline decoration-primary/50">
                {item.title}
              </Link>
            </span>
          ))}
          . Full practice-area pages remain at{" "}
          <Link href="/expertise" className="underline decoration-primary/50">
            /expertise
          </Link>
          .
        </p>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Selected work
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Engineering walkthroughs
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Reconstructed problem classes with synthetic telemetry. They are not
            anonymized client reports.
          </p>
          {featuredWalkthrough ? (
            <Card className="mt-6">
              <CardHeader>
                <EvidenceBadge kind="case-studies" provenance={featuredWalkthrough.provenance} />
                <CardTitle className="text-xl leading-snug">
                  <Link href={`/case-studies/${featuredWalkthrough.slug}`}>
                    {featuredWalkthrough.title}
                  </Link>
                </CardTitle>
                <CardDescription>{featuredWalkthrough.thesis}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href="/walkthroughs"
                  className={cn(buttonVariants({ variant: "link" }), "px-0")}
                >
                  All walkthroughs
                </Link>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>

      <div className="border-b border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <RecognitionSection compactIntro />
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Signature framework
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          Performance Engineering Lifecycle
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Ashok&apos;s practitioner framework, not an industry standard. Demand
          is named first. Measurement is designed to falsify.
        </p>
        <PelDiagram compact />
        <Link
          href="/frameworks/performance-engineering-lifecycle"
          className={cn(buttonVariants({ variant: "outline" }), "mt-2")}
        >
          Full framework
        </Link>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            AI-assisted engineering
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Models propose. Measurements dispose.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            In-practice, prototype, proposed, and research-topic work are labeled
            separately. Proposed autonomy is not listed as delivered practice.
          </p>
          <Link href="/ai-assisted" className={cn(buttonVariants({ variant: "link" }), "mt-4 px-0")}>
            Agentic AIOps
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 lg:grid-cols-2">
        <div>
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Featured writing
          </p>
          {featuredArticle ? (
            <Card className="mt-4">
              <CardHeader>
                <EvidenceBadge kind="articles" provenance={featuredArticle.provenance} />
                <CardTitle className="text-xl leading-snug">
                  <Link href={`/articles/${featuredArticle.slug}`}>{featuredArticle.title}</Link>
                </CardTitle>
                <CardDescription>{featuredArticle.thesis}</CardDescription>
              </CardHeader>
            </Card>
          ) : null}
        </div>
        <div>
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Speaking and media
          </p>
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-xl">Topics, not a fabricated calendar</CardTitle>
              <CardDescription>
                {talks.filter((talk) => talk.status === "previously-delivered").length} delivered
                record with an approved event. Remaining sessions are listed as
                available.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3">
              <Link href="/speaking" className={buttonVariants({ variant: "outline" })}>
                Speaking
              </Link>
              <Link href="/media" className={buttonVariants({ variant: "ghost" })}>
                Media kit
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Start a conversation</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            For technical speaking, engineering collaboration, peer review,
            judging opportunities, publications, or conversations around
            performance, reliability, distributed systems, observability, and
            AIOps: {site.email}
          </p>
          <Link href="/contact" className={cn(buttonVariants(), "mt-6")}>
            Contact
          </Link>
        </div>
      </section>
    </div>
  );
}
