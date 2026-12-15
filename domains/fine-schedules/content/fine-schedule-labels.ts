import type { Labeled } from "@/components/shared/status-pill";
import type {
  AgentRunStatus,
  ConciliationRequirement,
  DocumentOmission,
  FineBase,
  FineModifierKind,
  FineProcessType,
  FineSanctionKind,
  FineScheduleAssemblyScope,
  FineUnit,
  MeasureExecution,
  RecidivismScope,
  RecidivismSubject,
  RoundingMode,
  SourceRole,
  VerifiedCitation,
} from "../types/fine-schedule.types";
import type { FineRuleDraft, FineStepDraft } from "../validations/fine-schedule.schema";

export const PROCESS_TYPE_LABELS: Record<FineProcessType, string> = {
  IPA: "Participación en la asamblea (IPA)",
  PSC: "Convivencia (PSC)",
};

export const SANCTION_KIND_LABELS: Record<FineSanctionKind, string> = {
  PECUNIARY: "Pecuniaria (multa en dinero)",
  NON_PECUNIARY: "No pecuniaria (solo medidas)",
};

export const BASE_LABELS: Record<FineBase, string> = {
  MONTHLY_FEE: "Cuota de expensa común de la unidad",
  FIXED_AMOUNT: "Valor fijo en pesos",
  MINIMUM_WAGE: "Salario mínimo (SMMLV) del año de la imposición",
};

export const UNIT_LABELS: Record<FineUnit, string> = {
  INSTALLMENTS: "Cuotas",
  PERCENT: "% de la cuota",
  PESOS: "Pesos",
  MINIMUM_WAGES: "Salarios mínimos (SMMLV)",
};

export const MEASURE_EXECUTION_LABELS: Record<MeasureExecution, string> = {
  IMMEDIATE: "Ejecución inmediata",
  WITH_DURATION: "Con duración (fecha de inicio y fin)",
};

export const RECIDIVISM_SUBJECT_LABELS: Record<RecidivismSubject, string> = {
  UNIT: "La unidad",
  OWNER: "El propietario",
  RESPONDENT: "El responsable (solo convivencia)",
};

export const RECIDIVISM_SCOPE_LABELS: Record<RecidivismScope, string> = {
  SAME_CONDUCT: "Misma conducta",
  SAME_PROCESS_TYPE: "Mismo tipo de proceso",
  ANY_SANCTION: "Cualquier sanción en firme",
};

export const MODIFIER_KIND_LABELS: Record<FineModifierKind, string> = {
  AGGRAVATING: "Agravante",
  MITIGATING: "Atenuante",
};

export const ROUNDING_MODE_LABELS: Record<RoundingMode, string> = {
  NEAREST: "Al más cercano",
  UP: "Hacia arriba",
  DOWN: "Hacia abajo",
};

export const ROUNDING_MULTIPLE_LABELS: Record<FineRuleDraft["roundingMultiple"], string> = {
  "1": "peso",
  "100": "centena",
  "1000": "millar",
};

export const CONCILIATION_LABELS: Record<ConciliationRequirement, string> = {
  REQUIRED: "Exige conciliación previa",
  NOT_REQUIRED: "No exige conciliación previa",
};

export const RUN_STATUS: Record<AgentRunStatus, Labeled> = {
  RUNNING: { label: "En curso", tone: "warning" },
  COMPLETED: { label: "Terminada", tone: "success" },
  FAILED: { label: "Falló", tone: "danger" },
};

export const SOURCE_ROLE_LABELS: Record<SourceRole, string> = {
  PLATFORM: "ZEWA",
  TENANT: "Conjunto",
  ASSEMBLY: "Asamblea",
  EVIDENCE: "Prueba",
};

export const OMISSION_LABELS: Record<DocumentOmission, string> = {
  UNSUPPORTED_FORMAT: "Formato no legible por el agente",
  OVER_BUDGET: "No cupo en la consulta",
  UNREADABLE: "Archivo dañado o vacío",
};

const ASSEMBLY_TYPE_LABELS: Record<FineScheduleAssemblyScope["type"], string> = {
  ORDINARY: "ordinaria",
  EXTRAORDINARY: "extraordinaria",
};

export const assemblyScopeLabel = ({ code, type }: FineScheduleAssemblyScope) =>
  `${code} · asamblea ${ASSEMBLY_TYPE_LABELS[type]}`;

/** «1.ª», «2.ª»… */
export const ordinal = (occurrence: number | string) => `${occurrence}.ª`;

const PENDING = "por definir";

/** Valor de un escalón en texto: «100 % de la cuota», «amonestación escrita (ejecución inmediata)». */
export function stepWording(step: FineStepDraft): string {
  if (step.kind === "MEASURE") {
    const execution = step.measureExecution ? MEASURE_EXECUTION_LABELS[step.measureExecution].toLowerCase() : PENDING;
    return `${step.measureDescription.trim() || "Medida " + PENDING} (${execution})`;
  }
  if (!step.value.trim() || !step.unit) return `Valor ${PENDING}`;
  const value = step.value.trim();
  switch (step.unit) {
    case "INSTALLMENTS":
      return `${value} ${value === "1" ? "cuota" : "cuotas"} de expensa común`;
    case "PERCENT":
      return `${value} % de la cuota de expensa común`;
    case "PESOS":
      return `$ ${Number(value).toLocaleString("es-CO")}`;
    case "MINIMUM_WAGES":
      return `${value} ${value === "1" ? "salario mínimo" : "salarios mínimos"} (SMMLV)`;
  }
}

/** Escalones en orden de ocurrencia, con el último como «o más». */
export function scaleWording(steps: readonly FineStepDraft[]): { occurrence: string; value: string; measure: boolean }[] {
  const sorted = [...steps].sort((a, b) => Number(a.fromOccurrence) - Number(b.fromOccurrence));
  return sorted.map((step, index) => ({
    occurrence:
      index === sorted.length - 1 && sorted.length > 1
        ? `${ordinal(step.fromOccurrence)} o más`
        : ordinal(step.fromOccurrence || "?"),
    value: stepWording(step),
    measure: step.kind === "MEASURE",
  }));
}

export function recidivismWording(draft: FineRuleDraft): string | null {
  if (!draft.hasRecidivism) return null;
  const window = draft.windowMonths.trim() ? `${draft.windowMonths.trim()} meses` : `ventana ${PENDING}`;
  const subject = draft.recidivismSubject ? RECIDIVISM_SUBJECT_LABELS[draft.recidivismSubject] : `sujeto ${PENDING}`;
  const scope = draft.recidivismScope ? RECIDIVISM_SCOPE_LABELS[draft.recidivismScope] : `alcance ${PENDING}`;
  return `${window} antes del hecho · ${subject} · ${scope}`;
}

const draftStepShape: FineStepDraft = {
  fromOccurrence: "1",
  kind: "MONEY",
  value: "",
  unit: "",
  measureDescription: "",
  measureExecution: "",
};

export function capWording(draft: FineRuleDraft): string | null {
  if (!draft.hasCap) return null;
  if (!draft.capValue.trim() || !draft.capUnit) return `Tope ${PENDING}`;
  return stepWording({ ...draftStepShape, value: draft.capValue, unit: draft.capUnit });
}

export function roundingWording(draft: FineRuleDraft): string {
  if (!draft.roundingMode) return "Al peso más cercano (sin decimales)";
  return `${ROUNDING_MODE_LABELS[draft.roundingMode]}, a la ${ROUNDING_MULTIPLE_LABELS[draft.roundingMultiple]}`;
}

export function conciliationWording(draft: FineRuleDraft): string | null {
  if (draft.processType !== "PSC") return null;
  if (!draft.conciliationRequirement) return `Conciliación previa ${PENDING}`;
  if (draft.conciliationRequirement === "NOT_REQUIRED") return CONCILIATION_LABELS.NOT_REQUIRED;
  const conditions = [
    draft.onlyWithAffectedParty ? "solo con parte afectada" : null,
    draft.upToOccurrence.trim() ? `solo hasta la ${ordinal(draft.upToOccurrence.trim())} ocurrencia` : null,
  ].filter(Boolean);
  return conditions.length
    ? `${CONCILIATION_LABELS.REQUIRED}: ${conditions.join(", ")}`
    : `${CONCILIATION_LABELS.REQUIRED} en todos los casos`;
}

/** «Reglamento de PH, art. 12, num. 3, p. 8». */
export function citationReference({ documentName, article, numeral, page }: VerifiedCitation): string {
  return [
    documentName,
    article ? `art. ${article}` : null,
    numeral ? `num. ${numeral}` : null,
    page ? `p. ${page}` : null,
  ]
    .filter(Boolean)
    .join(", ");
}

/** Nombre visible de una regla. */
export const ruleTitle = (draft: FineRuleDraft) =>
  draft.processType === "IPA"
    ? "Inasistencia o falta de participación en la asamblea (IPA)"
    : draft.conductName || "Conducta sin nombre";
