import { Users } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { formatCalendarDate, formatDate, formatDateTime } from "@/lib/format";
import {
  COUNCIL_ACCOUNT_STATUS_LABELS,
  COUNCIL_ROLE_LABELS,
  COUNCIL_STATUS_LABELS,
} from "../content/council-labels";
import type { CouncilMember } from "../types/council.types";
import { CouncilMemberActions } from "./council-member-actions";

const CURRENT_COLUMNS = ["Miembro", "Inmueble", "Rol", "Periodo", "Estado", "Cuenta", "Acciones"] as const;
const HISTORY_COLUMNS = ["Miembro", "Inmueble", "Rol", "Periodo", "Estado", "Nombrado", "Respuesta o retiro"] as const;

function MemberCell({ member }: { member: CouncilMember }) {
  return (
    <TableCell className="px-4">
      <span className="flex flex-col">
        <span className="font-medium text-navy">{member.memberName}</span>
        <span className="text-xs text-ink-soft">{member.memberEmail}</span>
      </span>
    </TableCell>
  );
}

function StatusCell({ member }: { member: CouncilMember }) {
  return (
    <TableCell className="px-4">
      <span className="flex flex-col items-start gap-1">
        <StatusPill {...COUNCIL_STATUS_LABELS[member.status]} />
        {member.status === "PENDING" && member.acceptanceExpiresAt && (
          <span className="text-xs text-ink-soft">Vence {formatDateTime(member.acceptanceExpiresAt)}</span>
        )}
      </span>
    </TableCell>
  );
}

/** Cuenta para entrar a la plataforma; solo aplica a los nombramientos en firme. */
function AccountCell({ member: { status, accountStatus } }: { member: CouncilMember }) {
  return (
    <TableCell className="px-4">
      {status === "ACTIVE" && accountStatus ? (
        <StatusPill {...COUNCIL_ACCOUNT_STATUS_LABELS[accountStatus]} />
      ) : (
        <span className="text-xs text-ink-soft">Al aceptar</span>
      )}
    </TableCell>
  );
}

function TermCell({ member }: { member: CouncilMember }) {
  const { termStartsOn, termEndsOn } = member;
  return (
    <TableCell className="px-4 text-ink-soft">
      {termStartsOn ? `Desde ${formatCalendarDate(termStartsOn)}` : "Al aceptar"}
      {termEndsOn && <span className="block text-xs">hasta {formatCalendarDate(termEndsOn)}</span>}
    </TableCell>
  );
}

/** Consejo vigente: nombramientos en firme y pendientes de aceptación. */
export function CouncilMembersTable({ members, scheme }: { members: CouncilMember[]; scheme: UnitLocationScheme }) {
  if (members.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="El consejo aún no tiene miembros"
        description="Nombra a los propietarios elegidos por la asamblea; cada uno confirmará su aceptación por correo."
      />
    );
  }

  return (
    <TableCard columns={CURRENT_COLUMNS}>
      {members.map((member) => (
        <TableRow key={member.id}>
          <MemberCell member={member} />
          <TableCell className="px-4 text-ink-soft">{formatUnitLocation(scheme, member.property)}</TableCell>
          <TableCell className="px-4">{COUNCIL_ROLE_LABELS[member.role]}</TableCell>
          <TermCell member={member} />
          <StatusCell member={member} />
          <AccountCell member={member} />
          <TableCell className="px-4">
            <CouncilMemberActions member={member} members={members} />
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}

/** Todos los nombramientos, de solo lectura; el detalle de cada cambio está en la auditoría. */
export function CouncilHistoryTable({ members, scheme }: { members: CouncilMember[]; scheme: UnitLocationScheme }) {
  if (members.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Sin historial"
        description="Aquí aparecerán todos los nombramientos del consejo, incluidos los rechazados y retirados."
      />
    );
  }

  return (
    <TableCard columns={HISTORY_COLUMNS}>
      {members.map((member) => (
        <TableRow key={member.id}>
          <MemberCell member={member} />
          <TableCell className="px-4 text-ink-soft">{formatUnitLocation(scheme, member.property)}</TableCell>
          <TableCell className="px-4">{COUNCIL_ROLE_LABELS[member.role]}</TableCell>
          <TermCell member={member} />
          <StatusCell member={member} />
          <TableCell className="px-4 text-ink-soft">{formatDate(member.createdAt)}</TableCell>
          <TableCell className="px-4 text-ink-soft">
            {formatDate(member.removedAt ?? member.respondedAt)}
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
