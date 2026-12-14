import { Handshake } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { SANCTION_STATUS_LABELS } from "@/domains/sanction-processes/content/sanction-labels";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate } from "@/lib/format";
import { CONCILIATION_OUTCOME_LABELS } from "../../content/psc-conciliation-labels";
import type { PscConciliationSummary } from "../../types/psc-conciliation.types";

const COLUMNS = ["Expediente", "Unidad", "Fecha límite", "Audiencia", "Resultado", "Estado", "Detalle"] as const;

/** Bandeja del Comité de Convivencia: las conciliaciones del conjunto, las más recientes primero. */
export function PscConciliationsTable({ conciliations }: { conciliations: PscConciliationSummary[] }) {
  if (conciliations.length === 0) {
    return (
      <EmptyState
        icon={Handshake}
        title="Sin conciliaciones"
        description="Aquí aparecen los procesos de convivencia cuya conducta exige la conciliación previa ante el comité."
      />
    );
  }
  return (
    <TableCard columns={COLUMNS}>
      {conciliations.map((item) => (
        <TableRow key={item.processId}>
          <TableCell className="px-4 font-medium text-navy tabular-nums">{item.code}</TableCell>
          <TableCell className="px-4">{item.unitLocation}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatCalendarDate(item.deadline)}</TableCell>
          <TableCell className="px-4 text-ink-soft">
            {item.hearing ? `${formatCalendarDate(item.hearing.date)}, ${item.hearing.time}` : "Sin programar"}
          </TableCell>
          <TableCell className="px-4">{item.outcome ? CONCILIATION_OUTCOME_LABELS[item.outcome] : "Pendiente"}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...SANCTION_STATUS_LABELS[item.status]} />
          </TableCell>
          <TableCell className="px-4">
            <Link
              href={sanctionRoute(item.processId)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
              aria-label={`Ver la conciliación de ${item.code}`}
            >
              Ver detalle
            </Link>
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
