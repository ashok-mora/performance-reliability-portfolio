/**
 * Public positioning copy. No employers, quantified production outcomes,
 * membership numbers, or unpublished evidence. Years, memberships, and
 * certifications appear only when the author has approved them.
 * Qualitative impact statements are practice scope, not results.
 */

export const role = "Staff AIOps Engineer, Performance & Reliability";
export const roleShort = "Staff AIOps Engineer";
export const specialization = "Performance & Reliability";
export const memberships = ["IEEE Senior Member"] as const;

export const hero = {
  name: "Ashok Mora",
  heading: role,
  supporting:
    "I design and improve the performance, reliability, and operational intelligence of complex distributed systems. My work spans workload and capacity engineering, SLO-driven reliability, observability, cloud systems, production diagnostics, and human-governed AI-assisted/AIOps engineering.",
  capabilities:
    "Distributed Systems • SRE & Reliability • Performance Engineering • Observability • Cloud • Agentic AI",
};

export const aboutNarrative = [
  "I am a staff-level engineer with 15+ years of experience across performance engineering, reliability engineering, distributed systems, cloud platforms, observability, and production systems. Current work includes AIOps and AI-assisted engineering applied to those same problems.",
  "My work has evolved from performance testing into broader systems engineering: defining workloads and SLOs, identifying architectural bottlenecks, modeling capacity, validating resilience, improving production observability, and designing AI-assisted operational workflows.",
  "I currently work at the intersection of AIOps, performance, and reliability engineering, with a focus on building systems where automation increases engineering leverage without removing evidence, accountability, or human judgment.",
] as const;

export const staffScope =
  "My work is not limited to running load tests. I define the demand model, measurement strategy, bottleneck question, capacity envelope, and the failure conditions under which a latency objective still has to hold. Staff-level here means owning that chain, not collecting tools.";

export const pillars = [
  {
    slug: "performance-engineering",
    title: "Performance and Capacity Engineering",
    summary:
      "Workload models, histograms, queueing, and capacity as a bound — including cost per successful request that meets the SLI threshold.",
    href: "/expertise/performance-engineering",
  },
  {
    slug: "reliability-engineering",
    title: "Reliability and Production Readiness",
    summary:
      "Failure as a load pattern: retries, timeouts, shedding, rollback time, and validation against an explicit user-visible operation.",
    href: "/expertise/reliability-engineering",
  },
  {
    slug: "ai-for-engineering",
    title: "AI-Assisted Engineering with Evidence",
    summary:
      "Models propose hypotheses. Traces, identities, and experiments dispose. Proposed autonomy is labeled proposed.",
    href: "/expertise/ai-for-engineering",
  },
] as const;

export const supportingCapabilities = [
  { href: "/expertise/distributed-systems", title: "Distributed systems" },
  { href: "/expertise/observability", title: "Observability" },
  { href: "/expertise/cloud-performance", title: "AWS / cloud" },
  { href: "/expertise/cost-efficiency-engineering", title: "Cost and efficiency" },
] as const;

export const impactStatements = [
  {
    title: "Multi-region readiness",
    body: "Performance, resilience, traffic-distribution, failover, and rollback validation as one problem, not a DNS cutover.",
  },
  {
    title: "Production observability",
    body: "Service-health and reliability views spanning edge, application, compute, databases, and the queues between them — built to falsify a hypothesis, not to decorate a wall.",
  },
  {
    title: "Capacity and workload strategy",
    body: "Business demand, data scale, request mix, retries, and failure scenarios translated into an experiment and a capacity envelope.",
  },
  {
    title: "Architecture and incident learning",
    body: "Load-test and production evidence used to identify bottlenecks, improve alerts, and change the system — not to produce a slide that says the test passed.",
  },
] as const;

export const aboutBio = {
  short:
    "I am a Staff AIOps Engineer, Performance & Reliability, and an IEEE Senior Member. I work at the point where laboratory results meet production behavior: how demand is named, how it is measured, and how a system fails when the bottleneck is already saturated. I am also developing AI-assisted engineering approaches in which models accelerate investigation while traces and experiments remain the authority.",
  medium:
    "I am a Staff AIOps Engineer, Performance & Reliability, and an IEEE Senior Member. I focus on the point where laboratory results meet production behavior: how demand arrives, how work is measured, which resource is actually the bottleneck, and what happens when retries turn slowness into load. Named frameworks — especially the Performance Engineering Lifecycle — exist so that sequence can be argued with. I am developing AI-assisted engineering approaches in which models propose hypotheses and telemetry disposes them.",
  long:
    "I am a Staff AIOps Engineer, Performance & Reliability, and an IEEE Senior Member. I focus on the point where laboratory results meet production behavior: how demand is named, how a workload model is turned into an experiment, how histograms and traces answer a specific question, and how capacity and failure envelopes are bounded before anyone tunes a dashboard. Cost is treated as a constraint inside that work — cost per successful request meeting the SLI threshold — not as a separate monthly-spend story. I am also developing AI-assisted engineering approaches in which models accelerate research, drafting, and investigation while measurements, traces, and experiments remain the authority. Proposed autonomy is labeled proposed. This site is a technical publication and a speaking destination, not a résumé. Employer architecture, customers, and confidential telemetry are not published.",
};

export const operatingModel = [
  "Demand and workload models before scripts.",
  "A request-based latency SLI/SLO for the user-visible operation, such as 99% of eligible requests under a stated threshold — not a dashboard average.",
  "Bottleneck analysis as the resource whose improvement would move that percentile.",
  "Capacity as offered concurrency against service slots, then queueing for the tail.",
  "Resilience validation: load, latency, and failure together.",
  "AI as a hypothesis generator with a deterministic reviewer, never as a source of production numbers.",
] as const;
