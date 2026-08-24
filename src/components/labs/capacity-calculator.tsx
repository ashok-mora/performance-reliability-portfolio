"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function CapacityCalculator() {
  const [rps, setRps] = useState(800);
  const [latencyMs, setLatencyMs] = useState(120);
  const [instances, setInstances] = useState(8);
  const [targetUtil, setTargetUtil] = useState(0.7);

  const model = useMemo(() => {
    const wSec = latencyMs / 1000;
    const lambda = rps;
    const L = lambda * wSec;
    const concurrencyPerInstance = L / instances;
    const serviceRatePerInstance = 1 / wSec;
    const offeredPerInstance = lambda / instances;
    const rho = offeredPerInstance / serviceRatePerInstance;
    const required = Math.ceil(lambda / (targetUtil * serviceRatePerInstance));
    return { L, concurrencyPerInstance, rho, required, serviceRatePerInstance };
  }, [rps, latencyMs, instances, targetUtil]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        <Field
          label="Arrival rate"
          value={`${rps} RPS`}
        >
          <Slider
            min={50}
            max={5000}
            step={10}
            value={[rps]}
            onValueChange={(v) => setRps(v[0] ?? rps)}
          />
        </Field>
        <Field label="Mean service time" value={`${latencyMs} ms`}>
          <Slider
            min={5}
            max={800}
            step={5}
            value={[latencyMs]}
            onValueChange={(v) => setLatencyMs(v[0] ?? latencyMs)}
          />
        </Field>
        <Field label="Instances" value={String(instances)}>
          <Slider
            min={1}
            max={64}
            step={1}
            value={[instances]}
            onValueChange={(v) => setInstances(v[0] ?? instances)}
          />
        </Field>
        <Field
          label="Target utilization"
          value={`${Math.round(targetUtil * 100)}%`}
        >
          <Slider
            min={0.3}
            max={0.95}
            step={0.01}
            value={[targetUtil]}
            onValueChange={(v) => setTargetUtil(v[0] ?? targetUtil)}
          />
        </Field>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
          Little’s Law · L = λW
        </p>
        <dl className="mt-4 grid gap-3 text-sm">
          <Row k="In-flight requests L" v={model.L.toFixed(1)} />
          <Row
            k="Concurrency / instance"
            v={model.concurrencyPerInstance.toFixed(2)}
          />
          <Row k="Utilization ρ (open model)" v={model.rho.toFixed(2)} />
          <Row k="Instances at target ρ" v={String(model.required)} />
        </dl>
        <p className="mt-5 text-xs leading-5 text-muted-foreground">
          This is an open-loop approximation: it treats measured mean latency as
          service time and ignores queueing extra delay. When ρ approaches 1,
          actual latency grows faster than this model. Use it to bound capacity,
          then validate with a closed or arrival-rate load test.
        </p>
        {model.rho >= 0.85 ? (
          <p className="mt-3 text-sm text-destructive">
            Saturation warning: modeled utilization is {model.rho.toFixed(2)}.
            Expect queue growth, timeout amplification, and unstable percentiles.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <Label>{label}</Label>
        <span className="font-mono text-xs text-muted-foreground">{value}</span>
      </div>
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border/70 pb-2">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
