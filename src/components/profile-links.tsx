import { externalProfiles, site } from "@/lib/site";
import { cn } from "@/lib/utils";

function ExternalProfileAnchor({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

export function ProfileLinks({
  variant = "compact",
  className,
}: {
  variant?: "compact" | "long" | "author";
  className?: string;
}) {
  if (externalProfiles.length === 0) return null;
  const long = variant !== "compact";
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
      {externalProfiles.map((profile) => (
        <li key={profile.id}>
          <ExternalProfileAnchor
            href={profile.href}
            className="inline-flex min-h-11 items-center text-sm underline decoration-primary/50 hover:text-foreground"
          >
            {long ? profile.longLabel : profile.label}
          </ExternalProfileAnchor>
        </li>
      ))}
    </ul>
  );
}

export function FooterConnect() {
  return (
    <nav aria-label="Elsewhere">
      <p className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
        Elsewhere
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        {externalProfiles.map((profile) => (
          <li key={profile.id}>
            <ExternalProfileAnchor
              href={profile.href}
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {profile.label}
            </ExternalProfileAnchor>
          </li>
        ))}
        <li>
          <a href="/feed.xml" className="inline-flex min-h-11 items-center hover:text-foreground">
            RSS
          </a>
        </li>
        <li>
          <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center hover:text-foreground">
            Email
          </a>
        </li>
      </ul>
    </nav>
  );
}
