import type { Labeled } from "@/components/shared/status-pill";
import type { CouncilMember, CouncilMemberStatus, CouncilRole } from "../types/council.types";

export const COUNCIL_ROLE_LABELS: Record<CouncilRole, string> = {
  PRESIDENTE: "Presidente",
  SECRETARIO: "Secretario",
  MIEMBRO: "Miembro general",
};

/** Roles con un único cupo (contando pendientes y vigentes). */
export const SINGLE_SEAT_ROLES: readonly CouncilRole[] = ["PRESIDENTE", "SECRETARIO"];

export const COUNCIL_STATUS_LABELS: Record<CouncilMemberStatus, Labeled> = {
  PENDING: { label: "Pendiente de aceptación", tone: "warning" },
  EXPIRED: { label: "Enlace vencido", tone: "danger" },
  ACTIVE: { label: "En firme", tone: "success" },
  DECLINED: { label: "Rechazado", tone: "neutral" },
  REMOVED: { label: "Retirado", tone: "neutral" },
};

/** Roles de cupo único ocupados por otros nombramientos vigentes o pendientes. */
export function takenSingleSeats(
  members: readonly CouncilMember[],
  exceptId?: string,
): Set<CouncilRole> {
  return new Set(
    members
      .filter(({ id, role }) => id !== exceptId && SINGLE_SEAT_ROLES.includes(role))
      .map(({ role }) => role),
  );
}

/** Pendientes y vencidos esperan respuesta: admiten reenvío del enlace. */
export const awaitsAnswer = ({ status }: Pick<CouncilMember, "status">) =>
  status === "PENDING" || status === "EXPIRED";
