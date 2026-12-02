import { Building2 } from "lucide-react";
import Link from "next/link";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TenantLogo } from "@/components/shared/tenant-logo";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import type { ClientSummary } from "../types/client.types";
import { ClientStatusBadge } from "./status-pill";

const COLUMNS = ["Conjunto", "NIT", "Sigla", "Administrador", "Estado", "Creado"] as const;

export function ClientsTable({ clients }: { clients: ClientSummary[] }) {
  if (clients.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="No hay clientes que coincidan"
        description="Ajusta los filtros o registra un nuevo conjunto."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {clients.map((client) => (
        <TableRow key={client.id}>
          <TableCell className="px-4">
            <Link
              href={`/admin/clients/${client.id}`}
              prefetch
              className="flex items-center gap-3 font-medium text-navy hover:text-petrol"
            >
              <TenantLogo name={client.name} logoUrl={client.logoUrl} className="size-8" />
              <span className="max-w-64 truncate">{client.name}</span>
            </Link>
          </TableCell>
          <TableCell className="px-4 tabular-nums">{client.taxId}</TableCell>
          <TableCell className="px-4">{client.code ?? "—"}</TableCell>
          <TableCell className="max-w-56 truncate px-4">{client.administratorEmail ?? "—"}</TableCell>
          <TableCell className="px-4">
            <ClientStatusBadge status={client.status} />
          </TableCell>
          <TableCell className="px-4 text-ink-soft">{formatDate(client.createdAt)}</TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
