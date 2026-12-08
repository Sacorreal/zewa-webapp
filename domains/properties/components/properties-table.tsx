import { Building } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { propertyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import {
  PROPERTY_STATUS_LABELS,
  formatCoefficient,
  formatMonthlyFee,
  occupancyLabel,
} from "../content/property-labels";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { Property } from "../types/property.types";

const COLUMNS = ["Inmueble", "Coeficiente", "Expensa común", "Ocupación", "Propietarios", "Arrendatarios", "Estado"] as const;

export function PropertiesTable({ properties, scheme }: { properties: Property[]; scheme: UnitLocationScheme }) {
  if (properties.length === 0) {
    return (
      <EmptyState
        icon={Building}
        title="No hay inmuebles que coincidan"
        description="Ajusta los filtros. Si el conjunto no tiene inmuebles, solicita al equipo de ZEWA el registro de su estructura."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {properties.map((property) => (
        <TableRow key={property.id}>
          <TableCell className="px-4">
            <Link
              href={propertyRoute(property.id)}
              className="font-medium text-navy hover:text-petrol"
            >
              {formatUnitLocation(scheme, property)}
            </Link>
          </TableCell>
          <TableCell className="px-4 tabular-nums">{formatCoefficient(property.coefficient)}</TableCell>
          <TableCell className="px-4 tabular-nums">{formatMonthlyFee(property.monthlyFee)}</TableCell>
          <TableCell className="px-4 text-ink-soft">{occupancyLabel(property.occupancy)}</TableCell>
          <TableCell className="px-4 tabular-nums">{property.owners}</TableCell>
          <TableCell className="px-4 tabular-nums">{property.lessees}</TableCell>
          <TableCell className="px-4">
            <StatusPill {...PROPERTY_STATUS_LABELS[property.status]} />
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}
