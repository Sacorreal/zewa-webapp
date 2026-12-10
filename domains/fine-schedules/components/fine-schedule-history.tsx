import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { StatusPill } from "@/components/shared/status-pill";
import { TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { fineProposalRoute, fineScheduleVersionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDateTime } from "@/lib/format";
import { RUN_STATUS } from "../content/fine-schedule-labels";
import type { FineProposalSummary, FineScheduleVersion } from "../types/fine-schedule.types";

const VERSION_COLUMNS = ["Versión", "Confirmada por", "Fecha", "Reglas", "Origen"] as const;
const PROPOSAL_COLUMNS = ["Solicitada", "Por", "Estado", "Detalle"] as const;

const nameOrFormer = (name: string | null) => name ?? "Persona que ya no pertenece al conjunto";

/** Historial de versiones confirmadas (inmutables) del alcance. */
export function FineScheduleVersionsTable({ versions }: { versions: readonly FineScheduleVersion[] }) {
  if (!versions.length) return null;
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Historial de versiones" description="Cada confirmación crea una versión nueva; ninguna se edita ni se borra." />
      <TableCard columns={VERSION_COLUMNS}>
        {versions.map((version, index) => (
          <TableRow key={version.id}>
            <TableCell className="px-4">
              <Link href={fineScheduleVersionRoute(version.id)} className="font-medium text-petrol hover:underline">
                Versión {version.version}
              </Link>
              {index === 0 && <span className="ml-2 text-xs text-ink-soft">(vigente)</span>}
            </TableCell>
            <TableCell className="px-4">{nameOrFormer(version.confirmedByName)}</TableCell>
            <TableCell className="px-4 text-ink-soft">{formatDateTime(version.confirmedAt)}</TableCell>
            <TableCell className="px-4">{version.rules.length}</TableCell>
            <TableCell className="px-4 text-ink-soft">
              {version.proposalId ? "Propuesta del agente" : "Administrador"}
            </TableCell>
          </TableRow>
        ))}
      </TableCard>
    </section>
  );
}

/** Solicitudes al agente del alcance (las fallidas o anteriores también quedan). */
export function FineProposalsTable({ proposals }: { proposals: readonly FineProposalSummary[] }) {
  if (!proposals.length) return null;
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Propuestas del agente" description="Revisa una propuesta terminada para completarla y confirmar una versión." />
      <TableCard columns={PROPOSAL_COLUMNS}>
        {proposals.map((proposal) => (
          <TableRow key={proposal.id}>
            <TableCell className="px-4 text-ink-soft">{formatDateTime(proposal.requestedAt)}</TableCell>
            <TableCell className="px-4">{nameOrFormer(proposal.requestedByName)}</TableCell>
            <TableCell className="px-4">
              <StatusPill {...RUN_STATUS[proposal.status]} />
            </TableCell>
            <TableCell className="px-4">
              <Link href={fineProposalRoute(proposal.id)} className="font-medium text-petrol hover:underline">
                {proposal.status === "COMPLETED" ? "Revisar" : "Ver"}
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableCard>
    </section>
  );
}
