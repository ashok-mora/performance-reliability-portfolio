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

  // Stable production domain of the Vercel project, available at build time.
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;

  // Per-deployment URL: correct for previews, changes every deploy.
  const deployment = process.env.VERCEL_URL;
  if (deployment) return `https://${deployment}`;

  return "http://127.0.0.1:43217";
}

export const site = {
  name: "Ashok Mora",
  title: "Performance & Reliability Engineering",
  tagline:
    "Distributed Systems • Observability • Cloud • AI-assisted Engineering",
  description:
    "Technical writing, case studies, and interactive tools for designing, measuring, scaling, and improving complex distributed systems.",
  url: resolveSiteUrl(),
  email: "mora.ashokpratap@gmail.com",
  github: undefined as string | undefined,
  location: "Available for speaking, collaboration, and technical writing",
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/expertise", label: "Expertise" },
  { href: "/case-studies", label: "Case Studies" },
  { href: "/articles", label: "Articles" },
  { href: "/labs", label: "Labs" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const pelStages = [
  {
    id: "demand",
    name: "Demand",
    summary: "What traffic, batch, and event patterns the system must absorb.",
  },
  {
    id: "workload-modeling",
    name: "Workload Modeling",
    summary: "Arrival processes, think times, mix, data cardinality, and seasonality.",
  },
  {
    id: "measurement",
    name: "Measurement",
    summary: "Percentiles, histograms, traces, and instrumentation that can actually answer questions.",
  },
  {
    id: "bottleneck-analysis",
    name: "Bottleneck Analysis",
    summary: "Find the constraining resource, not the loudest metric.",
  },
  {
    id: "capacity-modeling",
    name: "Capacity Modeling",
    summary: "Queueing, Little’s Law, headroom, and failure envelopes.",
  },
  {
    id: "optimization",
    name: "Optimization",
    summary: "Change the bottleneck, then re-measure. Do not tune folklore.",
  },
  {
    id: "reliability-validation",
    name: "Reliability Validation",
    summary: "Load, chaos, and failure injection against explicit SLOs.",
  },
  {
    id: "production-feedback",
    name: "Production Feedback",
    summary: "Close the loop: correlate lab models with live telemetry.",
  },
] as const;
