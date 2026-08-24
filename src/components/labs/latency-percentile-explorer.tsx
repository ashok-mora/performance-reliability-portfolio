"use client";

import { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { simulateCoordinatedOmission, summarize } from "@/lib/coordinated-omission";
import { useLabQuery } from "@/components/labs/use-lab-query";

const defaults = {
  tailWeight: 0.08,
  tailScale: 3.2,
  closedLoop: false,
  seed: 7,
};

export function LatencyPercentileExplorer({
  query,
}: {
  query?: Record<string, string | string[] | undefined>;
}) {
  const { values, patch, reset } = useLabQuery(defaults, query);
  const { tailWeight, tailScale, closedLoop, seed } = values;

  const sim = useMemo(
    () =>
      simulateCoordinatedOmission({
        durationSeconds: 12,
        intendedIntervalSeconds: 0.02,
        closedLoop,
        seed,
        tailWeight,
        tailLogMean: tailScale,
      }),
    [tailWeight, tailScale, closedLoop, seed],
  );

  const uncorrected = summarize(sim.uncorrected);
  const corrected = summarize(sim.corrected);
  const openLoop = summarize(sim.openLoop);

  function exportCsv() {
    const lines = ["kind,ms", ...sim.uncorrected.map((ms) => `uncorrected,${ms}`)];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "coordinated-omission.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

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
            onValueChange={(v) => patch({ tailWeight: v[0] ?? tailWeight })}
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
            onValueChange={(v) => patch({ tailScale: v[0] ?? tailScale })}
          />
        </div>
        <div>
          <div className="mb-2 flex justify-between">
            <Label htmlFor="seed">Deterministic seed</Label>
            <span className="font-mono text-xs">{seed}</span>
          </div>
          <Slider
            id="seed"
            min={1}
            max={99}
            step={1}
            value={[seed]}
            onValueChange={(v) => patch({ seed: v[0] ?? seed })}
          />
        </div>
        <label className="flex items-start gap-3 text-sm leading-6">
          <input
            type="checkbox"
            className="mt-1"
            checked={closedLoop}
            onChange={(e) => patch({ closedLoop: e.target.checked })}
          />
          <span>
            Closed-loop issue timing: the next request starts only after the
            previous completes. Intended constant-rate arrivals that never start
            are omitted — not dropped for being slow.
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={reset}>
            Reset
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
            Export uncorrected CSV
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Teaching model. Samples are regenerated in the browser from the seed.
        </p>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
            Intended vs issued
          </p>
          <dl className="mt-4 grid gap-3 text-sm">
            <Stat k="Intended arrivals" v={sim.intendedArrivals.toLocaleString()} />
            <Stat k="Issued (closed-loop completions)" v={sim.issued.toLocaleString()} />
            <Stat k="Omitted scheduled requests" v={sim.omitted.toLocaleString()} />
          </dl>
        </div>
        <ComparisonTable
          uncorrected={uncorrected}
          corrected={corrected}
          openLoop={openLoop}
        />
      </div>
    </div>
  );
}

function ComparisonTable({
  uncorrected,
  corrected,
  openLoop,
}: {
  uncorrected: ReturnType<typeof summarize>;
  corrected: ReturnType<typeof summarize>;
  openLoop: ReturnType<typeof summarize>;
}) {
  const rows = [
    ["n", uncorrected.n, corrected.n, openLoop.n],
    ["mean (ms)", uncorrected.mean, corrected.mean, openLoop.mean],
    ["p50", uncorrected.p50, corrected.p50, openLoop.p50],
    ["p95", uncorrected.p95, corrected.p95, openLoop.p95],
    ["p99", uncorrected.p99, corrected.p99, openLoop.p99],
  ] as const;

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card p-5">
      <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
        Uncorrected vs expected-interval correction vs open-loop
      </p>
      <table className="mt-4 w-full min-w-[28rem] text-left text-sm">
        <caption className="sr-only">
          Percentiles for uncorrected closed-loop samples, expected-interval
          correction, and open-loop intended arrivals
        </caption>
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th scope="col" className="py-2 pr-3 font-mono text-xs">
              Metric
            </th>
            <th scope="col" className="py-2 pr-3 font-mono text-xs">
              Uncorrected
            </th>
            <th scope="col" className="py-2 pr-3 font-mono text-xs">
              Corrected
            </th>
            <th scope="col" className="py-2 font-mono text-xs">
              Open-loop
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, a, b, c]) => (
            <tr key={label} className="border-b border-border/60">
              <th scope="row" className="py-2 pr-3 font-mono text-muted-foreground">
                {label}
              </th>
              <td className="py-2 pr-3 font-mono">{format(a)}</td>
              <td className="py-2 pr-3 font-mono">{format(b)}</td>
              <td className="py-2 font-mono">{format(c)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        Closed-loop clients hide delay by failing to issue the next request.
        Correction re-inflates missed intervals; it is not a measurement of
        production. Open-loop is the comparison: every intended arrival is
        issued regardless of in-flight work.
      </p>
    </div>
  );
}

function format(value: number) {
  return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1);
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-border/70 pb-2">
      <dt className="font-mono text-muted-foreground">{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
