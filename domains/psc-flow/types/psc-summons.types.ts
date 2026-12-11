import type { SanctionProcessStatus } from "@/domains/sanction-processes/types/sanction-process.types";
import type { RespondentCapacity } from "./psc-case.types";
import type { FineCalculation } from "./psc-classification.types";

/** Variables de la citación mostradas en la vista previa (espejo de `SUMMONS_PREVIEW_VARIABLES` de zewa-api). */
export type SummonsPreviewVariable =
  | "occurredOn"
  | "occurredTime"
  | "occurredPlace"
  | "reportSource"
  | "offenderCapacity"
  | "reason"
  | "evidenceList"
  | "conduct"
  | "infringedRule"
  | "appliedModifiers"
  | "precedentsSummary"
  | "sanctionDescription"
  | "sanctionBasis";

/** `GET /tenant/psc-cases/:processId/summons/preview` (paso 5.4): nada queda fijado hasta confirmar. */
export interface PscSummonsPreview {
  processId: string;
  status: SanctionProcessStatus;
  ready: boolean;
  blockers: string[];
  conciliationRequired: boolean;
  respondents: {
    capacity: RespondentCapacity;
    warning: "LEASED_WITHOUT_LESSEES" | null;
    people: { name: string; hasEmail: boolean }[];
  };
  informed: { name: string }[];
  calculation: FineCalculation;
  defenseTermDays: number;
  expectedDefenseDeadline: string;
  summons: Record<SummonsPreviewVariable, string | null>;
}
