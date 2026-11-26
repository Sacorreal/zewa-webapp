import { Building } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { propertyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import {
  PROPERTY_STATUS_LABELS,
  formatCoefficient,
  occupancyLabel,
  propertyLabel,
} from "../content/property-labels";
import type { Property } from "../types/property.types";

const COLUMNS = ["Inmueble", "Coeficiente", "Ocupación", "Propietarios", "Arrendatarios", "Estado"] as const;

export function PropertiesTable({ properties }: { properties: Property[] }) {
  if (properties.length === 0) {
    return (
      <EmptyState
        icon={Building}
        title="No hay inmuebles que coincidan"
        description="Ajusta los filtros, registra un inmueble o cárgalos desde un archivo CSV."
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
              {propertyLabel(property)}
            </Link>
          </TableCell>
          <TableCell className="px-4 tabular-nums">{formatCoefficient(property.coefficient)}</TableCell>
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
