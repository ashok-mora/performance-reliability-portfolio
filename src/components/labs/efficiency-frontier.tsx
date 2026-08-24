"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  costPerMillionRequests,
  monthlyCost,
  responsePercentile,
} from "@/lib/queueing";

const MAX_SERVERS = 80;

function formatMs(seconds: number) {
  if (!Number.isFinite(seconds)) return "no steady state";
  return `${(seconds * 1000).toFixed(0)} ms`;
}

function formatMoney(value: number) {
  if (!Number.isFinite(value)) return "—";
  if (value >= 100) {
    return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }
  // Cheap requests at a low price point would otherwise all render as $0.00.
  const decimals = value >= 1 ? 2 : value >= 0.01 ? 3 : 4;
  return `$${value.toFixed(decimals)}`;
}

export function EfficiencyFrontier() {
  const [rps, setRps] = useState(600);
  const [serviceMs, setServiceMs] = useState(45);
  const [servers, setServers] = useState(40);
  const [price, setPrice] = useState(0.09);
  const [slo, setSlo] = useState(250);

  const serviceSeconds = serviceMs / 1000;

  const sweep = useMemo(() => {
    const rows = [];
    for (let c = 1; c <= MAX_SERVERS; c++) {
      const { result, latency } = responsePercentile(
        rps,
        serviceSeconds,
        c,
        0.99,
      );
      if (!result.stable) continue;
      rows.push({
        servers: c,
        rho: result.rho,
        p99: latency,
        meanResponse: result.meanResponse,
        unitCost: costPerMillionRequests(c, price, rps),
        monthly: monthlyCost(c, price),
      });
    }
    return rows;
  }, [rps, serviceSeconds, price]);

  const current = useMemo(
    () => sweep.find((row) => row.servers === servers) ?? null,
    [sweep, servers],
  );

  const cheapestCompliant = useMemo(
    () => sweep.find((row) => row.p99 * 1000 <= slo) ?? null,
    [sweep, slo],
  );

  const chart = useMemo(() => {
    // Zoom to the region around the SLO, but never hide the frontier entirely:
    // when no sizing comes close to the target, plot every stable point.
    const nearSlo = sweep.filter((row) => row.p99 * 1000 <= slo * 6);
    const points = nearSlo.length > 0 ? nearSlo : sweep;
    if (points.length === 0) return null;
    const xs = points.map((p) => p.unitCost);
    const ys = points.map((p) => p.p99 * 1000);
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.min(...ys);
    const yMax = Math.max(...ys);
    const w = 520;
    const h = 240;
    const pad = 44;
    const sx = (v: number) =>
      pad + ((v - xMin) / Math.max(xMax - xMin, 1e-9)) * (w - pad * 1.5);
    const sy = (v: number) =>
      h - pad - ((v - yMin) / Math.max(yMax - yMin, 1e-9)) * (h - pad * 1.6);
    return { points, sx, sy, w, h, pad, sloY: sy(slo), yMin, yMax };
  }, [sweep, slo]);

  return (
    <div className="grid gap-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <Field label="Arrival rate" value={`${rps} RPS`}>
            <Slider
              min={50}
              max={4000}
              step={10}
              value={[rps]}
              onValueChange={(v) => setRps(v[0] ?? rps)}
            />
          </Field>
          <Field label="Mean service time" value={`${serviceMs} ms`}>
            <Slider
              min={5}
              max={400}
              step={5}
              value={[serviceMs]}
              onValueChange={(v) => setServiceMs(v[0] ?? serviceMs)}
            />
          </Field>
          <Field label="Concurrent servers (instances × workers)" value={String(servers)}>
            <Slider
              min={1}
              max={MAX_SERVERS}
              step={1}
              value={[servers]}
              onValueChange={(v) => setServers(v[0] ?? servers)}
            />
          </Field>
          <Field label="Price per server-hour" value={`$${price.toFixed(3)}`}>
            <Slider
              min={0.005}
              max={0.5}
              step={0.005}
              value={[price]}
              onValueChange={(v) => setPrice(v[0] ?? price)}
            />
          </Field>
          <Field label="p99 SLI threshold" value={`${slo} ms`}>
            <Slider
              min={40}
              max={1500}
              step={10}
              value={[slo]}
              onValueChange={(v) => setSlo(v[0] ?? slo)}
            />
          </Field>
          <p className="text-xs leading-5 text-muted-foreground">
            Price is an input, not a quoted cloud rate. Nothing here is
            calibrated to a specific provider’s SKU.
          </p>
        </div>

        <div className="grid gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
              Current configuration
            </p>
            {current ? (
              <dl className="mt-4 grid gap-3 text-sm">
                <Row k="Utilization ρ" v={current.rho.toFixed(3)} />
                <Row k="Mean response" v={formatMs(current.meanResponse)} />
                <Row k="p99 (M/M/c response distribution)" v={formatMs(current.p99)} />
                <Row
                  k="Cost / 1M in-threshold successes"
                  v={formatMoney(current.unitCost)}
                />
                <Row k="Monthly compute" v={formatMoney(current.monthly)} />
                <Row
                  k="Meets p99 SLI threshold"
                  v={current.p99 * 1000 <= slo ? "yes" : "no"}
                />
              </dl>
            ) : (
              <p className="mt-4 text-sm text-destructive">
                No steady state: at {serviceMs} ms service time, {servers}{" "}
                servers cannot serve {rps} RPS as fast as it arrives, so
                backlog grows for as long as the rate persists. Percentiles are
                undefined here rather than infinite — a finite burst still
                drains once demand falls. What happens instead is decided by
                queue limits, deadlines, timeouts, and shedding.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
              Cheapest sizing meeting the SLI threshold
            </p>
            {cheapestCompliant ? (
              <>
                <p className="mt-3 text-sm text-muted-foreground">
                  {cheapestCompliant.servers} servers holds the modeled p99 at{" "}
                  {formatMs(cheapestCompliant.p99)} for{" "}
                  {formatMoney(cheapestCompliant.unitCost)} per million
                  requests (ρ = {cheapestCompliant.rho.toFixed(2)}).
                </p>
                {current && current.servers > cheapestCompliant.servers ? (
                  <p className="mt-3 text-sm">
                    Overprovisioned by {current.servers - cheapestCompliant.servers}{" "}
                    servers against this p99 threshold —{" "}
                    {formatMoney(current.monthly - cheapestCompliant.monthly)} per
                    month. That is not automatically waste: it is the premium
                    you are paying for demand error, autoscaling lag, and
                    failure headroom. Decide it on purpose.
                  </p>
                ) : null}
                {current && current.servers < cheapestCompliant.servers ? (
                  <p className="mt-3 text-sm text-destructive">
                    Current sizing is cheaper per hour and misses the p99
                    threshold. That
                    is not a saving; it is a latency regression with a discount.
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-3 text-sm text-destructive">
                No sizing up to {MAX_SERVERS} servers meets a {slo} ms p99 at
                this service time. The fix is service time or work per request,
                not the bill.
              </p>
            )}
          </div>
        </div>
      </div>

      <figure>
        <figcaption className="mb-3 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
          Efficiency frontier · cost per million requests vs modeled p99
        </figcaption>
        {chart ? (
          <svg
            viewBox={`0 0 ${chart.w} ${chart.h}`}
            className="w-full rounded-xl border border-border bg-card"
            role="img"
            aria-label="Cost per million requests versus modeled p99 latency"
          >
            {chart.sloY > chart.pad * 0.4 && chart.sloY < chart.h - chart.pad ? (
              <>
                <line
                  x1={chart.pad}
                  x2={chart.w - chart.pad * 0.5}
                  y1={chart.sloY}
                  y2={chart.sloY}
                  className="stroke-destructive/70"
                  strokeDasharray="4 4"
                />
                <text
                  x={chart.w - chart.pad * 0.5}
                  y={chart.sloY - 6}
                  textAnchor="end"
                  className="fill-destructive text-[10px]"
                >
                  p99 threshold {slo} ms
                </text>
              </>
            ) : null}
            <path
              d={chart.points
                .map(
                  (p, i) =>
                    `${i === 0 ? "M" : "L"} ${chart.sx(p.unitCost)} ${chart.sy(
                      p.p99 * 1000,
                    )}`,
                )
                .join(" ")}
              fill="none"
              className="stroke-primary"
              strokeWidth="1.75"
            />
            {chart.points.map((p) => (
              <circle
                key={p.servers}
                cx={chart.sx(p.unitCost)}
                cy={chart.sy(p.p99 * 1000)}
                r={p.servers === servers ? 5 : 2}
                className={
                  p.servers === servers
                    ? "fill-primary"
                    : "fill-muted-foreground/50"
                }
              />
            ))}
            <text
              x={chart.pad}
              y={chart.h - 12}
              className="fill-muted-foreground text-[10px]"
            >
              cheaper per request →
            </text>
            <text x={10} y={20} className="fill-muted-foreground text-[10px]">
              p99 ms
            </text>
          </svg>
        ) : (
          <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
            No stable configuration to plot at this demand and service time.
          </p>
        )}
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The frontier bends. Removing servers is nearly free in latency terms
          until ρ approaches 1, and then a small saving buys a very large tail.
          Right-sizing on mean CPU walks straight down this curve into the
          knee, which is why “we cut 30% of the fleet and nothing happened”
          holds until the first traffic spike, cache flush, or slow dependency.
        </p>
      </figure>
      {sweep.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] tracking-widest text-primary uppercase">
            Frontier table
          </p>
          <table className="mt-4 w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">
              Modeled p99, utilization, and unit cost for each stable server count
            </caption>
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-mono text-xs">
                  Servers
                </th>
                <th scope="col" className="py-2 pr-3 font-mono text-xs">
                  ρ
                </th>
                <th scope="col" className="py-2 pr-3 font-mono text-xs">
                  p99
                </th>
                <th scope="col" className="py-2 font-mono text-xs">
                  Cost / 1M
                </th>
              </tr>
            </thead>
            <tbody>
              {sweep
                .filter((row) => row.servers % 5 === 0 || row.servers === servers)
                .map((row) => (
                  <tr key={row.servers} className="border-b border-border/60">
                    <th scope="row" className="py-2 pr-3 font-mono">
                      {row.servers}
                    </th>
                    <td className="py-2 pr-3 font-mono">{row.rho.toFixed(2)}</td>
                    <td className="py-2 pr-3 font-mono">{formatMs(row.p99)}</td>
                    <td className="py-2 font-mono">{formatMoney(row.unitCost)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="rounded-xl border border-border bg-muted/30 p-5 text-sm leading-6 text-muted-foreground">
        <p className="font-medium text-foreground">Model assumptions</p>
        <p className="mt-2">
          M/M/c with Poisson arrivals, exponential service, one shared queue,
          one request per server at a time, no retries and no abandonment. The
          p99 figure inverts the closed-form response-time survival function
          P(R &gt; t) for R = W + S. It is a teaching model, not a measured SLO.
          The older wait-percentile-plus-service-percentile shortcut remains in
          code as a heuristic and is not used here.
        </p>
        <p className="mt-2">
          These are steady-state results, so a rate you enter here is treated as
          sustained indefinitely. For a finite burst that is a counterfactual
          bound, not a model of the burst — that needs a transient model or a
          simulation. Utilization is occupancy of the constrained server, which
          is not CPU: an I/O-bound worker can be fully occupied at low CPU.
        </p>
        <p className="mt-2">
          Real systems add correlated arrivals, heavy-tailed service times, and
          retry amplification, which is feedback rather than an independent
          input. Each of those moves the knee left. Use this to bound a
          decision, then validate with an arrival-rate load test.
        </p>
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
