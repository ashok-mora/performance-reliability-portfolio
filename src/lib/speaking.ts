export type TalkStatus = "available" | "in-development" | "previously-delivered";

export type Talk = {
  slug: string;
  title: string;
  abstract: string;
  audience: string;
  durations: string[];
  takeaways: string[];
  status: TalkStatus;
  event?: string;
  when?: string;
};

export const talks: Talk[] = [
  {
    slug: "failure-is-a-load-pattern",
    title: "Failure Is a Load Pattern",
    abstract:
      "Retries, timeouts, and failover are arrival processes. Treating them as afterthoughts is how a slow dependency becomes a self-DDoS.",
    audience: "SRE, performance, and platform engineers",
    durations: ["30 min", "45 min"],
    takeaways: [
      "Model retries as demand, not as recovery.",
      "Walk an SLI to saturation and through dependency loss.",
    ],
    status: "available",
  },
  {
    slug: "multi-region-is-not-request-lb",
    title: "When Multi-Region Is Not Request-Level Load Balancing",
    abstract:
      "DNS, anycast, and session affinity are not a global FIFO. Latency, consistency, and rollback change when the unit of failover is not a request.",
    audience: "Architects and reliability leads",
    durations: ["45 min"],
    takeaways: [
      "Name the failover unit: request, session, or region.",
      "Rollback time is part of the reliability budget.",
    ],
    status: "available",
  },
  {
    slug: "dashboard-was-green",
    title: "The Dashboard Was Green and Users Were Still Waiting",
    abstract:
      "A request-based latency SLI on the user-visible operation, versus a mean on a gateway. Why the chart you trust can stay polite while clients stall.",
    audience: "Anyone who has ever said p99 looks fine",
    durations: ["30 min", "45 min"],
    takeaways: [
      "Pick the operation the user waits on.",
      "Queue time vs service time before CPU folklore.",
    ],
    status: "available",
  },
  {
    slug: "performance-testing-is-an-experiment",
    title: "Performance Testing Is an Experiment, Not a Script",
    abstract:
      "Workload models, open vs closed, coordinated omission, and what the histogram actually contains. A tool cannot save an unstated experiment.",
    audience: "Performance engineers and test leads",
    durations: ["45 min", "60 min"],
    takeaways: [
      "Write the hypothesis before the script.",
      "Do not model omission by dropping slow samples.",
    ],
    status: "available",
  },
  {
    slug: "error-budget-warning",
    title: "Error-Budget Warning Before the SLO Is Breached",
    abstract:
      "Saturation and tail movement as leading indicators. Waiting for the SLO window to fail is waiting for users to already have paid.",
    audience: "SRE and product engineering",
    durations: ["30 min"],
    takeaways: [
      "Budget burn from the tail, not only from errors.",
      "Alert on the mechanism, not only the objective.",
    ],
    status: "available",
  },
  {
    slug: "ai-proposes-traces-dispose",
    title: "AI Proposes; Traces and Experiments Dispose",
    abstract:
      "A telemetry bundle: context, hypotheses, evidence, falsification, deterministic checks, and a human decision. Fluency is not authority.",
    audience: "Engineering leaders and staff+ ICs",
    durations: ["45 min"],
    takeaways: [
      "Separate proposed, prototype, and in-practice AI work.",
      "Never let a model invent a production number.",
    ],
    status: "previously-delivered",
    event: "IEEE Charlotte Section Queen City Lightning Talks",
    when: "2026",
  },
  {
    slug: "rollback-time",
    title: "Why Rollback Time Is a Reliability Requirement",
    abstract:
      "MTTR is not a dashboard decoration. If rollback is slower than the error budget, the SLO is a wish.",
    audience: "Platform, SRE, and release engineering",
    durations: ["30 min"],
    takeaways: [
      "Measure rollback as a user-visible interval.",
      "Treat deploy failure as a load and a latency event.",
    ],
    status: "available",
  },
  {
    slug: "cost-per-sli",
    title: "Cost per Request Meeting the SLI Threshold",
    abstract:
      "Monthly spend, cost per request, and cost per in-threshold successful request are different metrics. Only the last one has a promise in the denominator.",
    audience: "Staff engineers and engineering managers",
    durations: ["30 min", "45 min"],
    takeaways: [
      "Separate rate effects from efficiency effects.",
      "Headroom is insurance with a price, not waste by default.",
    ],
    status: "available",
  },
];

export const talkStatusLabel: Record<TalkStatus, string> = {
  available: "Available",
  "in-development": "In development",
  "previously-delivered": "Previously delivered",
};
