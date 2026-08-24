import { CapacityCalculator } from "@/components/labs/capacity-calculator";
import { EfficiencyFrontier } from "@/components/labs/efficiency-frontier";
import { LatencyPercentileExplorer } from "@/components/labs/latency-percentile-explorer";
import { LittlesLawSimulator } from "@/components/labs/littles-law-simulator";
import type { ComponentType } from "react";

export type Lab = {
  slug: string;
  title: string;
  description: string;
  stage: string;
  Component: ComponentType<{ query?: Record<string, string | string[] | undefined> }>;
  sourcePath: string;
  assumptions: string[];
  formulas: string[];
  limitations: string[];
};

export const labs: Lab[] = [
  {
    slug: "efficiency-frontier",
    title: "Cost / Latency Efficiency Frontier",
    description:
      "Price the tradeoff: cost per million in-threshold successes against modeled p99 for every fleet size, with the knee where right-sizing stops being free.",
    stage: "Capacity Modeling",
    Component: EfficiencyFrontier,
    sourcePath: "src/components/labs/efficiency-frontier.tsx",
    assumptions: [
      "M/M/c: Poisson arrivals, exponential service, one shared FIFO queue, homogeneous servers, no retries, no abandonment.",
      "Price per server-hour is an input, not a quoted cloud SKU.",
      "Steady state: the entered rate is treated as sustained indefinitely.",
    ],
    formulas: [
      "p99 inverts the closed-form M/M/c response-time survival P(R > t) for R = W + S.",
      "Cost per million requests = (servers × price per hour / 3600 / λ) × 1e6.",
    ],
    limitations: [
      "Not a measured SLO. Correlated arrivals, heavy tails, and retry feedback move the knee left.",
      "A finite burst needs a transient model; this lab is a sustained-rate bound.",
    ],
  },
  {
    slug: "capacity-calculator",
    title: "Capacity Calculator",
    description:
      "Bound offered concurrency λS against available slots Nk. Service demand excludes queueing; an instance is not one serial server.",
    stage: "Capacity Modeling",
    Component: CapacityCalculator,
    sourcePath: "src/components/labs/capacity-calculator.tsx",
    assumptions: [
      "Open model: arrivals do not wait for a previous completion before being issued.",
      "S is mean service demand (slot occupancy), not measured residence time.",
      "k is effective concurrent slots per instance, not CPU cores by default.",
    ],
    formulas: [
      "offeredConcurrency = λ × S",
      "availableSlots = N × k",
      "utilization = offeredConcurrency / availableSlots",
      "requiredInstances = ceil(offeredConcurrency / (targetUtilization × k))",
    ],
    limitations: [
      "No queueing delay, retries, or failure envelope. Saturation means no stationary spare slots, not infinite latency.",
      "If k is unknown, treat the output as required concurrency, not as a fleet size you can buy.",
    ],
  },
  {
    slug: "latency-percentile-explorer",
    title: "Latency Percentile Explorer",
    description:
      "Closed-loop issue timing omits intended arrivals. Correction is expected-interval inflation, not dropping slow samples.",
    stage: "Measurement",
    Component: LatencyPercentileExplorer,
    sourcePath: "src/components/labs/latency-percentile-explorer.tsx",
    assumptions: [
      "Intended arrivals are constant-rate with interval I.",
      "Closed-loop: the next request starts only after the previous completes.",
      "Correction copies a sample of duration R into about R/I intended slots (Gil Tene expected-interval idea).",
      "Samples are regenerated from a deterministic seed in the browser.",
    ],
    formulas: [
      "intendedArrivals = floor(duration / I)",
      "omitted = max(0, intended − issued)",
      "corrected slots for a sample ≈ max(1, round(R / I))",
    ],
    limitations: [
      "Teaching model. Not a measurement of production and not HDR histogram correction.",
      "Dropping samples above a threshold is not coordinated omission and is not implemented here.",
    ],
  },
  {
    slug: "littles-law",
    title: "Little’s Law Simulator",
    description:
      "L = λW as an interactive conservation law. Average in-flight work from arrival rate and residence time.",
    stage: "Capacity Modeling",
    Component: LittlesLawSimulator,
    sourcePath: "src/components/labs/littles-law-simulator.tsx",
    assumptions: [
      "Conservation over a long interval: arrivals that enter must leave.",
      "W is residence time (queue + service), not service demand alone.",
    ],
    formulas: ["L = λ × W"],
    limitations: [
      "Averages only. Says nothing about p99 or about a finite burst.",
      "Do not invert L = λW with measured latency to size servers; that folds queue time into demand.",
    ],
  },
];

export function getLab(slug: string) {
  return labs.find((lab) => lab.slug === slug);
}
