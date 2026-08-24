import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Speaking, collaboration, and engineering conversation with ${site.name}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        For speaking, technical collaboration, or a serious conversation about
        performance and reliability work. There is no automated send: this form
        opens your mail client so the message stays in your hands.
      </p>
      <p className="mt-3 font-mono text-sm">
        <a className="underline decoration-primary/50" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </p>
      <ContactForm />
    </div>
  );
}
