import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Fact } from "@/components/shared/fact";
import { StatusPill } from "@/components/shared/status-pill";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { memberName, MEMBERSHIP_STATUS_LABELS } from "../content/members-labels";
import type { MemberDetail as Member } from "../types/members.types";
import { AssignRoleDialog } from "./assign-role-dialog";
import { MemberComplements } from "./member-complements";
import { MembershipStatusActions } from "./membership-status-actions";
import { RoleAssignmentCard } from "./role-assignment-card";
import { RoleHistoryTable } from "./role-history-table";

interface MemberDetailProps {
  member: Member;
  scheme: UnitLocationScheme;
  /** Capacidades de quien consulta (zewa-api vuelve a validarlas). */
  canAssignRoles: boolean;
  canManageMembership: boolean;
}

const SELF_NOTICE = "Esta es tu propia ficha: tus roles y tu vinculación los gestiona otra persona.";

/** Ficha de una persona en el conjunto: vinculación, roles, relaciones e historial. */
export function MemberDetail({ member, scheme, canAssignRoles, canManageMembership }: MemberDetailProps) {
  const current = member.assignments.filter(({ status }) => status === "ACTIVE" || status === "SCHEDULED");
  const isAdministrator = member.roles.includes("ADMINISTRADOR");
  const manageRoles = canAssignRoles && !member.self && member.status !== "REVOKED";
  const manageMembership = canManageMembership && !member.self && !isAdministrator;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={TENANT_ROUTES.members}
        className="flex w-fit items-center gap-1 text-sm text-ink-soft hover:text-navy"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Todas las personas
      </Link>

      <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-xl font-semibold text-navy">{memberName(member)}</h2>
            <p className="text-sm text-ink-soft">{member.email}</p>
          </div>
          <StatusPill {...MEMBERSHIP_STATUS_LABELS[member.status]} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Fact label="Documento">
            {member.documentNumber ? `${member.documentType ?? ""} ${member.documentNumber}`.trim() : "—"}
          </Fact>
          <Fact label="Teléfono">{member.phone ?? "—"}</Fact>
          <Fact label="Roles vigentes">{member.roles.length}</Fact>
        </div>
        {member.self && <p className="text-sm text-ink-soft">{SELF_NOTICE}</p>}
        {manageMembership && <MembershipStatusActions member={member} />}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold text-navy">Roles vigentes y programados</h2>
          {manageRoles && <AssignRoleDialog member={member} />}
        </div>
        {current.length === 0 ? (
          <p className="text-sm text-ink-soft">La persona no tiene roles vigentes en este conjunto.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {current.map((assignment) => (
              <RoleAssignmentCard key={assignment.id} assignment={assignment} manageable={manageRoles} />
            ))}
          </div>
        )}
      </section>

      <MemberComplements member={member} scheme={scheme} />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold text-navy">Historial de roles</h2>
        <RoleHistoryTable assignments={member.assignments} />
      </section>
    </div>
  );
}
