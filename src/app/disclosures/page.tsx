import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclosures",
  description: `Publication, evidence, confidentiality, and AI-assistance policy for ${site.name}.`,
  alternates: { canonical: `${site.url}/disclosures` },
};

export default function DisclosuresPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Disclosures</h1>
      <p className="mt-6 leading-7 text-muted-foreground">
        This site is an independent personal publication by {site.name}. Views
        are Ashok&apos;s own. They do not represent any employer, customer, or
        conference.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Confidentiality</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Employer architecture, customer identifiers, and confidential telemetry
        are not published. Walkthroughs that teach a mechanism use synthetic or
        modeled numbers and say so on the page.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Evidence types</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Every technical page carries an evidence badge. The current vocabulary:
        measured, approved-anonymized, practitioner pattern, modeled, synthetic
        walkthrough, interactive model, technical essay, working note, framework,
        prototype, proposed, and research topic. If a page cannot say which of
        these it is, it is not finished.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Synthetic and modeled content</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Histograms, capacity tables, and walkthrough numbers are teaching models
        unless a piece cites measured production data from a verified intake
        brief. A reconstructed walkthrough is not a client case study.
      </p>
      <h2 className="mt-10 text-xl font-semibold">AI assistance</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Models are used for research, drafting, diagrams, and review. They are
        not a source of invented metrics, employers, talks, or production
        outcomes. Proposed AI capabilities are labeled proposed, prototype, or
        research topic — never as deployed practice unless that is true.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Corrections</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Send corrections to{" "}
        <a className="underline decoration-primary/50" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        . Substantive changes go through Git.
      </p>
      <h2 className="mt-10 text-xl font-semibold">License</h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Original writing on this site is published for professional communication.
        Code in the repository follows the license file in Git when one is
        present. Do not scrape customer-looking detail that is not here; it was
        never published.
      </p>
      <p className="mt-10 text-sm">
        <Link href="/contact" className="underline decoration-primary/50">
          Contact
        </Link>
      </p>
    </article>
  );
}
