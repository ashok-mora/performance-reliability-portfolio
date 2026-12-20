import Link from "next/link";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";
import { FooterConnect } from "@/components/profile-links";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-xl">
          <p className="hidden sm:block">
            {site.name} · {site.role}
          </p>
          <p className="sm:hidden">{site.footerShort}</p>
          <p className="mt-2 text-xs leading-5">
            Independent technical writing by {site.name}. Examples are labeled
            measured, anonymized, modeled, or synthetic.{" "}
            <Link href="/disclosures" className="underline decoration-primary/50">
              Disclosures
            </Link>
            .
          </p>
        </div>
        <FooterConnect />
        <div className="flex flex-wrap gap-4">
          <Link href="/work" className="hover:text-foreground">
            Work
          </Link>
          <Link href="/labs" className="hover:text-foreground">
            Labs
          </Link>
          <Link href="/speaking" className="hover:text-foreground">
            Speaking
          </Link>
          <Link href="/media" className="hover:text-foreground">
            Media
          </Link>
          <Link href="/notes" className="hover:text-foreground">
            Notes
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
