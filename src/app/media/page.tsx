import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { aboutBio } from "@/lib/positioning";
import { talks } from "@/lib/speaking";
import { ProfilePortrait } from "@/components/profile-photo";
import { ProfileLinks } from "@/components/profile-links";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Media",
  description: `Bios, speaking topics, and contact for ${site.name}.`,
};

export default function MediaPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Media</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        Independent technical commentary. Views are {site.name}&apos;s own. The
        approved delivered record is IEEE Charlotte Section Queen City Lightning
        Talks, 2026. Other topics are available, not a fabricated calendar.
      </p>
      <div className="mt-8 max-w-xs">
        <ProfilePortrait squareOnMobile={false} sizes="240px" />
      </div>
      <h2 className="mt-10 text-xl font-semibold">Short bio</h2>
      <p className="mt-3 leading-7 text-muted-foreground">{aboutBio.short}</p>
      <h2 className="mt-10 text-xl font-semibold">Medium bio</h2>
      <p className="mt-3 leading-7 text-muted-foreground">{aboutBio.medium}</p>
      <h2 className="mt-10 text-xl font-semibold">Long bio</h2>
      <p className="mt-3 leading-7 text-muted-foreground">{aboutBio.long}</p>
      <h2 className="mt-10 text-xl font-semibold">Title and topics</h2>
      <p className="mt-3 text-muted-foreground">
        {site.role}. Specialization: {site.title}. {site.memberships.join(" · ")}.
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
        {talks.map((talk) => (
          <li key={talk.slug}>{talk.title}</li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl font-semibold">Contact</h2>
      <p className="mt-3 text-muted-foreground">
        Speaking and media:{" "}
        <a className="underline decoration-primary/50" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </p>
      <ProfileLinks variant="long" className="mt-4" />
      <p className="mt-6">
        <Link href="/disclosures" className={buttonVariants({ variant: "outline" })}>
          Employer / disclosure statement
        </Link>
      </p>
    </article>
  );
}
