import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { councilSessionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDateTime } from "@/lib/format";
import { SESSION_KIND_LABELS, SESSION_STATUS_LABELS } from "../content/council-session-labels";
import type { CouncilSessionSummary } from "../types/council-sessions.types";

const COLUMNS = ["Fecha y hora", "Tipo", "Acta", "Estado", "Asistencia confirmada", "Firmas"] as const;

export function CouncilSessionsTable({ sessions }: { sessions: CouncilSessionSummary[] }) {
  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="No hay sesiones que coincidan"
        description="Ajusta los filtros o registra la primera sesión del consejo."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {sessions.map((session) => (
        <TableRow key={session.id}>
          <TableCell className="px-4">
            <Link href={councilSessionRoute(session.id)} className="font-medium text-navy hover:text-petrol">
              {formatDateTime(session.heldAt)}
            </Link>
          </TableCell>
          <TableCell className="px-4">{SESSION_KIND_LABELS[session.kind]}</TableCell>
          <TableCell className="px-4 tabular-nums text-ink-soft">{session.minutesCode ?? "—"}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...SESSION_STATUS_LABELS[session.status]} />
          </TableCell>
          <TableCell className="px-4 tabular-nums">
            {session.attendance ? (
              `${session.attendance.accepted}/${session.attendance.total}`
            ) : (
              <span className="text-ink-soft">Sin convocatoria</span>
            )}
          </TableCell>
          <TableCell className="px-4 tabular-nums">
            {session.signatures ? (
              `${session.signatures.signed}/${session.signatures.total}`
            ) : (
              <span className="text-ink-soft">—</span>
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
