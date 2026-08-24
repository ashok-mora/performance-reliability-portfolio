import Link from "next/link";
import { pelStages, pelTracks, pelVersion } from "@/lib/site";
import { cn } from "@/lib/utils";

export function PelDiagram({ compact = false }: { compact?: boolean }) {
  return (
    <div className="not-prose my-8">
      {!compact ? (
        <p className="mb-3 font-mono text-xs text-muted-foreground">
          PEL v{pelVersion.version} · updated {pelVersion.updated} · Ashok
          Mora&apos;s practitioner framework, not an industry standard
        </p>
      ) : null}
      <ol
        className={cn(
          "grid gap-0 overflow-hidden rounded-xl border border-border bg-card",
          compact ? "md:grid-cols-4" : "md:grid-cols-1",
        )}
      >
        {pelStages.map((stage, index) => (
          <li
            key={stage.id}
            id={stage.id}
            className="border-b border-border px-4 py-4 last:border-b-0"
          >
            <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
              {String(index + 1).padStart(2, "0")}
            </p>
            <p className="mt-1 font-medium">{stage.name}</p>
            {!compact ? (
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{stage.summary}</p>
            ) : null}
            {!compact ? (
              <dl className="mt-4 grid gap-2 text-sm">
                <Detail k="Purpose" v={stage.purpose} />
                <Detail k="Inputs" v={stage.inputs} />
                <Detail k="Outputs" v={stage.outputs} />
                <Detail k="Required artifact" v={stage.artifact} />
                <Detail k="Common failure mode" v={stage.failureMode} />
                <div>
                  <dt className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                    Questions
                  </dt>
                  <dd>
                    <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                      {stage.questions.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                    Related
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    {stage.related.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="underline decoration-primary/50"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </dd>
                </div>
              </dl>
            ) : null}
          </li>
        ))}
      </ol>
      {!compact ? (
        <>
          <h2 className="mt-10 text-lg font-semibold">Cross-cutting tracks</h2>
          <ul className="mt-4 grid gap-3">
            {pelTracks.map((track) => (
              <li key={track.name} className="rounded-xl border border-border bg-card p-4">
                <p className="font-medium">{track.name}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{track.summary}</p>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-lg font-semibold">Changelog</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {pelVersion.changelog.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

function Detail({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
        {k}
      </dt>
      <dd className="mt-1 text-muted-foreground">{v}</dd>
    </div>
  );
}
