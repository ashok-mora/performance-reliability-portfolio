import { cn } from "@/lib/utils";

export function Callout({
  title,
  children,
  tone = "note",
}: {
  title?: string;
  children: React.ReactNode;
  tone?: "note" | "warn" | "claim";
}) {
  return (
    <aside
      className={cn(
        "mt-6 rounded-lg border p-4 text-sm leading-6",
        tone === "warn" && "border-destructive/40 bg-destructive/10",
        tone === "claim" && "border-primary/40 bg-primary/5",
        tone === "note" && "border-border bg-muted/40",
      )}
    >
      {title ? <p className="font-medium text-foreground">{title}</p> : null}
      <div className="mt-1 text-muted-foreground">{children}</div>
    </aside>
  );
}
