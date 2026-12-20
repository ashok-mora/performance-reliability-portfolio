import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import {
  aboutNarrative,
  operatingModel,
  pillars,
  staffScope,
} from "@/lib/positioning";
import { professionalActivities } from "@/lib/recognition";
import { buttonVariants } from "@/components/ui/button";
import { ProfilePortrait } from "@/components/profile-photo";
import { ProfileLinks } from "@/components/profile-links";

export const metadata: Metadata = {
  title: "About",
  description: aboutNarrative[0],
  alternates: { canonical: `${site.url}/about` },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">About</h1>
      <div className="mt-8 grid gap-8 sm:grid-cols-[minmax(0,240px)_1fr] sm:items-start">
        <ProfilePortrait priority sizes="(max-width: 640px) 100vw, 240px" />
        <div>
          <p className="font-mono text-xs tracking-widest text-primary uppercase">
            {site.role}
          </p>
          <p className="mt-4 leading-7 text-muted-foreground">{aboutNarrative[0]}</p>
          <ProfileLinks variant="long" className="mt-4" />
        </div>
      </div>
      <div className="mt-10 space-y-4 leading-7 text-muted-foreground">
        {aboutNarrative.slice(1).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-8 font-mono text-xs leading-5 text-muted-foreground">
        Professional activities
        <span className="mt-2 block text-sm text-foreground">{professionalActivities}</span>
      </p>
      <h2 className="mt-12 text-xl font-semibold">Staff-level operating model</h2>
      <p className="mt-4 leading-7 text-muted-foreground">{staffScope}</p>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
        {operatingModel.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h2 className="mt-12 text-xl font-semibold">Core domains</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
        {pillars.map((pillar) => (
          <li key={pillar.slug}>
            <Link href={pillar.href} className="underline decoration-primary/50">
              {pillar.title}
            </Link>
            {" — "}
            {pillar.summary}
          </li>
        ))}
      </ul>
      <h2 className="mt-12 text-xl font-semibold">What this page does not list</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Employer architecture, customer identifiers, confidential telemetry, and
        internal project names are not published. Years of experience and
        professional-community roles appear only when they are approved public
        facts. A CV download appears only when a real file is in the repository.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/contact" className={buttonVariants()}>
          Contact
        </Link>
        <Link href="/recognition" className={buttonVariants({ variant: "outline" })}>
          Recognition
        </Link>
        <Link href="/disclosures" className={buttonVariants({ variant: "ghost" })}>
          Disclosures
        </Link>
      </div>
    </article>
  );
}
