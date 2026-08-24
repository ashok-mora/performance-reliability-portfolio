import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { buttonVariants } from "@/components/ui/button";
import { ProfilePortrait } from "@/components/profile-photo";

export const metadata: Metadata = {
  title: "About",
  description: `Career stance and technical philosophy for ${site.name}.`,
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">About</h1>
      <div className="mt-8 grid gap-8 sm:grid-cols-[minmax(0,240px)_1fr] sm:items-start">
        <ProfilePortrait priority sizes="(max-width: 640px) 100vw, 240px" />
        <div>
          <p className="leading-7 text-muted-foreground">
            {site.name} works at the intersection of performance engineering and
            reliability engineering: how complex distributed systems are
            designed, measured, scaled, and repaired. This site is a technical
            platform, not a résumé. Job titles, employers, awards, and
            production trophies are omitted until they can be stated without
            theater.
          </p>
          <p className="mt-4 font-mono text-sm text-muted-foreground">
            {site.tagline}
          </p>
        </div>
      </div>
      <h2 className="mt-12 text-xl font-semibold">Technical philosophy</h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
        <li>
          Workload models before scripts. A tool cannot save an unstated
          experiment.
        </li>
        <li>
          Percentiles, queues, and saturation over averages and CPU folklore.
        </li>
        <li>
          Correlation is not causation. Traces and controlled tests close
          claims.
        </li>
        <li>
          AI is an operating layer for research, drafting, diagrams, and
          review — never a source of invented metrics or autonomous production
          change.
        </li>
        <li>
          Named frameworks beat personal branding. The Performance Engineering
          Lifecycle exists so the work can be argued with.
        </li>
      </ul>
      <h2 className="mt-12 text-xl font-semibold">How this site is run</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Content lives in Git as MDX. Agents (Cursor or Claude Code) share{" "}
        <code className="rounded bg-muted px-1">AGENTS.md</code> as the
        constitution. Substantive changes go through a branch and human
        review. Nothing here is auto-published from a model.
      </p>
      <div className="mt-10">
        <Link href="/contact" className={buttonVariants()}>
          Contact
        </Link>
      </div>
    </article>
  );
}
