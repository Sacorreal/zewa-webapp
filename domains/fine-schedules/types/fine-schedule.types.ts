/** Espejo de las vistas de la tabla de tasación de zewa-api (`/tenant/fine-schedules`). */

export type FineProcessType = "IPA" | "PSC";
export type FineSanctionKind = "PECUNIARY" | "NON_PECUNIARY";
export type FineBase = "MONTHLY_FEE" | "FIXED_AMOUNT" | "MINIMUM_WAGE";
export type FineUnit = "INSTALLMENTS" | "PERCENT" | "PESOS" | "MINIMUM_WAGES";
export type MeasureExecution = "WITH_DURATION" | "IMMEDIATE";
export type RecidivismSubject = "UNIT" | "OWNER" | "RESPONDENT";
export type RecidivismScope = "SAME_CONDUCT" | "SAME_PROCESS_TYPE" | "ANY_SANCTION";
export type FineModifierKind = "AGGRAVATING" | "MITIGATING";
export type RoundingMode = "NEAREST" | "UP" | "DOWN";
export type RoundingMultiple = 1 | 100 | 1000;
export type FineRuleOrigin = "AGENT" | "ADMINISTRATOR";
export type ConciliationRequirement = "REQUIRED" | "NOT_REQUIRED";
export type AgentRunStatus = "RUNNING" | "COMPLETED" | "FAILED";
export type SourceRole = "PLATFORM" | "TENANT" | "ASSEMBLY" | "EVIDENCE";
export type DocumentOmission = "UNSUPPORTED_FORMAT" | "OVER_BUDGET" | "UNREADABLE";

/** Cita verificada contra los documentos que recibió el agente. */
export interface VerifiedCitation {
  documentLabel: string;
  documentId: string;
  documentName: string;
  article: string | null;
  numeral: string | null;
  page: string | null;
  excerpt: string;
}

export interface MonetaryStep {
  fromOccurrence: number;
  value: number;
  unit: FineUnit;
}

export interface MeasureStep {
  fromOccurrence: number;
  measure: { description: string; execution: MeasureExecution };
}

export type FineStep = MonetaryStep | MeasureStep;

export interface FineConciliation {
  requirement: ConciliationRequirement;
  conditions: { onlyWithAffectedParty: boolean; upToOccurrence: number | null };
  citations: VerifiedCitation[];
}

export interface FineModifier {
  key: string;
  label: string;
  kind: FineModifierKind;
  percent: number;
  citations: VerifiedCitation[];
}

/** Regla confirmada (también es el cuerpo que recibe la confirmación). */
export interface FineRule {
  key: string;
  processType: FineProcessType;
  conduct: { name: string; description: string } | null;
  sanctionKind: FineSanctionKind;
  base: FineBase | null;
  steps: FineStep[];
  recidivism: { windowMonths: number; subject: RecidivismSubject; scope: RecidivismScope } | null;
  modifiers: FineModifier[];
  cap: { value: number; unit: FineUnit } | null;
  rounding: { mode: RoundingMode; multiple: RoundingMultiple } | null;
  basis: string | null;
  citations: VerifiedCitation[];
  conciliation?: FineConciliation | null;
  origin: FineRuleOrigin;
}

/** Regla tal como la propone el agente: los `null` son vacíos que completa el administrador. */
export interface ProposedFineRule {
  key: string;
  processType: FineProcessType;
  conductName: string | null;
  conductDescription: string | null;
  sanctionKind: FineSanctionKind;
  base: FineBase | null;
  steps: {
    fromOccurrence: number;
    value: number | null;
    unit: FineUnit | null;
    measureDescription: string | null;
    measureExecution: MeasureExecution | null;
  }[];
  recidivism: {
    windowMonths: number | null;
    subject: RecidivismSubject | null;
    scope: RecidivismScope | null;
  };
  modifiers: {
    key: string;
    label: string;
    kind: FineModifierKind;
    percent: number | null;
    citations: VerifiedCitation[];
  }[];
  cap: { value: number | null; unit: FineUnit | null };
  rounding: { mode: RoundingMode | null; multiple: number | null };
  citations: VerifiedCitation[];
  /** Las propuestas anteriores al campo no lo traen. */
  conciliation?: {
    requirement: ConciliationRequirement | null;
    onlyWithAffectedParty: boolean;
    upToOccurrence: number | null;
    citations: VerifiedCitation[];
  };
  /** `false` si ninguna de sus citas resultó válida. */
  verified: boolean;
}

export interface ProposalGap {
  ruleKey: string | null;
  field: string;
  description: string;
}

export interface ProposalFinding {
  ruleKey: string | null;
  description: string;
  citations: VerifiedCitation[];
}

export interface VerifiedScheduleProposal {
  summary: string;
  rules: ProposedFineRule[];
  gaps: ProposalGap[];
  ambiguities: ProposalFinding[];
  conflicts: ProposalFinding[];
  notices: string[];
  adjustments: string[];
}

export interface LabeledSource {
  label: string;
  role: SourceRole;
  documentId: string;
  name: string;
  fileName: string;
  omission: DocumentOmission | null;
}

export interface FineProposalSummary {
  id: string;
  status: AgentRunStatus;
  provider: string | null;
  model: string | null;
  failureReason: string | null;
  requestedAt: string;
  completedAt: string | null;
  assemblyId: string | null;
  requestedById: string;
  requestedByName: string | null;
}

export interface FineProposal extends FineProposalSummary {
  sources: LabeledSource[];
  proposal: VerifiedScheduleProposal | null;
}

export interface FineScheduleVersion {
  id: string;
  assemblyId: string | null;
  version: number;
  rules: FineRule[];
  proposalId: string | null;
  justification: string | null;
  confirmedById: string;
  confirmedByName: string | null;
  confirmedAt: string;
  /** Valores que superan el tope legal: al tasar se limitan. */
  warnings: string[];
}

export interface CurrentFineSchedule extends FineScheduleVersion {
  /** Algún documento normativo cambió desde la confirmación. */
  outdated: boolean;
}

export interface FineScheduleAssemblyScope {
  id: string;
  code: string;
  type: "ORDINARY" | "EXTRAORDINARY";
  heldOn: string;
  status: "DRAFT" | "IN_PROGRESS" | "CLOSED";
  currentVersion: number | null;
}

export interface FineScheduleContext {
  assemblies: FineScheduleAssemblyScope[];
  conciliationStageEnabled: boolean;
}
