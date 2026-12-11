import { FileWarning } from "lucide-react";
import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDate } from "@/lib/format";
import { SANCTION_STATUS_LABELS, sanctionTypeLabel } from "../content/sanction-labels";
import { listSanctionProcesses } from "../services/sanction-processes.actions";

const COLUMNS = ["Identificador", "Tipo", "Creado", "Estado", "Detalle"] as const;
const HISTORY_SIZE = 100;

/**
 * Historial sancionatorio de una unidad privada: sus expedientes, incluidas las
 * medidas cumplidas (amonestaciones) que cuentan como antecedente (paso 5.7).
 */
export async function PropertySanctionHistory({ propertyId }: { propertyId: string }) {
  const { items } = await listSanctionProcesses({ propertyId, page: 1, pageSize: HISTORY_SIZE });
  return (
    <section className="flex flex-col gap-4">
      <SectionHeader
        title="Historial sancionatorio"
        description="Procesos sancionatorios de la unidad. Las sanciones en firme, incluidas las amonestaciones, cuentan como antecedente."
      />
      {items.length === 0 ? (
        <EmptyState
          icon={FileWarning}
          title="Sin procesos sancionatorios"
          description="Esta unidad no tiene procesos sancionatorios registrados."
        />
      ) : (
        <TableCard columns={COLUMNS}>
          {items.map((process) => (
            <TableRow key={process.id}>
              <TableCell className="px-4 font-medium text-navy tabular-nums">{process.code}</TableCell>
              <TableCell className="px-4">{sanctionTypeLabel(process.type)}</TableCell>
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
      )}
    </section>
  );
}
