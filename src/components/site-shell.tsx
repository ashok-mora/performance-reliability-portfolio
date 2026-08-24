import Link from "next/link";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          {site.name} · {site.role}
        </p>
        <p className="max-w-xl text-xs leading-5">
          Independent technical writing by {site.name}. Examples are labeled
          measured, anonymized, modeled, or synthetic.{" "}
          <Link href="/disclosures" className="underline decoration-primary/50">
            Disclosures
          </Link>
          .
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/media" className="hover:text-foreground">
            Media
          </Link>
          <Link href="/notes" className="hover:text-foreground">
            Notes
          </Link>
          <a href="/feed.xml" className="hover:text-foreground">
            RSS
          </a>
          <Link href="/contact" className="hover:text-foreground">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
