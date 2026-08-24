"use client";

export function QueueingCurve({
  caption = "M/M/1 mean response time vs utilization. Synthetic model, not a measured system.",
}: {
  caption?: string;
}) {
  const points = Array.from({ length: 40 }, (_, i) => {
    const rho = 0.05 + (i / 39) * 0.9;
    const r = 1 / (1 - rho);
    return { rho, r };
  });
  const maxR = Math.max(...points.map((p) => p.r));
  const w = 560;
  const h = 200;
  const pad = 36;
  const path = points
    .map((p, i) => {
      const x = pad + (p.rho * (w - pad * 2)) / 0.95;
      const y = h - pad - (p.r / maxR) * (h - pad * 1.5);
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <figure className="not-prose my-8">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full rounded-lg border border-border bg-card"
        role="img"
        aria-label="Queueing delay versus utilization"
      >
        <path d={path} fill="none" className="stroke-primary" strokeWidth="2" />
        <text x={pad} y={h - 10} className="fill-muted-foreground text-[10px]">
          utilization ρ
        </text>
        <text x={8} y={18} className="fill-muted-foreground text-[10px]">
          E[R]
        </text>
      </svg>
      <figcaption className="mt-2 font-mono text-xs text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
