import { memberships, role, roleShort, specialization } from "./positioning.ts";

/**
 * Absolute origin used for canonical URLs, Open Graph tags, JSON-LD,
 * sitemap.xml, robots.txt, and feed.xml.
 *
 * Self-detects on Vercel so a deploy that forgets NEXT_PUBLIC_SITE_URL does not
 * publish localhost URLs in its metadata. Only read from server components —
 * the Vercel variables are not NEXT_PUBLIC_, so they are absent in client
 * bundles.
 */
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;

  const deployment = process.env.VERCEL_URL;
  if (deployment) return `https://${deployment}`;

  return "http://127.0.0.1:43217";
}

const linkedinUrl = "https://www.linkedin.com/in/ashok-mora-601117219";
const githubUrl = "https://github.com/ashok-mora";

export const site = {
  name: "Ashok Mora",
  role,
  roleShort,
  title: specialization,
  tagline:
    "Distributed Systems • SRE & Reliability • Performance Engineering • Observability • Cloud • Agentic AI",
  description:
    "Ashok Mora is a Staff AIOps Engineer specializing in performance engineering, reliability, distributed systems, observability, cloud platforms, and agentic AI-assisted engineering. IEEE Senior Member, technical judge, reviewer, and speaker.",
  memberships,
  footerShort: "Ashok Mora · AIOps • Performance • Reliability",
  url: resolveSiteUrl(),
  email: "mora.ashokpratap@gmail.com",
  linkedin: linkedinUrl,
  github: githubUrl,
  location: "Available for speaking, collaboration, and technical writing",
} as const;

export type ExternalProfile = {
  id: "linkedin" | "code";
  href: string;
  label: string;
  longLabel: string;
};

/**
 * Sibling professional destinations. LinkedIn is listed first. The code
 * profile is labeled "Code" rather than GitHub because the public account is
 * a destination, not a body of work.
 */
export const externalProfiles: ExternalProfile[] = (
  [
    {
      id: "linkedin",
      href: linkedinUrl,
      label: "LinkedIn",
      longLabel: "Connect on LinkedIn",
    },
    {
      id: "code",
      href: githubUrl,
      label: "Code",
      longLabel: "View public code",
    },
  ] satisfies ExternalProfile[]
).filter((profile) => /^https:\/\//.test(profile.href));

export const personSameAs = externalProfiles.map((profile) => profile.href);

export const publicRoutes = [
  "",
  "/about",
  "/work",
  "/walkthroughs",
  "/writing",
  "/labs",
  "/speaking",
  "/media",
  "/contact",
  "/disclosures",
  "/ai-assisted",
  "/recognition",
  "/frameworks",
  "/expertise",
  "/notes",
] as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/frameworks/performance-engineering-lifecycle", label: "Framework" },
  { href: "/ai-assisted", label: "AIOps" },
  { href: "/writing", label: "Articles" },
  { href: "/recognition", label: "Recognition" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact", cta: true },
] as const;

export type PelStage = {
  id: string;
  name: string;
  summary: string;
  purpose: string;
  inputs: string;
  outputs: string;
  questions: string[];
  artifact: string;
  failureMode: string;
  related: { href: string; label: string }[];
};

export const pelVersion = {
  version: "1.1.0",
  updated: "2026-08-24",
  changelog: [
    "Renamed Reliability Validation to Resilience Validation.",
    "Added purpose, inputs, outputs, questions, required artifact, and failure mode per stage.",
    "Documented cross-cutting tracks: SLOs, failure modes, experiment integrity, cost and headroom, security and privacy.",
  ],
};

export const pelTracks = [
  {
    name: "SLOs and acceptance criteria",
    summary:
      "A request-based latency SLI for a user-visible operation, plus the aggregate SLO over a window. Individual requests meet an SLI threshold; they are not independently SLO-compliant.",
  },
  {
    name: "Failure modes",
    summary: "Retries, timeouts, dependency loss, and shedding are workloads, not footnotes.",
  },
  {
    name: "Experiment and data integrity",
    summary:
      "Open vs closed, coordinated omission, warm-up, and what the histogram actually contains.",
  },
  {
    name: "Cost and headroom",
    summary:
      "Cost per successful request meeting the SLI threshold, with headroom priced as insurance.",
  },
  {
    name: "Security and privacy",
    summary: "No customer identifiers, no internal architecture, no unredacted traces.",
  },
] as const;

export const pelStages: PelStage[] = [
  {
    id: "demand",
    name: "Demand",
    summary: "What traffic, batch, and event patterns the system must absorb.",
    purpose: "Name the real sources of work before anyone writes a script.",
    inputs: "Business events, users, batch, partners, retries, internal fan-out, seasonality.",
    outputs: "A demand inventory with arrival processes and failure-coupled demand.",
    questions: [
      "Which arrivals are user-visible, and which are self-inflicted?",
      "What happens to offered load when a dependency slows?",
    ],
    artifact: "Demand inventory with named arrival processes.",
    failureMode: "Treating 'traffic' as a single RPS number.",
    related: [
      { href: "/articles/why-load-testing-fails-before-the-first-request", label: "Load testing fails first" },
      { href: "/notes/open-vs-closed", label: "Open vs closed" },
    ],
  },
  {
    id: "workload-modeling",
    name: "Workload Modeling",
    summary: "Arrival processes, think times, mix, data cardinality, and seasonality.",
    purpose: "Turn demand into an experiment that can be falsified.",
    inputs: "Demand inventory, mix, data shape, think time, open vs closed.",
    outputs: "A workload model with mix, cardinality, and an experiment design.",
    questions: [
      "Is the generator open-loop, closed-loop, or pretending?",
      "Does the data cardinality match production popularity?",
    ],
    artifact: "Workload model and experiment plan.",
    failureMode: "A paragraph of guesses driving every chart downstream.",
    related: [
      { href: "/case-studies/workload-model-lied", label: "The workload model lied" },
      { href: "/labs/latency-percentile-explorer", label: "Percentile explorer" },
    ],
  },
  {
    id: "measurement",
    name: "Measurement",
    summary: "Percentiles, histograms, traces, and instrumentation that can actually answer questions.",
    purpose: "Instrument so a new question can be asked without shipping folklore.",
    inputs: "Operations, trace context, histogram resolution, queue vs service time.",
    outputs: "A measurement plan that can falsify the bottleneck hypothesis.",
    questions: [
      "Which operation, for whom, at which percentile?",
      "Is this queue time or service time?",
    ],
    artifact: "Measurement plan with histograms, traces, and exemplars.",
    failureMode: "Averages as user experience; dashboards that cannot slice the tail.",
    related: [
      { href: "/articles/the-average-is-not-a-slo", label: "The average is not an SLO" },
      { href: "/labs/latency-percentile-explorer", label: "Coordinated omission" },
    ],
  },
  {
    id: "bottleneck-analysis",
    name: "Bottleneck Analysis",
    summary: "Find the constraining resource, not the loudest metric.",
    purpose: "Identify the resource whose improvement would move the percentile that matters.",
    inputs: "Saturation signals, wait vs service, critical path, lock and pool occupancy.",
    outputs: "A named bottleneck with a falsification test.",
    questions: [
      "If this resource got twice as fast, would p99 move?",
      "Is CPU occupancy even the constrained resource?",
    ],
    artifact: "Bottleneck statement with a predicted percentile movement.",
    failureMode: "Tuning the loudest metric.",
    related: [
      { href: "/case-studies/p99-green-users-waiting", label: "Dashboard was green" },
      { href: "/case-studies/cache-miss-capacity", label: "Cache-miss capacity" },
    ],
  },
  {
    id: "capacity-modeling",
    name: "Capacity Modeling",
    summary: "Queueing, Little’s Law, headroom, and failure envelopes.",
    purpose: "Bound offered concurrency and tail latency before buying or cutting capacity.",
    inputs: "Arrival rate, service demand (not residence time), slots, price as an input.",
    outputs: "A capacity envelope and cost per successful request meeting the SLI threshold.",
    questions: [
      "What is offered concurrency λS against available slots Nk?",
      "Where is the knee, and what burst still has to drain?",
    ],
    artifact: "Capacity envelope with utilization, headroom, and unit cost.",
    failureMode: "Treating measured latency as service time; treating an instance as one serial server.",
    related: [
      { href: "/labs/capacity-calculator", label: "Capacity calculator" },
      { href: "/labs/efficiency-frontier", label: "Efficiency frontier" },
      { href: "/labs/littles-law", label: "Little’s Law" },
    ],
  },
  {
    id: "optimization",
    name: "Optimization",
    summary: "Change the bottleneck, then re-measure. Do not tune folklore.",
    purpose: "Remove work per request first, then move the frontier, then negotiate price.",
    inputs: "Named bottleneck, capacity envelope, cost as a constraint.",
    outputs: "A change, a re-measurement, and a new bottleneck or an economic stop.",
    questions: [
      "Did the percentile we named actually move?",
      "Is the next constraint a different resource or a price?",
    ],
    artifact: "Before/after histograms for the same operation and mix.",
    failureMode: "A discount on waste, or a latency regression sold as a saving.",
    related: [
      { href: "/case-studies/rightsizing-that-cost-more", label: "Rightsizing that cost more" },
      { href: "/articles/cost-per-slo-compliant-request", label: "Unit cost" },
    ],
  },
  {
    id: "resilience-validation",
    name: "Resilience Validation",
    summary: "Load, latency, and failure injection against an explicit user-visible SLI.",
    purpose: "Walk the system to the knee and through dependency failure, not just to a passing average.",
    inputs: "SLI, mix, failure modes, retry policy, rollback time.",
    outputs: "Evidence that the objective still holds under the failure envelope.",
    questions: [
      "What does the client see when the bottleneck is already saturated?",
      "How long does rollback take relative to the error budget?",
    ],
    artifact: "Resilience test report for the named operation and failure envelope.",
    failureMode: "An SLO that has never been walked to the knee.",
    related: [
      { href: "/articles/hypotheses-are-cheap-validation-is-not", label: "Validation is not cheap" },
      { href: "/notes/open-vs-closed", label: "Open vs closed" },
    ],
  },
  {
    id: "production-feedback",
    name: "Production Feedback",
    summary: "Close the loop: correlate lab models with live telemetry.",
    purpose: "Repair the model when production disagrees. The loop is the product.",
    inputs: "Lab histograms, production histograms, traces, deploy markers.",
    outputs: "A reconciled model and the next experiment.",
    questions: [
      "Which assumption died in production?",
      "Is this a mix shift, a dependency, or the model?",
    ],
    artifact: "Lab-to-production comparison for the same operation.",
    failureMode: "Declaring the lab correct because the dashboard is green.",
    related: [
      { href: "/ai-assisted", label: "AI-assisted investigation" },
      { href: "/expertise/observability", label: "Observability" },
    ],
  },
];
