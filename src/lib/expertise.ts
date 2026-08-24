export type ExpertiseArea = {
  slug: string;
  title: string;
  kicker: string;
  thesis: string;
  questions: string[];
  practices: string[];
};

export const expertiseAreas: ExpertiseArea[] = [
  {
    slug: "performance-engineering",
    title: "Performance Engineering",
    kicker: "Design for load before you generate it",
    thesis:
      "Performance is a design discipline: workload models, measurement strategy, bottleneck identification, and capacity envelopes — not a late-stage test phase.",
    questions: [
      "What arrival process are we actually defending against?",
      "Which percentile, for which operation, under which mix?",
      "Where is the system saturated, and what happens next?",
    ],
    practices: [
      "Workload modeling before scripts",
      "Percentile and histogram-first analysis",
      "Coordinated omission awareness",
      "Little’s Law and utilization as first-class checks",
      "Lab-to-production correlation",
    ],
  },
  {
    slug: "reliability-engineering",
    title: "Reliability Engineering",
    kicker: "Failure is a load pattern",
    thesis:
      "Reliability is performance under degraded conditions. Timeouts, retries, backpressure, and dependency failure must be modeled as workloads, not afterthoughts.",
    questions: [
      "What does the system do when the bottleneck is already saturated?",
      "Which retries amplify demand instead of absorbing it?",
      "How do we validate SLOs without lying with averages?",
    ],
    practices: [
      "Error budgets tied to user-visible latency",
      "Retry and timeout budgets",
      "Bulkheads and load shedding",
      "Failure-mode load tests",
      "Incident prevention via saturation signals",
    ],
  },
  {
    slug: "distributed-systems",
    title: "Distributed Systems",
    kicker: "Latency is a graph, not a number",
    thesis:
      "End-to-end latency is the convolution of many queues. Fan-out, tail amplification, and consistency tradeoffs dominate once a service is no longer a single box.",
    questions: [
      "Which hop owns the p99, and which hop owns the p99 of the p99?",
      "How does fan-out turn a healthy dependency into a user-visible stall?",
      "Where does the system trade consistency for tail latency?",
    ],
    practices: [
      "Critical-path analysis",
      "Hedged and speculative requests with cost accounting",
      "Queueing at every hop",
      "Backpressure across service boundaries",
      "Partial failure as the default case",
    ],
  },
  {
    slug: "observability",
    title: "Observability",
    kicker: "Telemetry that can falsify a hypothesis",
    thesis:
      "Observability is not dashboard density. It is the ability to ask a new question about production without shipping new code — and to distinguish correlation from causation.",
    questions: [
      "Can this trace tell me why this request was slow, not just that it was?",
      "Are histograms high-resolution enough to see the mode I care about?",
      "Which attributes actually slice the tail?",
    ],
    practices: [
      "OpenTelemetry traces, metrics, and logs with shared context",
      "Exemplar-backed histograms",
      "RED and USE as starting questions, not religion",
      "Cardinality control",
      "Hypothesis-driven investigations",
    ],
  },
  {
    slug: "cloud-performance",
    title: "Cloud Performance",
    kicker: "Elasticity is not infinite headroom",
    thesis:
      "Cloud platforms hide hardware, not physics. Noisy neighbors, autoscaling lag, cold starts, and network virtualization are first-class performance variables.",
    questions: [
      "What is the provisioning delay when demand steps?",
      "Which limits are quotas, which are physics, and which are config?",
      "How does multi-AZ change both latency and failure domains?",
    ],
    practices: [
      "Right-sizing from utilization *and* latency",
      "Autoscaling against lagging indicators is a trap",
      "Network and storage as queues",
      "Spot/preemptible as a reliability input",
      "Cost as a constraint in capacity models",
    ],
  },
  {
    slug: "cost-efficiency-engineering",
    title: "Cost & Efficiency Engineering",
    kicker: "Cost is a performance metric with a currency unit",
    thesis:
      "Infrastructure cost optimization is capacity engineering with a price attached. The unit that matters is cost per successful request meeting the SLI threshold — not monthly spend, not average CPU, and not the size of a discount.",
    questions: [
      "What does one successful request cost at the latency target we promise?",
      "Which savings are engineering efficiency, and which are just a commitment discount?",
      "How much of the bill is retries, waste, and idle headroom bought as insurance?",
    ],
    practices: [
      "Unit cost: spend per million in-threshold successful requests",
      "Utilization targets derived from queueing, not from a dashboard vibe",
      "Right-sizing against tail latency, not mean CPU",
      "Headroom priced explicitly as reliability insurance",
      "Pooling effects: fewer, larger pools beat many small ones",
      "Retry storms, cache misses, and egress as cost amplifiers",
    ],
  },
  {
    slug: "ai-for-engineering",
    title: "AI-Assisted Engineering",
    kicker: "Hypotheses are cheap; validation is not",
    thesis:
      "LLMs can accelerate telemetry analysis and experiment design. They cannot replace measurement. Every generated claim needs a deterministic check, a human decision, and an audit trail.",
    questions: [
      "What context does the model actually have about this incident?",
      "Which of these hypotheses is falsifiable with existing traces?",
      "Where would a hallucination change an operational decision?",
    ],
    practices: [
      "Context engineering for operational telemetry",
      "Anomaly → hypothesis → trace evidence → validation",
      "Hallucination safeguards and citation of metrics",
      "Human-in-the-loop reliability decisions",
      "Autonomous experiment generation with stop conditions",
    ],
  },
];

export function getExpertise(slug: string) {
  return expertiseAreas.find((area) => area.slug === slug);
}
