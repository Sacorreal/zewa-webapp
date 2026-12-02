import { FileWarning } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDate } from "@/lib/format";
import { SANCTION_STATUS_LABELS, sanctionTypeLabel } from "../content/sanction-labels";
import type { SanctionProcess } from "../types/sanction-process.types";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";

const COLUMNS = ["Identificador", "Tipo", "Inmueble", "Creado", "Estado", "Detalle"] as const;

export function SanctionProcessesTable({ processes, scheme }: { processes: SanctionProcess[]; scheme: UnitLocationScheme }) {
  if (processes.length === 0) {
    return (
      <EmptyState
        icon={FileWarning}
        title="No hay procesos que coincidan"
        description="Ajusta los filtros o inicia el primer proceso sancionatorio del conjunto."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {processes.map((process) => (
        <TableRow key={process.id}>
          <TableCell className="px-4 font-medium text-navy tabular-nums">{process.code}</TableCell>
          <TableCell className="px-4">{sanctionTypeLabel(process.type)}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatUnitLocation(scheme, process.property)}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatDate(process.createdAt)}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...SANCTION_STATUS_LABELS[process.status]} />
          </TableCell>
          <TableCell className="px-4">
            <Link
              href={sanctionRoute(process.id)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
              aria-label={`Ver detalle del proceso ${process.code}`}
            >
              Ver detalle
            </Link>
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
