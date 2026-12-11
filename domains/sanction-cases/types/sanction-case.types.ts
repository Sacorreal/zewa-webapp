import type { MeasureExecution } from "@/domains/fine-schedules/types/fine-schedule.types";
import type { SanctionProcessStatus, SanctionProcessType } from "@/domains/sanction-processes/types/sanction-process.types";

/** Medida no pecuniaria fijada (p. ej. amonestación escrita), solo en convivencia. */
export interface NonPecuniaryMeasure {
  description: string;
  execution: MeasureExecution;
}

/** Sanción fijada: multa en pesos o medida no pecuniaria. */
export type SanctionOutcome =
  | { kind: "PECUNIARY"; amount: number; equivalence: string }
  | { kind: "NON_PECUNIARY"; measure: NonPecuniaryMeasure };

export type SanctionDocumentKind =
  | "SUMMONS"
  | "SANCTION_RESOLUTION_WITH_DEFENSE"
  | "SANCTION_RESOLUTION_WITHOUT_DEFENSE"
  | "NO_SANCTION_RESOLUTION"
  | "APPEAL_DISMISSED"
  | "APPEAL_GRANTED"
  | "CLOSURE_EXPIRED_TERMS"
  | "CLOSURE_REVOKED"
  | "CLOSURE_PAID"
  | "ACCOUNTING_ORDER";

export type AttachmentOrigin =
  | "ADMIN_EVIDENCE"
  | "DEFENSE"
  | "APPEAL"
  | "COUNCIL_SUPPORT"
  | "JUDICIAL"
  | "PHYSICAL_NOTICE";

/** Orígenes que se suben desde la zona del conjunto (segmento de la ruta del API). */
export const TENANT_ATTACHMENT_ROUTES = {
  DEFENSE: "defense",
  APPEAL: "appeal",
  COUNCIL_SUPPORT: "council-support",
  JUDICIAL: "judicial",
  PHYSICAL_NOTICE: "physical-notice",
} as const;
export type TenantAttachmentOrigin = keyof typeof TENANT_ATTACHMENT_ROUTES;

export type DeliveryStatus = "PENDING" | "SENT" | "FAILED";
export type RecipientRole =
  | "OWNER"
  | "LESSEE"
  | "PROXY"
  | "OWNER_COPY"
  | "PROXY_COPY"
  | "COUNCIL"
  | "ADMINISTRATOR"
  | "ACCOUNTANT";
export const PHYSICAL_NOTICE_METHODS = ["PERSONAL", "MAILBOX", "RECEPTION", "POSTED_NOTICE"] as const;
export type PhysicalNoticeMethod = (typeof PHYSICAL_NOTICE_METHODS)[number];
export type SubmissionKind = "DEFENSE" | "APPEAL";
export type SubmissionChannel = "ONLINE" | "PHYSICAL";
export type RespondentCapacity = "OWNER" | "LESSEE";

/** Escrito del investigado: por el formulario o radicado en físico (CA-19). */
export interface CaseSubmission {
  kind: SubmissionKind;
  statement: string;
  channel: SubmissionChannel;
  /** Fecha de presentación o de radicación en físico (`AAAA-MM-DD`). */
  filedOn: string;
  recordedByName: string | null;
  supportAttachmentId: string | null;
  submittedAt: string;
}

/** Escrito que la administración puede registrar en físico ahora. */
export interface PhysicalSubmissionStage {
  kind: SubmissionKind;
  deadline: string;
  notifiedOn: string | null;
}

/** Reglas de la decisión del Consejo según el tipo de proceso (PSC: CA-15). */
export interface CouncilDecisionRules {
  noDefenseConceptRequired: boolean;
  noDefenseCanNotImpose: boolean;
}
export type CouncilDecisionStage = "DEFENSE" | "NO_DEFENSE" | "APPEAL";
export type CouncilDecision = "IMPOSE" | "NOT_IMPOSE" | "DISMISS_APPEAL" | "GRANT_APPEAL";
export type JudicialRulingOutcome = "CONFIRMS" | "ANNULS";

export interface CaseTimer {
  label: string;
  deadline: string;
  businessDaysLeft: number;
  nextStatus: SanctionProcessStatus;
}

export interface CaseDelivery {
  id: string;
  message: string;
  recipientRole: RecipientRole;
  recipientName: string;
  recipientEmail: string;
  status: DeliveryStatus;
  failureReason: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export interface CaseDocument {
  id: string;
  kind: SanctionDocumentKind;
  title: string;
  fileName: string;
  issuedOn: string;
  url: string;
  createdAt: string;
  deliveries: CaseDelivery[];
  physicalNotices: {
    id: string;
    notifiedOn: string;
    method: PhysicalNoticeMethod;
    receivedBy: string | null;
    attachmentId: string;
  }[];
  notifiedOn: string | null;
}

export interface CaseAttachment {
  id: string;
  origin: AttachmentOrigin;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
  url: string;
}

export interface CaseDecision {
  id: string;
  stage: CouncilDecisionStage;
  decision: CouncilDecision;
  minutesNumber: string | null;
  sessionDate: string | null;
  finalComment: string | null;
  notes: string | null;
  decidedAt: string;
}

/** Expediente completo (detalle de la zona del conjunto). */
/** Cargue contable (multa), medida con duración o medida de ejecución inmediata. */
export type SanctionEnforcement = "ACCOUNTING_CHARGE" | "MEASURE_WITH_DURATION" | "MEASURE_IMMEDIATE";

export interface SanctionCase {
  process: {
    id: string;
    code: string;
    type: SanctionProcessType;
    status: SanctionProcessStatus;
    propertyId: string;
    createdAt: string;
  };
  caseFile: {
    reason: string;
    ownerNames: string;
    owners: { membershipId: string; name: string; email: string | null }[];
    respondents: { membershipId: string; name: string; email: string | null }[];
    respondentCapacity: RespondentCapacity;
    unitLocation: string;
    assemblyId: string | null;
    assemblyDate: string | null;
    terms: {
      defenseTermDays: number;
      appealTermDays: number;
      councilResponseDays: number;
    };
    summonsNotifiedOn: string | null;
    defenseDeadline: string | null;
    councilDefenseResponseDeadline: string | null;
    resolutionNumber: string | null;
    resolutionIssuedOn: string | null;
    resolutionNotifiedOn: string | null;
    appealDeadline: string | null;
    judicialDeadline: string | null;
    accountingChargeOn: string | null;
    appealFiledOn: string | null;
    councilResponseDeadline: string | null;
    appealOutcome: string | null;
    accountingVoucher: string | null;
    measureStartsOn: string | null;
    measureEndsOn: string | null;
    measureRecordedByName: string | null;
  };
  /** Cómo se ejecuta la sanción en firme (espejo de `SanctionEnforcement` en zewa-api). */
  enforcement: SanctionEnforcement;
  assessment: {
    sanctionKind: "PECUNIARY" | "NON_PECUNIARY";
    amount: number | null;
    equivalence: string | null;
    measure: NonPecuniaryMeasure | null;
    basis: string;
    breakdown: { occurrence: number; precedents: { code: string }[] };
  } | null;
  timer: CaseTimer | null;
  availableActions: string[];
  documents: CaseDocument[];
  submissions: CaseSubmission[];
  physicalSubmission: PhysicalSubmissionStage | null;
  councilRules: CouncilDecisionRules;
  attachments: CaseAttachment[];
  decisions: CaseDecision[];
  judicialRuling: { outcome: JudicialRulingOutcome; attachmentId: string; createdAt: string } | null;
  history: {
    fromStatus: SanctionProcessStatus;
    toStatus: SanctionProcessStatus;
    action: string;
    actorUserId: string | null;
    reason: string | null;
    createdAt: string;
  }[];
  audit: { id: string; action: string; actorUserId: string | null; createdAt: string }[];
}

export interface UploadTarget {
  id: string;
  uploadUrl: string;
  contentType: string;
}

export interface CaseActionResult {
  processId: string;
  status: SanctionProcessStatus;
}

export const BULK_CASE_ACTIONS = [
  "NO_DEFENSE_RESOLUTION",
  "JUDICIAL_NOT_FILED",
  "ACCOUNTING_CHARGED",
  "PAYMENT_PENDING",
] as const;
export type BulkCaseAction = (typeof BULK_CASE_ACTIONS)[number];

export interface BulkItemResult {
  processId: string;
  ok: boolean;
  status?: SanctionProcessStatus;
  error?: string;
}

/** Consulta pública del expediente (enlace del correo, sin login). */
export interface PublicForm {
  kind: SubmissionKind;
  open: boolean;
  until: string | null;
  submittedAt: string | null;
}

export interface PublicCase {
  tenant: { name: string; logoUrl: string | null };
  processCode: string;
  type: SanctionProcessType;
  unitLocation: string;
  ownerNames: string;
  respondentNames: string;
  respondentCapacity: RespondentCapacity;
  reason: string;
  status: SanctionProcessStatus;
  sanction: SanctionOutcome | null;
  dates: {
    summonsNotifiedOn: string | null;
    defenseDeadline: string | null;
    resolutionNumber: string | null;
    resolutionNotifiedOn: string | null;
    appealDeadline: string | null;
    judicialDeadline: string | null;
    accountingChargeOn: string | null;
  };
  history: { status: SanctionProcessStatus; at: string }[];
  documents: { id: string; kind: SanctionDocumentKind; title: string; issuedOn: string; url: string }[];
  /** Pruebas del expediente con su rótulo de [RELACION PRUEBAS] (P1, P2…). */
  evidence: { label: string; fileName: string; url: string }[];
  defenseForm: PublicForm;
  appealForm: PublicForm;
}

export type DefenseStage = "DEFENSE" | "APPEAL";
export type DefenseOutcome = "RECOMMEND_SANCTION" | "NOT_RECOMMEND_SANCTION" | "INCONCLUSIVE";

/** Concepto sugerido por la asistencia IA (analista de descargos). */
export interface DefenseAnalysis {
  id: string;
  stage: DefenseStage;
  status: "RUNNING" | "COMPLETED" | "FAILED";
  outcome: DefenseOutcome | null;
  failureReason: string | null;
  requestedAt: string;
  analysis: string | null;
  currentComment: string | null;
  citations?: { documentLabel: string; documentName: string; quote: string }[];
}
