import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  ADMIN_AUTHORIZATION_ROUTES,
  ROLE_ACTIVE_LABELS,
  ROLE_MANAGER_LABELS,
} from "../content/authorization-catalog.content";
import type { CatalogRole } from "../types/authorization-catalog.types";

const COLUMNS = ["Rol", "Quién lo asigna", "Capacidades", "Asignaciones vigentes", "Estado"] as const;

/** Los diez roles del conjunto; cada fila lleva a su ficha. */
export function CatalogRolesTable({ roles }: { roles: CatalogRole[] }) {
  return (
    <TableCard columns={COLUMNS}>
      {roles.map((role) => (
        <TableRow key={role.code}>
          <TableCell className="px-4">
            <Link href={ADMIN_AUTHORIZATION_ROUTES.role(role.code)} className="flex flex-col hover:underline">
              <span className="font-medium text-navy">{role.name}</span>
              <span className="font-mono text-xs text-ink-soft">{role.code}</span>
            </Link>
          </TableCell>
          <TableCell className="px-4 whitespace-normal text-ink-soft">
            {ROLE_MANAGER_LABELS[role.managedBy]}
          </TableCell>
          <TableCell className="px-4 tabular-nums">{role.capabilityCount}</TableCell>
          <TableCell className="px-4 tabular-nums">{role.activeAssignments}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...ROLE_ACTIVE_LABELS[`${role.isActive}`]} />
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
