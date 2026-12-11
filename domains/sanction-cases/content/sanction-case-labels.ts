import type { Labeled } from "@/components/shared/status-pill";
import { formatMonthlyFee } from "@/domains/properties/content/property-labels";
import type {
  AttachmentOrigin,
  BulkCaseAction,
  CouncilDecision,
  DeliveryStatus,
  PhysicalNoticeMethod,
  RecipientRole,
  RespondentCapacity,
  SanctionDocumentKind,
  SanctionOutcome,
  SubmissionKind,
} from "../types/sanction-case.types";

export const DOCUMENT_KIND_LABELS: Record<SanctionDocumentKind, string> = {
  SUMMONS: "Citación a descargos",
  SANCTION_RESOLUTION_WITH_DEFENSE: "Resolución de sanción (con descargos)",
  SANCTION_RESOLUTION_WITHOUT_DEFENSE: "Resolución de sanción (sin descargos)",
  NO_SANCTION_RESOLUTION: "Resolución de no sanción",
  APPEAL_DISMISSED: "Reposición: argumentos insuficientes",
  APPEAL_GRANTED: "Reposición: hecho probado",
  CLOSURE_EXPIRED_TERMS: "Auto de cierre por vencimiento de términos",
  CLOSURE_REVOKED: "Auto de cierre por revocatoria",
  CLOSURE_PAID: "Auto de cierre por pago",
  ACCOUNTING_ORDER: "Orden de cargue contable",
};

export const ATTACHMENT_ORIGIN_LABELS: Record<AttachmentOrigin, string> = {
  ADMIN_EVIDENCE: "Prueba de la administración",
  DEFENSE: "Prueba de los descargos",
  APPEAL: "Prueba del recurso",
  COUNCIL_SUPPORT: "Soporte del Consejo",
  JUDICIAL: "Soporte judicial",
  PHYSICAL_NOTICE: "Soporte de notificación física",
};

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, Labeled> = {
  PENDING: { label: "En envío", tone: "warning" },
  SENT: { label: "Entregado", tone: "success" },
  FAILED: { label: "Falló", tone: "danger" },
};

export const RECIPIENT_ROLE_LABELS: Record<RecipientRole, string> = {
  OWNER: "Propietario",
  LESSEE: "Arrendatario",
  PROXY: "Apoderado",
  OWNER_COPY: "Propietario (copia informativa)",
  PROXY_COPY: "Apoderado (copia informativa)",
  COUNCIL: "Consejo",
  ADMINISTRATOR: "Administración",
  ACCOUNTANT: "Contador",
};

export const PHYSICAL_NOTICE_METHOD_LABELS: Record<PhysicalNoticeMethod, string> = {
  PERSONAL: "Entrega personal",
  MAILBOX: "Casillero",
  RECEPTION: "Portería o recepción",
  POSTED_NOTICE: "Aviso fijado",
};

/** Rótulo de los responsables del expediente (en IPA siempre los propietarios). */
export const RESPONDENT_CAPACITY_LABELS: Record<RespondentCapacity, string> = {
  OWNER: "Propietario(s)",
  LESSEE: "Responsable(s) — arrendatario(s)",
};

export const SUBMISSION_KIND_LABELS: Record<SubmissionKind, string> = {
  DEFENSE: "Descargos",
  APPEAL: "Recurso de reposición",
};

export const COUNCIL_DECISION_LABELS: Record<CouncilDecision, string> = {
  IMPOSE: "Impone la sanción",
  NOT_IMPOSE: "No impone la sanción",
  DISMISS_APPEAL: "Argumentos insuficientes (confirma)",
  GRANT_APPEAL: "Hecho probado (revoca)",
};

export const BULK_ACTION_LABELS: Record<BulkCaseAction, string> = {
  NO_DEFENSE_RESOLUTION: "Expedir resolución sin descargos",
  JUDICIAL_NOT_FILED: "Informar que no hubo impugnación judicial",
  ACCOUNTING_CHARGED: "Marcar como cargada en contabilidad",
  PAYMENT_PENDING: "Marcar como pendiente de pago",
};

const toSentenceStart = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** La sanción fijada en una línea: valor con su equivalencia, o la medida. */
export const sanctionOutcomeWording = (outcome: SanctionOutcome): string =>
  outcome.kind === "PECUNIARY"
    ? `${formatMonthlyFee(outcome.amount)} (${outcome.equivalence})`
    : toSentenceStart(outcome.measure.description);

