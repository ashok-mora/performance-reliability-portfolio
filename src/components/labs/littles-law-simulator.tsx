"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function LittlesLawSimulator() {
  const [lambda, setLambda] = useState(12);
  const [w, setW] = useState(0.4);
  const L = lambda * w;
  const dots = useMemo(() => Math.max(1, Math.round(L)), [L]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-6">
        <div>
          <div className="mb-2 flex justify-between">
            <Label>Arrival rate λ (req/s)</Label>
            <span className="font-mono text-xs">{lambda.toFixed(1)}</span>
          </div>
          <Slider
            min={1}
            max={40}
            step={0.5}
            value={[lambda]}
            onValueChange={(v) => setLambda(v[0] ?? lambda)}
          />
        </div>
        <div>
          <div className="mb-2 flex justify-between">
            <Label>Residence time W (s)</Label>
            <span className="font-mono text-xs">{w.toFixed(2)}</span>
          </div>
          <Slider
            min={0.05}
            max={2}
            step={0.05}
            value={[w]}
            onValueChange={(v) => setW(v[0] ?? w)}
          />
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          Little’s Law holds for a stable system over a long enough interval: the
          average number of requests in the system equals arrival rate times
          average time in the system. It does not tell you <em>why</em> W grew.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="font-mono text-sm">
          L = λW = {lambda.toFixed(1)} × {w.toFixed(2)} ={" "}
          <span className="text-primary">{L.toFixed(2)}</span>
        </p>
        <div className="mt-4 flex min-h-40 flex-wrap content-start gap-2 rounded-lg border border-dashed border-border p-3">
          {Array.from({ length: dots }).map((_, i) => (
            <span
              key={i}
              className="size-3 rounded-full bg-primary/80"
              aria-hidden
            />
          ))}
        </div>
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Each dot ≈ one in-flight request in the mean
        </p>
      </div>
    </div>
  );
}
