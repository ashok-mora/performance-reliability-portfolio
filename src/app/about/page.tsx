import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { aboutBio, operatingModel, pillars, staffScope } from "@/lib/positioning";
import { buttonVariants } from "@/components/ui/button";
import { ProfilePortrait } from "@/components/profile-photo";

export const metadata: Metadata = {
  title: "About",
  description: `${site.role} specializing in ${site.title}.`,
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
          <p className="mt-2 text-sm text-muted-foreground">{site.title}</p>
          <p className="mt-4 leading-7 text-muted-foreground">{aboutBio.short}</p>
          {site.github ? (
            <p className="mt-4">
              <a className="underline decoration-primary/50" href={site.github}>
                GitHub
              </a>
            </p>
          ) : null}
        </div>
      </div>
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
        Years of experience, education, certifications, employers, and a career
        timeline are omitted until they exist as approved data. A CV download
        appears only when a real file is in the repository. This is a technical
        platform, not a résumé.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/contact" className={buttonVariants()}>
          Contact
        </Link>
        <Link href="/disclosures" className={buttonVariants({ variant: "outline" })}>
          Disclosures
        </Link>
      </div>
    </article>
  );
}
