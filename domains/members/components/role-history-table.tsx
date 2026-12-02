import { History } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { formatDateTime } from "@/lib/format";
import { ASSIGNMENT_STATUS_LABELS } from "../content/members-labels";
import type { RoleAssignment } from "../types/members.types";
import { formatPeriod } from "./role-assignment-card";

const COLUMNS = ["Rol", "Vigencia", "Estado", "Asignado", "Revocado"] as const;

/** Historial completo de asignaciones (RF-08): quién y cuándo asignó o revocó, y por qué. */
export function RoleHistoryTable({ assignments }: { assignments: RoleAssignment[] }) {
  if (assignments.length === 0) {
    return <EmptyState icon={History} title="Sin historial" description="La persona aún no ha tenido roles." />;
  }
  return (
    <TableCard columns={COLUMNS}>
      {assignments.map((assignment) => (
        <TableRow key={assignment.id}>
          <TableCell className="px-4 font-medium text-navy">{roleLabel(assignment.role)}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatPeriod(assignment.startsOn, assignment.endsOn)}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...ASSIGNMENT_STATUS_LABELS[assignment.status]} />
          </TableCell>
          <TableCell className="px-4 text-xs text-ink-soft">
            {formatDateTime(assignment.createdAt)}
            <br />
            {assignment.assignedBy?.email ?? "Sistema"}
          </TableCell>
          <TableCell className="px-4 text-xs whitespace-normal text-ink-soft">
            {assignment.revokedAt ? (
              <>
                {formatDateTime(assignment.revokedAt)} · {assignment.revokedBy?.email ?? "Sistema"}
                <br />
                {assignment.revocationReason}
              </>
            ) : (
              "—"
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
