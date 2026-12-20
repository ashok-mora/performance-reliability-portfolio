import type { Metadata } from "next";
import { EvidenceBadge } from "@/components/evidence-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { site } from "@/lib/site";
import { talks, talkStatusLabel } from "@/lib/speaking";

export const metadata: Metadata = {
  title: "Speaking",
  description: `Talk topics offered by ${site.name}. Topics are available unless a delivered record exists.`,
};

export default function SpeakingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Speaking</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        These are topics, not a conference history. A talk is marked previously
        delivered only when an approved event and year exist. Queen City
        Lightning Talks is that record; remaining sessions are available.
      </p>
      <div className="mt-10 grid gap-4">
        {talks.map((talk) => (
          <Card key={talk.slug} id={talk.slug}>
            <CardHeader>
              <EvidenceBadge
                kind="talks"
                evidenceType={talk.status === "previously-delivered" ? "practitioner-pattern" : "proposed"}
              />
              <p className="font-mono text-xs text-primary">{talkStatusLabel[talk.status]}</p>
              <CardTitle className="text-xl">{talk.title}</CardTitle>
              <CardDescription>{talk.abstract}</CardDescription>
              {talk.event && talk.when ? (
                <p className="font-mono text-xs text-muted-foreground">
                  {talk.event} · {talk.when}
                </p>
              ) : null}
            </CardHeader>
            <dl className="grid gap-2 px-6 pb-6 text-sm">
              <div>
                <dt className="font-mono text-xs text-muted-foreground">Audience</dt>
                <dd>{talk.audience}</dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-muted-foreground">Duration</dt>
                <dd>{talk.durations.join(" · ")}</dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-muted-foreground">Takeaways</dt>
                <dd>
                  <ul className="mt-1 list-disc pl-5">
                    {talk.takeaways.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </div>
  );
}
