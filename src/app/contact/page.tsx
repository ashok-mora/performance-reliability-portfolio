import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { CopyText } from "@/components/copy-link";
import { ProfileLinks } from "@/components/profile-links";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Technical speaking, engineering collaboration, peer review, judging, publications, and conversations with ${site.name}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        For technical speaking, engineering collaboration, peer review, judging
        opportunities, publications, or conversations around performance,
        reliability, distributed systems, observability, and AIOps. There is no
        server-side form processor: submitting opens your local email
        application with a draft. If that fails, copy the address below.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a className="font-mono text-sm underline decoration-primary/50" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <CopyText value={site.email} label="Copy email" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        LinkedIn is an alternative to email for professional contact.
      </p>
      <ProfileLinks variant="long" className="mt-2" />
      <p className="mt-3 text-xs text-muted-foreground">
        Phone numbers and physical addresses are not published.
      </p>
      <ContactForm />
    </div>
  );
}
