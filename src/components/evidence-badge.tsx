import { Badge } from "@/components/ui/badge";
import {
  defaultEvidenceForKind,
  evidenceHelp,
  evidenceLabels,
  type EvidenceType,
} from "@/lib/evidence";

export function EvidenceBadge({
  kind,
  evidenceType,
  provenance,
}: {
  kind: string;
  evidenceType?: string;
  provenance?: string;
}) {
  const type = (evidenceType as EvidenceType | undefined) ?? defaultEvidenceForKind(kind, provenance);
  return (
    <Badge variant={type === "measured" ? "default" : "outline"} title={evidenceHelp[type]}>
      {evidenceLabels[type]}
    </Badge>
  );
}
