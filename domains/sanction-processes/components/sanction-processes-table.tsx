"use client";

import { FileWarning } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDate } from "@/lib/format";
import { SANCTION_STATUS_LABELS, sanctionTypeLabel } from "../content/sanction-labels";
import type { SanctionProcess } from "../types/sanction-process.types";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import { BulkActionBar, bulkActionsForSelection } from "@/domains/sanction-cases/components/bulk-action-bar";
import type { BulkCaseAction } from "@/domains/sanction-cases/types/sanction-case.types";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";

const COLUMNS = ["Identificador", "Tipo", "Inmueble", "Creado", "Estado", "Detalle"] as const;

/** Listado de procesos; con acciones masivas disponibles, permite seleccionar varios. */
export function SanctionProcessesTable({
  processes,
  scheme,
  bulkActions = [],
}: {
  processes: SanctionProcess[];
  scheme: UnitLocationScheme;
  bulkActions?: BulkCaseAction[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const selectable = bulkActions.length > 0;
  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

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
    <div className="flex flex-col gap-4">
      {selected.length > 0 && (
        <BulkActionBar
          selected={selected}
          codes={Object.fromEntries(processes.map(({ id, code }) => [id, code]))}
          actions={bulkActionsForSelection(
            bulkActions,
            processes.filter(({ id }) => selected.includes(id)).map(({ type }) => type),
          )}
          onDone={() => setSelected([])}
        />
      )}
    <TableCard columns={selectable ? ["Elegir", ...COLUMNS] : COLUMNS}>
      {processes.map((process) => (
        <TableRow key={process.id}>
          {selectable && (
            <TableCell className="px-4">
              <input
                type="checkbox"
                className="size-4 accent-petrol"
                aria-label={`Seleccionar ${process.code}`}
                checked={selected.includes(process.id)}
                onChange={() => toggle(process.id)}
              />
            </TableCell>
          )}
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
    </div>
  );
}
