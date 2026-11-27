import { Landmark } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { assemblyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate, formatDate } from "@/lib/format";
import { ASSEMBLY_STATUS_LABELS, ASSEMBLY_TYPE_LABELS } from "../content/assembly-labels";
import type { Assembly } from "../types/assembly.types";

const COLUMNS = ["Código", "Tipo", "Fecha", "Estado", "Documentos", "Registrada"] as const;

export function AssembliesTable({ assemblies }: { assemblies: Assembly[] }) {
  if (assemblies.length === 0) {
    return (
      <EmptyState
        icon={Landmark}
        title="No hay asambleas que coincidan"
        description="Ajusta los filtros o registra la primera asamblea del conjunto."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {assemblies.map((assembly) => (
        <TableRow key={assembly.id}>
          <TableCell className="px-4">
            <Link
              href={assemblyRoute(assembly.id)}
              className="font-medium text-navy tabular-nums hover:text-petrol"
            >
              {assembly.code}
            </Link>
          </TableCell>
          <TableCell className="px-4">{ASSEMBLY_TYPE_LABELS[assembly.type]}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatCalendarDate(assembly.heldOn)}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...ASSEMBLY_STATUS_LABELS[assembly.status]} />
          </TableCell>
          <TableCell className="px-4 tabular-nums">{assembly.documentCount}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatDate(assembly.createdAt)}</TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
