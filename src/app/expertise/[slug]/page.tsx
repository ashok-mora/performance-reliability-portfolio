import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { expertiseAreas, getExpertise } from "@/lib/expertise";
import { PelDiagram } from "@/components/pel-diagram";
import { QueueingCurve } from "@/components/viz/queueing-curve";
import { LatencyHistogram } from "@/components/viz/latency-histogram";
import { buttonVariants } from "@/components/ui/button";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return expertiseAreas.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const area = getExpertise(slug);
  if (!area) return {};
  return { title: area.title, description: area.thesis };
}

export default async function ExpertisePage({ params }: Props) {
  const { slug } = await params;
  const area = getExpertise(slug);
  if (!area) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <p className="font-mono text-xs tracking-widest text-primary uppercase">
        Expertise
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{area.title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{area.kicker}</p>
      <p className="mt-6 leading-7 text-muted-foreground">{area.thesis}</p>

      <h2 className="mt-12 text-xl font-semibold">Questions that matter</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
        {area.questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>

      <h2 className="mt-12 text-xl font-semibold">Practice</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
        {area.practices.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      {slug === "performance-engineering" ? (
        <>
          <h2 className="mt-12 text-xl font-semibold">Where this sits in PEL</h2>
          <PelDiagram compact />
          <QueueingCurve />
        </>
      ) : null}
      {slug === "observability" ? <LatencyHistogram /> : null}
      {slug === "cost-efficiency-engineering" ? (
        <>
          <h2 className="mt-12 text-xl font-semibold">The exchange rate</h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            Utilization converts money into latency. In the flat region,
            removing capacity is nearly free; past the knee, a small saving
            buys a large tail and the retries that follow return part of the
            bill. Cost targets should therefore be expressed as a frontier at
            a stated SLO, not as a utilization number borrowed from folklore.
          </p>
          <QueueingCurve />
          <p className="mt-6 leading-7 text-muted-foreground">
            Price the tradeoff yourself in the{" "}
            <Link
              href="/labs/efficiency-frontier"
              className="underline decoration-primary/50"
            >
              Cost / Latency Efficiency Frontier
            </Link>{" "}
            lab, then read{" "}
            <Link
              href="/articles/cost-per-slo-compliant-request"
              className="underline decoration-primary/50"
            >
              Cost Optimization Without an SLO Is a Latency Regression With a
              Discount
            </Link>
            .
          </p>
        </>
      ) : null}
      {slug === "ai-for-engineering" ? (
        <p className="mt-8 leading-7 text-muted-foreground">
          Flagship writing:{" "}
          <Link
            href="/articles/hypotheses-are-cheap-validation-is-not"
            className="underline decoration-primary/50"
          >
            Hypotheses Are Cheap; Validation Is Not
          </Link>
          . Topic map:{" "}
          <Link href="/ai-assisted" className="underline decoration-primary/50">
            Agentic AIOps for Performance & Reliability Engineering
          </Link>
          . AI proposes; traces and experiments dispose.
        </p>
      ) : null}

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/case-studies" className={buttonVariants({ variant: "outline" })}>
          Case studies
        </Link>
        <Link href="/labs" className={buttonVariants({ variant: "outline" })}>
          Labs
        </Link>
      </div>
    </article>
  );
}
