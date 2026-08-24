"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

function mulberry32(seed: number) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lognormal(rand: () => number, mu: number, sigma: number) {
  const u1 = rand() || 1e-12;
  const u2 = rand() || 1e-12;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.exp(mu + sigma * z);
}

function percentile(sorted: number[], p: number) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

export function LatencyPercentileExplorer() {
  const [tailWeight, setTailWeight] = useState(0.08);
  const [tailScale, setTailScale] = useState(3.2);
  const [omit, setOmit] = useState(false);

  const stats = useMemo(() => {
    const seed =
      Math.round(tailWeight * 1000) * 10000 +
      Math.round(tailScale * 100) * 10 +
      (omit ? 1 : 0);
    const rand = mulberry32(seed || 1);
    const samples: number[] = [];
    for (let i = 0; i < 6000; i++) {
      const body = lognormal(rand, 2.2, 0.35);
      const tail = lognormal(rand, tailScale, 0.4);
      const v = rand() < tailWeight ? tail : body;
      if (omit && v > 80) {
        continue;
      }
      samples.push(v);
    }
    const sorted = samples.sort((a, b) => a - b);
    const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length;
    return {
      mean,
      p50: percentile(sorted, 50),
      p95: percentile(sorted, 95),
      p99: percentile(sorted, 99),
      p999: percentile(sorted, 99.9),
      n: sorted.length,
      max: sorted[sorted.length - 1] ?? 0,
    };
  }, [tailWeight, tailScale, omit]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-6">
        <div>
          <div className="mb-2 flex justify-between">
            <Label>Slow-path mixture weight</Label>
            <span className="font-mono text-xs">{(tailWeight * 100).toFixed(0)}%</span>
          </div>
          <Slider
            min={0}
            max={0.4}
            step={0.01}
            value={[tailWeight]}
            onValueChange={(v) => setTailWeight(v[0] ?? tailWeight)}
          />
        </div>
        <div>
          <div className="mb-2 flex justify-between">
            <Label>Slow-path log-mean</Label>
            <span className="font-mono text-xs">{tailScale.toFixed(2)}</span>
          </div>
          <Slider
            min={2.4}
            max={4.2}
            step={0.05}
            value={[tailScale]}
            onValueChange={(v) => setTailScale(v[0] ?? tailScale)}
          />
        </div>
        <label className="flex items-start gap-3 text-sm leading-6">
          <input
            type="checkbox"
            className="mt-1"
            checked={omit}
            onChange={(e) => setOmit(e.target.checked)}
          />
          <span>
            Simulate coordinated omission: drop samples slower than 80 ms as if
            a closed-loop client never issued the next request.
          </span>
        </label>
        <p className="text-xs text-muted-foreground">
          Samples are regenerated in the browser. They are a teaching model, not
          captured production histograms.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
          Same mean, different user pain
        </p>
        <dl className="mt-4 grid gap-3 text-sm">
          <Stat k="n" v={stats.n.toLocaleString()} />
          <Stat k="mean" v={`${stats.mean.toFixed(1)} ms`} />
          <Stat k="p50" v={`${stats.p50.toFixed(1)} ms`} />
          <Stat k="p95" v={`${stats.p95.toFixed(1)} ms`} />
          <Stat k="p99" v={`${stats.p99.toFixed(1)} ms`} />
          <Stat k="p99.9" v={`${stats.p999.toFixed(1)} ms`} />
        </dl>
        <p className="mt-5 text-sm leading-6 text-muted-foreground">
          Increase the slow-path weight and watch p99 move while the mean stays
          polite. Enable omission and the histogram becomes optimistic: the
          client was blocked, so the slow work never entered the sample.
        </p>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-border/70 pb-2">
      <dt className="font-mono text-muted-foreground">{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
