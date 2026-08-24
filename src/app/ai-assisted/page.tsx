import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI-Assisted Performance & Reliability Engineering",
  description:
    "Flagship topic area: agents for telemetry, bottleneck investigation, tracing, hallucination safeguards, and human-in-the-loop reliability decisions.",
};

const themes = [
  "AI agents for telemetry analysis",
  "Automated bottleneck investigation",
  "Anomaly-to-root-cause workflows that require evidence",
  "LLMs plus distributed tracing",
  "Context engineering for operational telemetry",
  "Multi-agent performance analysis with a reviewer role",
  "AI-generated hypotheses vs deterministic validation",
  "Hallucination safeguards",
  "Human-in-the-loop reliability decisions",
  "Autonomous experiment generation with abort conditions",
  "Capacity forecasting as a model, not a prophecy",
  "Performance regression detection from histograms, not vibes",
];

export default function AiAssistedPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <p className="font-mono text-xs tracking-widest text-primary uppercase">
        Flagship topic
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        AI-Assisted Performance & Reliability Engineering
      </h1>
      <p className="mt-6 leading-7 text-muted-foreground">
        Classical performance work — workload models, queues, traces, capacity
        — is the substrate. Models sit on top as research and drafting
        assistants. They do not get to invent SLOs, production numbers, or
        rollbacks.
      </p>
      <ul className="mt-8 list-disc space-y-2 pl-5 text-muted-foreground">
        {themes.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
