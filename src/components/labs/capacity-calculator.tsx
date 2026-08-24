"use client";

import { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { capacityFromDemand, formatUtilization } from "@/lib/capacity";
import { useLabQuery } from "@/components/labs/use-lab-query";

const defaults = {
  rps: 800,
  serviceMs: 50,
  instances: 8,
  slots: 2,
  targetUtil: 0.7,
};

export function CapacityCalculator({
  query,
}: {
  query?: Record<string, string | string[] | undefined>;
}) {
  const { values, patch, reset } = useLabQuery(defaults, query);
  const { rps, serviceMs, instances, slots, targetUtil } = values;

  const model = useMemo(
    () =>
      capacityFromDemand({
        arrivalRate: rps,
        serviceDemandSeconds: serviceMs / 1000,
        instances,
        slotsPerInstance: slots,
        targetUtilization: targetUtil,
      }),
    [rps, serviceMs, instances, slots, targetUtil],
  );

  function exportCsv() {
    const rows = [
      "metric,value",
      `offeredConcurrency,${model.offeredConcurrency}`,
      `availableSlots,${model.availableSlots}`,
      `utilization,${model.utilization ?? ""}`,
      `requiredInstances,${model.requiredInstances ?? ""}`,
      `headroomSlots,${model.headroomSlots ?? ""}`,
      `saturated,${model.saturated}`,
    ];
    downloadCsv("capacity.csv", rows.join("\n"));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        <Field label="Arrival rate λ" value={`${rps} RPS`}>
          <Slider min={1} max={5000} step={10} value={[rps]} onValueChange={(v) => patch({ rps: v[0] ?? rps })} />
        </Field>
        <Field label="Mean service demand S (excludes queueing)" value={`${serviceMs} ms`}>
          <Slider
            min={1}
            max={800}
            step={1}
            value={[serviceMs]}
            onValueChange={(v) => patch({ serviceMs: v[0] ?? serviceMs })}
          />
        </Field>
        <Field label="Instances N" value={String(instances)}>
          <Slider min={1} max={64} step={1} value={[instances]} onValueChange={(v) => patch({ instances: v[0] ?? instances })} />
        </Field>
        <Field label="Effective service slots per instance k" value={String(slots)}>
          <Slider min={1} max={32} step={1} value={[slots]} onValueChange={(v) => patch({ slots: v[0] ?? slots })} />
        </Field>
        <Field label="Target utilization" value={`${Math.round(targetUtil * 100)}%`}>
          <Slider
            min={0.3}
            max={0.95}
            step={0.01}
            value={[targetUtil]}
            onValueChange={(v) => patch({ targetUtil: v[0] ?? targetUtil })}
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={reset}>
            Reset
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
          Offered concurrency λS against slots Nk
        </p>
        {model.invalidReason ? (
          <p className="mt-4 text-sm text-destructive">{model.invalidReason}</p>
        ) : (
          <dl className="mt-4 grid gap-3 text-sm">
            <Row k="Offered concurrency λS" v={model.offeredConcurrency.toFixed(2)} />
            <Row k="Available slots Nk" v={String(model.availableSlots)} />
            <Row k="Current utilization" v={formatUtilization(model.utilization)} />
            <Row k="Required instances" v={String(model.requiredInstances)} />
            <Row
              k="Headroom (slots)"
              v={model.headroomSlots === null ? "—" : model.headroomSlots.toFixed(2)}
            />
            <Row k="Saturation" v={model.saturated ? "saturated (no spare slots)" : "has spare slots"} />
          </dl>
        )}
        <div className="mt-5 space-y-2 text-xs leading-5 text-muted-foreground">
          <p>
            <strong className="text-foreground">Service demand S</strong> is time the
            request occupies a slot, excluding queue wait.
          </p>
          <p>
            <strong className="text-foreground">Queue time</strong> is wait for a slot.
            Residence time is queue + service. Little&apos;s Law uses residence time;
            this calculator does not treat measured latency as S.
          </p>
        </div>
        {model.saturated ? (
          <p className="mt-3 text-sm text-destructive">
            Offered concurrency exceeds slots. A stationary queue does not exist
            at this demand; percentiles are undefined rather than infinite.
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

function downloadCsv(name: string, body: string) {
  const blob = new Blob([body], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
