import { Users } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  OCCUPANT_STATUS_LABELS,
  RELATION_LABELS,
} from "@/domains/properties/content/property-labels";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { Occupant } from "@/domains/properties/types/property.types";
import { propertyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { occupantDocument, occupantName } from "../content/census-labels";

const COLUMNS = ["Persona", "Inmueble", "Relación", "Documento", "Contacto", "Estado"] as const;

export function CensusTable({ occupants, scheme }: { occupants: Occupant[]; scheme: UnitLocationScheme }) {
  if (occupants.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No hay personas que coincidan"
        description="Ajusta los filtros, carga el censo desde un CSV o registra personas desde la ficha de cada inmueble."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {occupants.map((occupant) => (
        <TableRow key={occupant.id}>
          <TableCell className="max-w-56 truncate px-4 font-medium text-navy">
            {occupantName(occupant)}
          </TableCell>
          <TableCell className="px-4">
            <Link
              href={propertyRoute(occupant.property.id)}
              className="text-navy hover:text-petrol"
            >
              {formatUnitLocation(scheme, occupant.property)}
            </Link>
          </TableCell>
          <TableCell className="px-4">{RELATION_LABELS[occupant.relation].singular}</TableCell>
          <TableCell className="px-4 tabular-nums">{occupantDocument(occupant)}</TableCell>
          <TableCell className="px-4">
            <div className="flex max-w-60 flex-col">
              <span className="truncate">{occupant.email}</span>
              {occupant.phone && <span className="text-xs text-ink-soft">{occupant.phone}</span>}
            </div>
          </TableCell>
          <TableCell className="px-4">
            <StatusPill {...OCCUPANT_STATUS_LABELS[occupant.status]} />
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
