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
  Component: ComponentType;
};

export const labs: Lab[] = [
  {
    slug: "efficiency-frontier",
    title: "Cost / Latency Efficiency Frontier",
    description:
      "Price the tradeoff: cost per million requests against modeled p99 for every fleet size, with the knee where right-sizing stops being free.",
    stage: "Capacity Modeling",
    Component: EfficiencyFrontier,
  },
  {
    slug: "capacity-calculator",
    title: "Capacity Calculator",
    description:
      "Bound in-flight work and instance count from RPS, mean service time, and a utilization target. Open-model approximation of Little’s Law.",
    stage: "Capacity Modeling",
    Component: CapacityCalculator,
  },
  {
    slug: "latency-percentile-explorer",
    title: "Latency Percentile Explorer",
    description:
      "Mixture distributions and a coordinated-omission toggle. Watch the mean stay polite while p99 moves.",
    stage: "Measurement",
    Component: LatencyPercentileExplorer,
  },
  {
    slug: "littles-law",
    title: "Little’s Law Simulator",
    description:
      "L = λW as an interactive conservation law. Average in-flight work from arrival rate and residence time.",
    stage: "Capacity Modeling",
    Component: LittlesLawSimulator,
  },
];

export function getLab(slug: string) {
  return labs.find((lab) => lab.slug === slug);
}
