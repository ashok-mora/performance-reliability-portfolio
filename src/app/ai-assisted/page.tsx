import type { Metadata } from "next";
import { EvidenceBadge } from "@/components/evidence-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Agentic AIOps for Performance & Reliability Engineering",
  description:
    "AIOps becomes useful when it operates on engineering evidence rather than replacing engineering judgment. Models propose; measurements, traces, and experiments validate.",
};

const lifecycle = [
  "Observe",
  "Correlate",
  "Hypothesize",
  "Plan",
  "Validate",
  "Human Approval",
  "Act",
  "Verify",
] as const;

const lifecycleNotes = [
  "Observability agents collect and correlate evidence.",
  "Performance and reliability agents generate bounded hypotheses.",
  "Context from architecture, telemetry, tests, and operational standards is made available to the workflow.",
  "Deterministic tools validate hypotheses where possible.",
  "Changes, pull requests, deployments, or remediation actions remain human-gated.",
  "Post-change telemetry verifies whether the proposed action actually improved the system.",
] as const;

const groups = [
  {
    status: "In practice",
    evidence: "practitioner-pattern" as const,
    items: [
      "Hypothesis generation from traces, with a human reviewing before any change.",
      "Drafting and diagram assistance that is then checked against models and code.",
      "Deterministic number checks (`npm run check`) as the authority over model agreement.",
    ],
  },
  {
    status: "Prototype",
    evidence: "prototype" as const,
    items: [
      "A telemetry bundle: context builder → hypothesis generator → evidence retrieval → falsification checks → deterministic validator → reviewer → human decision.",
      "The interactive labs on this site, including coordinated-omission correction.",
    ],
  },
  {
    status: "Proposed",
    evidence: "proposed" as const,
    items: [
      "Autonomous experiment generation with abort conditions.",
      "Closed-loop production change from a model output.",
    ],
  },
  {
    status: "Research topic",
    evidence: "research-topic" as const,
    items: [
      "Unsupported quantitative claim rate and false-positive rate for generated hypotheses.",
      "Time to first useful investigation step as an evaluation measure.",
    ],
  },
];

const bundle = [
  "Context builder",
  "Hypothesis generator",
  "Evidence retrieval",
  "Falsification checks",
  "Deterministic validator",
  "Reviewer",
  "Human decision",
];

const demo = {
  telemetry: "Synthetic histogram: gateway mean 42 ms, client-op p99 1.9 s, thread-pool wait climbing.",
  hypotheses: [
    "CPU saturation on the edge",
    "Wrong aggregation hiding queue time",
    "Retry amplification of a slow dependency",
  ],
  required: "Queue time vs service time on the user-visible operation; retry rate vs offered load.",
  supporting: "Thread-pool occupancy and client-side histogram moving together.",
  counter: "Gateway mean remaining flat does not falsify a tail problem.",
  validation: "Split the histogram on wait vs service; disable retries in a lab replay.",
  unsupported: "Any invented production RPS, customer name, or 'we reduced p99 by 40%'.",
  decision: "Human decides whether to change retry policy. The model does not roll back.",
};

export default function AiAssistedPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <p className="font-mono text-xs tracking-widest text-primary uppercase">
        Flagship topic
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        Agentic AIOps for Performance & Reliability Engineering
      </h1>
      <p className="mt-6 leading-7 text-muted-foreground">
        AIOps becomes useful when it operates on engineering evidence rather
        than replacing engineering judgment. The model I use separates
        hypothesis generation from deterministic validation and keeps
        consequential production actions human-governed.
      </p>
      <p className="mt-4 leading-7 text-muted-foreground">
        Thesis: AI proposes; measurements, traces, and experiments validate.
        AI does not invent SLOs, production numbers, or deployment decisions.
        Proposed autonomy is not listed as delivered practice.
      </p>
      <ol
        className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-3"
        aria-label="Agentic AIOps lifecycle"
      >
        {lifecycle.map((step, index) => (
          <li key={step} className="flex items-center gap-2">
            <span className="rounded-md border border-border bg-card px-2.5 py-1.5 font-mono text-xs tracking-tight">
              {step}
            </span>
            {index < lifecycle.length - 1 ? (
              <span aria-hidden="true" className="text-muted-foreground">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <ul className="mt-6 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
        {lifecycleNotes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-10 grid gap-4">
        {groups.map((group) => (
          <Card key={group.status}>
            <CardHeader>
              <EvidenceBadge kind="labs" evidenceType={group.evidence} />
              <CardTitle>{group.status}</CardTitle>
              <CardDescription>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      <h2 className="mt-12 text-xl font-semibold">Telemetry bundle</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground">
        {bundle.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h2 className="mt-12 text-xl font-semibold">Synthetic demonstration</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        Teaching scenario. Not a production incident.
      </p>
      <dl className="mt-4 grid gap-3 text-sm">
        <Demo k="Input telemetry" v={demo.telemetry} />
        <Demo k="Generated hypotheses" v={demo.hypotheses.join("; ")} />
        <Demo k="Required evidence" v={demo.required} />
        <Demo k="Supporting evidence" v={demo.supporting} />
        <Demo k="Counterevidence" v={demo.counter} />
        <Demo k="Validation" v={demo.validation} />
        <Demo k="Unsupported-claim detection" v={demo.unsupported} />
        <Demo k="Reviewer decision" v={demo.decision} />
      </dl>
    </div>
  );
}

function Demo({ k, v }: { k: string; v: string }) {
  return (
    <div className="border-b border-border/70 pb-2">
      <dt className="font-mono text-xs text-muted-foreground">{k}</dt>
      <dd className="mt-1 leading-6">{v}</dd>
    </div>
  );
}
