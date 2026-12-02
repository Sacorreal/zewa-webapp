import { FileText } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import {
  ROLE_COMPLEMENT_LABELS,
  ROLE_MANAGER_LABELS,
} from "@/domains/authorization-catalog/content/authorization-catalog.content";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { formatCalendarDate } from "@/lib/format";
import { ASSIGNMENT_STATUS_LABELS, COUNTERPARTY_LABELS } from "../content/members-labels";
import type { RoleAssignment } from "../types/members.types";
import { EditAssignmentDialog } from "./edit-assignment-dialog";
import { RevokeAssignmentButton } from "./revoke-assignment-button";

export const formatPeriod = (startsOn: string, endsOn: string | null) =>
  endsOn
    ? `${formatCalendarDate(startsOn)} – ${formatCalendarDate(endsOn)}`
    : `Desde ${formatCalendarDate(startsOn)}, sin fecha de fin`;

interface RoleAssignmentCardProps {
  assignment: RoleAssignment;
  /** Solo los roles manuales se editan aquí, y nunca los propios. */
  manageable: boolean;
}

/** Rol vigente o programado con su vigencia y su relación complementaria. */
export function RoleAssignmentCard({ assignment, manageable }: RoleAssignmentCardProps) {
  const { contract } = assignment;
  const editable = manageable && assignment.managedBy === "MANUAL";

  return (
    <article className="flex flex-col gap-3 rounded-card border border-line bg-white p-4 shadow-card">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-navy">{roleLabel(assignment.role)}</h3>
          <p className="text-xs text-ink-soft">{formatPeriod(assignment.startsOn, assignment.endsOn)}</p>
        </div>
        <div className="flex items-center gap-1">
          <StatusPill {...ASSIGNMENT_STATUS_LABELS[assignment.status]} />
          {editable && (
            <>
              <EditAssignmentDialog assignment={assignment} />
              <RevokeAssignmentButton assignment={assignment} />
            </>
          )}
        </div>
      </header>
      <p className="text-xs text-ink-soft">
        {ROLE_MANAGER_LABELS[assignment.managedBy]} · {ROLE_COMPLEMENT_LABELS[assignment.complement]}
      </p>
      {assignment.notes && <p className="text-sm text-ink">{assignment.notes}</p>}
      {contract && (
        <dl className="grid gap-2 rounded-md bg-subtle p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-ink-soft">{COUNTERPARTY_LABELS[contract.counterpartyType]}</dt>
            <dd className="font-medium text-navy">
              {contract.counterpartyName}
              {contract.counterpartyTaxId && ` · ${contract.counterpartyTaxId}`}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Objeto</dt>
            <dd className="text-navy">{contract.subject}</dd>
          </div>
          {contract.contractReference && (
            <div>
              <dt className="text-xs text-ink-soft">Referencia</dt>
              <dd className="text-navy">{contract.contractReference}</dd>
            </div>
          )}
          {contract.documentUrl && (
            <div>
              <dt className="text-xs text-ink-soft">Soporte</dt>
              <dd>
                <a
                  href={contract.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-petrol hover:underline"
                >
                  <FileText className="size-4" aria-hidden="true" />
                  {contract.documentName ?? "Contrato"}
                </a>
              </dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}
