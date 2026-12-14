import type { Labeled } from "@/components/shared/status-pill";
import type { SanctionProcessStatus, SanctionProcessType } from "../types/sanction-process.types";

export interface SanctionTypeInfo {
  label: string;
  description: string;
}

export const SANCTION_TYPE_INFO: Record<SanctionProcessType, SanctionTypeInfo> = {
  PSC: {
    label: "Convivencia",
    description:
      "Presuntas faltas o incumplimientos al Reglamento de Propiedad Horizontal de la copropiedad.",
  },
  IPA: {
    label: "Incumplimiento Participación Asamblea",
    description:
      "Presunto incumplimiento de las condiciones de asistencia o participación en las asambleas generales de copropietarios.",
  },
};

/** «Convivencia (PSC)». */
export const sanctionTypeLabel = (type: SanctionProcessType) =>
  `${SANCTION_TYPE_INFO[type].label} (${type})`;

export const SANCTION_STATUS_LABELS: Record<SanctionProcessStatus, Labeled> = {
  OPEN: { label: "En trámite", tone: "warning" },
  CLOSED: { label: "Cerrado", tone: "success" },
  REGISTERED: { label: "Registro", tone: "warning" },
  CLASSIFIED: { label: "Clasificado", tone: "warning" },
  IN_CONCILIATION: { label: "En conciliación", tone: "warning" },
  CONCILIATED: { label: "Conciliado", tone: "success" },
  VOIDED: { label: "Anulado", tone: "neutral" },
  PENDING_NOTIFICATION: { label: "Pendiente de notificación", tone: "warning" },
  AWAITING_DEFENSE: { label: "En término de descargos", tone: "warning" },
  DEFENSE_REVIEW: { label: "Descargos en revisión", tone: "warning" },
  AWAITING_RESOLUTION: { label: "Pendiente de resolución", tone: "warning" },
  RESOLUTION_NOTIFICATION: { label: "Resolución por notificar", tone: "warning" },
  APPEAL_WINDOW: { label: "En término de reposición", tone: "warning" },
  APPEAL_REVIEW: { label: "Reposición en revisión", tone: "warning" },
  JUDICIAL_WINDOW: { label: "En término de impugnación", tone: "warning" },
  JUDICIAL_INQUIRY: { label: "Verificación judicial", tone: "warning" },
  JUDICIAL_SUSPENDED: { label: "Suspendido por impugnación", tone: "danger" },
  FIRM: { label: "En firme", tone: "neutral" },
  CHARGE_ORDERED: { label: "Orden de cargue", tone: "neutral" },
  CHARGED: { label: "Cargada en contabilidad", tone: "neutral" },
  PENDING_PAYMENT: { label: "Pendiente de pago", tone: "danger" },
  PAID: { label: "Pagada", tone: "success" },
  MEASURE_IN_PROGRESS: { label: "Medida en aplicación", tone: "warning" },
  MEASURE_FULFILLED: { label: "Cerrado por cumplimiento", tone: "success" },
  REVOKED: { label: "Revocada", tone: "success" },
  EXPIRED_TERMS: { label: "Cerrado por vencimiento de términos", tone: "neutral" },
};
