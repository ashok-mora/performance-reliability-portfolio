import { pelStages } from "@/lib/site";
import { cn } from "@/lib/utils";

export function PelDiagram({ compact = false }: { compact?: boolean }) {
  return (
    <ol
      className={cn(
        "not-prose my-8 grid gap-0 overflow-hidden rounded-xl border border-border bg-card",
        compact ? "md:grid-cols-4" : "md:grid-cols-2",
      )}
    >
      {pelStages.map((stage, index) => (
        <li
          key={stage.id}
          className="border-border px-4 py-4 md:border-r md:odd:border-r md:even:border-r-0 md:[&:nth-child(2n)]:border-r-0 border-b last:border-b-0"
        >
          <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
            {String(index + 1).padStart(2, "0")}
          </p>
          <p className="mt-1 font-medium">{stage.name}</p>
          {!compact ? (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{stage.summary}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
