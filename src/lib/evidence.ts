/**
 * Display taxonomy for every technical page. Provenance (firsthand /
 * reconstructed / research) remains the checkable claim about the author's
 * experience. Evidence type is what the reader is looking at.
 */

export const evidenceTypes = [
  "measured",
  "approved-anonymized",
  "practitioner-pattern",
  "modeled",
  "synthetic-walkthrough",
  "interactive-model",
  "technical-essay",
  "working-note",
  "framework",
  "prototype",
  "proposed",
  "research-topic",
] as const;

export type EvidenceType = (typeof evidenceTypes)[number];

export const evidenceLabels: Record<EvidenceType, string> = {
  measured: "Measured",
  "approved-anonymized": "Approved anonymized",
  "practitioner-pattern": "Practitioner pattern",
  modeled: "Modeled",
  "synthetic-walkthrough": "Synthetic walkthrough",
  "interactive-model": "Interactive model",
  "technical-essay": "Technical essay",
  "working-note": "Working note",
  framework: "Framework",
  prototype: "Prototype",
  proposed: "Proposed",
  "research-topic": "Research topic",
};

export const evidenceHelp: Record<EvidenceType, string> = {
  measured: "Figures come from instrumentation of a real system the author operated.",
  "approved-anonymized": "Firsthand work, redacted and approved for publication.",
  "practitioner-pattern": "A transferable mechanism, not a claim about one estate.",
  modeled: "Closed-form or simulated output. Not a production measurement.",
  "synthetic-walkthrough":
    "A reconstructed problem class with synthetic telemetry. Not a client report.",
  "interactive-model": "Browser calculation with stated assumptions. Teaching model.",
  "technical-essay": "Argument from public material, models, and engineering reasoning.",
  "working-note": "A short observation, not a finished article.",
  framework: "A named working model, not an industry standard.",
  prototype: "Built enough to inspect. Not a production capability.",
  proposed: "A design. Not deployed practice.",
  "research-topic": "An open question. Not a delivered result.",
};

export function defaultEvidenceForKind(
  kind: string,
  provenance?: string,
): EvidenceType {
  if (kind === "case-studies") return "synthetic-walkthrough";
  if (kind === "notes") return "working-note";
  if (kind === "frameworks") return "framework";
  if (kind === "labs") return "interactive-model";
  if (kind === "talks") return "proposed";
  if (provenance === "firsthand") return "measured";
  if (provenance === "reconstructed") return "synthetic-walkthrough";
  return "technical-essay";
}
