import { Users } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { memberRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { memberName, MEMBERSHIP_STATUS_LABELS } from "../content/members-labels";
import type { MemberSummary } from "../types/members.types";

const COLUMNS = ["Persona", "Documento", "Roles vigentes", "Vinculación"] as const;

export function MembersTable({ members }: { members: MemberSummary[] }) {
  if (members.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Sin personas"
        description="Ninguna persona coincide con los filtros. Vincula a contadores, proveedores u otros responsables del conjunto."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {members.map((member) => (
        <TableRow key={member.id}>
          <TableCell className="px-4">
            <Link href={memberRoute(member.id)} className="flex flex-col hover:underline">
              <span className="font-medium text-navy">{memberName(member)}</span>
              <span className="text-xs text-ink-soft">{member.email}</span>
            </Link>
          </TableCell>
          <TableCell className="px-4 text-ink-soft">
            {member.documentNumber ? `${member.documentType ?? ""} ${member.documentNumber}`.trim() : "—"}
          </TableCell>
          <TableCell className="px-4 whitespace-normal">
            {member.roles.length ? member.roles.map(roleLabel).join(", ") : <span className="text-ink-soft">Sin roles vigentes</span>}
          </TableCell>
          <TableCell className="px-4">
            <StatusPill {...MEMBERSHIP_STATUS_LABELS[member.status]} />
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
