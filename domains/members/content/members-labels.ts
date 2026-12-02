import type { Labeled } from "@/components/shared/status-pill";
import type {
  AssignmentStatus,
  CounterpartyType,
  MemberSummary,
  MembershipStatus,
  ProxyScope,
  ProxyStatus,
} from "../types/members.types";

export const MEMBERSHIP_STATUS_LABELS: Record<MembershipStatus, Labeled> = {
  PENDING: { label: "Pendiente", tone: "warning" },
  ACTIVE: { label: "Activa", tone: "success" },
  SUSPENDED: { label: "Suspendida", tone: "danger" },
  REVOKED: { label: "Finalizada", tone: "neutral" },
};

export const ASSIGNMENT_STATUS_LABELS: Record<AssignmentStatus, Labeled> = {
  ACTIVE: { label: "Vigente", tone: "success" },
  SCHEDULED: { label: "Programada", tone: "warning" },
  EXPIRED: { label: "Vencida", tone: "neutral" },
  REVOKED: { label: "Revocada", tone: "danger" },
};

export const PROXY_STATUS_LABELS: Record<ProxyStatus, Labeled> = ASSIGNMENT_STATUS_LABELS;

export const COUNTERPARTY_LABELS: Record<CounterpartyType, string> = {
  PERSON: "Persona natural",
  COMPANY: "Empresa",
};

export const PROXY_SCOPE_LABELS: Record<ProxyScope, string> = {
  ASSEMBLY_REPRESENTATION: "Representación en asambleas",
  ADMINISTRATIVE_PROCEDURES: "Trámites administrativos",
  GENERAL: "General (todo lo anterior)",
};

/** Qué hace cada cambio de estado de la vinculación (con confirmación y motivo). */
export const MEMBERSHIP_TRANSITIONS: Record<
  "ACTIVE" | "SUSPENDED" | "REVOKED",
  { action: string; description: string; tone: "default" | "destructive" }
> = {
  ACTIVE: {
    action: "Reactivar",
    description: "La persona recupera de inmediato las capacidades de sus roles vigentes en este conjunto.",
    tone: "default",
  },
  SUSPENDED: {
    action: "Suspender",
    description: "Pierde de inmediato el acceso a este conjunto. Sus roles y su historial se conservan.",
    tone: "destructive",
  },
  REVOKED: {
    action: "Finalizar vinculación",
    description:
      "Es definitivo: la persona deja de pertenecer al conjunto y no podrá recibir roles. Su cuenta y su historial se conservan.",
    tone: "destructive",
  },
};

/** Transiciones válidas desde cada estado (espejo de `canChangeMembershipStatus` del API). */
export const NEXT_MEMBERSHIP_STATUSES: Record<MembershipStatus, readonly ("ACTIVE" | "SUSPENDED" | "REVOKED")[]> = {
  PENDING: ["REVOKED"],
  ACTIVE: ["SUSPENDED", "REVOKED"],
  SUSPENDED: ["ACTIVE", "REVOKED"],
  REVOKED: [],
};

export function memberName({ firstName, lastName, email }: Pick<MemberSummary, "firstName" | "lastName" | "email">) {
  return [firstName, lastName].filter(Boolean).join(" ") || email;
}
