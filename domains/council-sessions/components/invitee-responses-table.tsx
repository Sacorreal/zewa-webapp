import { Users } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import { RESPONSE_LABELS } from "../content/council-session-labels";
import type { Invitee } from "../types/council-sessions.types";
import { ResendInvitationButton } from "./resend-invitation-button";

const COLUMNS = ["Miembro", "Respuesta", "Comentario", "Fecha de respuesta"] as const;

interface InviteeResponsesTableProps {
  sessionId: string;
  invitees: Invitee[];
  /** Reenviar solo con la gestión de sesiones y mientras la sesión admite respuestas. */
  canResend: boolean;
}

/** Quién confirmó asistencia, quién no y quién no ha respondido. */
export function InviteeResponsesTable({ sessionId, invitees, canResend }: InviteeResponsesTableProps) {
  if (invitees.length === 0) {
    return <EmptyState icon={Users} title="Sin convocados" description="La sesión no tiene miembros convocados." />;
  }
  const columns = canResend ? [...COLUMNS, "Acciones"] : COLUMNS;

  return (
    <TableCard columns={columns}>
      {invitees.map((invitee) => (
        <TableRow key={invitee.id}>
          <TableCell className="px-4">
            <span className="flex flex-col">
              <span className="font-medium text-navy">{invitee.memberName}</span>
              <span className="text-xs text-ink-soft">{invitee.memberEmail}</span>
            </span>
          </TableCell>
          <TableCell className="px-4">
            <StatusPill {...RESPONSE_LABELS[invitee.response]} />
          </TableCell>
          <TableCell className="max-w-xs whitespace-normal px-4 text-ink-soft">{invitee.comment ?? "—"}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatDateTime(invitee.respondedAt)}</TableCell>
          {canResend && (
            <TableCell className="px-4">
              {invitee.response === "PENDING" && <ResendInvitationButton sessionId={sessionId} invitee={invitee} />}
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableCard>
  );
}
