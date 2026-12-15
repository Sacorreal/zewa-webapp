import type {
  AgentRunStatus,
  FineModifier,
  LabeledSource,
  MeasureExecution,
  MonetaryStep,
  VerifiedCitation,
} from "@/domains/fine-schedules/types/fine-schedule.types";

/** Clasificación del hecho PSC (espejo de las vistas de zewa-api, `fine-assessment.views.ts`). */

export type ClassificationOutcome = "CLASSIFIED" | "INCONCLUSIVE";

export interface CountedPrecedent {
  processId: string;
  code: string;
  occurredOn: string;
}

export interface FineBreakdown {
  occurrence: number;
  precedents: CountedPrecedent[];
  step: MonetaryStep;
  monthlyFee: number;
  /** SMMLV del año de la imposición, si la regla lo usa. */
  minimumWage?: { year: number; amount: number } | null;
  stepAmount: number;
  modifiers: Omit<FineModifier, "citations">[];
  modifiersPercent: number;
  appliedCap: "REGULATION" | "LEGAL_PER_FINE" | "LEGAL_SUCCESSIVE" | null;
  amount: number;
  equivalence: string;
  basis: string;
}

/** Resultado determinista de una conducta (sin LLM). */
export type FineCalculation =
  | { kind: "ASSESSED"; breakdown: FineBreakdown }
  | {
      kind: "NON_PECUNIARY";
      measure: { description: string; execution: MeasureExecution };
      occurrence: number;
      precedents: CountedPrecedent[];
      basis: string;
    }
  | { kind: "BLOCKED"; missing: string[] };

export interface ConciliationDecision {
  required: boolean;
  reason: string;
  citations: VerifiedCitation[];
}

export interface ConductEvaluation {
  calculation: FineCalculation;
  conciliation: ConciliationDecision;
}

export interface FineSuggestion extends ConductEvaluation {
  kind: "PROPOSED" | "ALTERNATIVE";
  conductKey: string;
  conductName: string;
  modifierKeys: string[];
}

export interface ClassificationResult {
  outcome: ClassificationOutcome;
  conductKey: string | null;
  explanation: string;
  modifiers: { key: string; evidenceLabels: string[]; explanation: string }[];
  alternatives: { conductKey: string; difference: string }[];
  citations: VerifiedCitation[];
  issues: { kind: string; description: string }[];
  adjustments: string[];
  suggestions: FineSuggestion[];
}

export interface FineClassification {
  id: string;
  status: AgentRunStatus;
  scheduleId: string;
  failureReason: string | null;
  requestedAt: string;
  completedAt: string | null;
  sources: LabeledSource[];
  result: ClassificationResult | null;
}

export interface ClassificationConduct extends ConductEvaluation {
  key: string;
  name: string;
  description: string | null;
  citations: VerifiedCitation[];
  modifiers: FineModifier[];
}

/** `GET fine-classification/options`: catálogo con el que el Consejo confirma (CA-24). */
export interface ClassificationOptions {
  scheduleId: string;
  version: number;
  conducts: ClassificationConduct[];
}

/** Confirmación del Consejo, con la decisión de conciliación. */
export interface ClassificationConfirmation {
  id: string;
  classificationId: string | null;
  scheduleId: string;
  conductKey: string;
  conductName: string;
  modifierKeys: string[];
  modifiers: Omit<FineModifier, "citations">[];
  justification: string | null;
  conciliation: ConciliationDecision | null;
  confirmedByName: string | null;
  confirmedAt: string;
}

export interface ClassificationSelection {
  classificationId: string | null;
  conductKey: string;
  modifierKeys: string[];
}
