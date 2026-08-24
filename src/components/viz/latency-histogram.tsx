"use client";

import { useMemo } from "react";

type Sample = { x0: number; x1: number; count: number };

function mulberry32(seed: number) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bucketsFromLognormal(mu: number, sigma: number, n = 4000): Sample[] {
  const rand = mulberry32(Math.round(mu * 1000 + sigma * 10000) || 1);
  const values: number[] = [];
  for (let i = 0; i < n; i++) {
    const u1 = rand() || 1e-9;
    const u2 = rand() || 1e-9;
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    values.push(Math.exp(mu + sigma * z));
  }
  const max = Math.min(Math.max(...values), 200);
  const bins = 24;
  const width = max / bins;
  const counts = Array.from({ length: bins }, (_, i) => ({
    x0: i * width,
    x1: (i + 1) * width,
    count: 0,
  }));
  for (const v of values) {
    if (v >= max) continue;
    const idx = Math.min(bins - 1, Math.floor(v / width));
    counts[idx].count += 1;
  }
  return counts;
}

export function LatencyHistogram({
  mu = 2.4,
  sigma = 0.55,
  caption = "Synthetic lognormal latency (ms). Not production data.",
}: {
  mu?: number;
  sigma?: number;
  caption?: string;
}) {
  const data = useMemo(() => bucketsFromLognormal(mu, sigma), [mu, sigma]);
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const width = 560;
  const height = 180;
  const pad = 28;

  return (
    <figure className="not-prose my-8">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full rounded-lg border border-border bg-card"
        role="img"
        aria-label="Latency histogram"
      >
        {data.map((bin, i) => {
          const barW = (width - pad * 2) / data.length;
          const barH = ((height - pad * 1.6) * bin.count) / maxCount;
          return (
            <rect
              key={i}
              x={pad + i * barW + 1}
              y={height - pad - barH}
              width={barW - 2}
              height={barH}
              className="fill-primary/80"
            />
          );
        })}
        <text x={pad} y={height - 8} className="fill-muted-foreground text-[10px]">
          0 ms
        </text>
        <text
          x={width - pad - 36}
          y={height - 8}
          className="fill-muted-foreground text-[10px]"
        >
          tail →
        </text>
      </svg>
      <figcaption className="mt-2 font-mono text-xs text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
