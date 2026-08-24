import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { CopyText } from "@/components/copy-link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Speaking, media, collaboration, and advisory conversations with ${site.name}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        For speaking, media commentary, technical collaboration, or advisory
        conversations. There is no server-side form processor: submitting opens
        your local email application with a draft. If that fails, copy the
        address below.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a className="font-mono text-sm underline decoration-primary/50" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <CopyText value={site.email} label="Copy email" />
      </div>
      {site.github ? (
        <p className="mt-3 text-sm">
          <a className="underline decoration-primary/50" href={site.github}>
            GitHub
          </a>
        </p>
      ) : null}
      <p className="mt-3 text-xs text-muted-foreground">
        Phone numbers and physical addresses are not published.
      </p>
      <ContactForm />
    </div>
  );
}
