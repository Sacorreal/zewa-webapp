"use client";

import { ListFilters, type SelectFilter } from "@/components/shared/list-filters";
import { PROPERTY_STATUS_LABELS } from "../content/property-labels";
import { PROPERTY_STATUSES } from "../types/property.types";

const FILTERS: readonly SelectFilter[] = [
  {
    param: "status",
    label: "Filtrar por estado",
    allLabel: "Todos los estados",
    options: PROPERTY_STATUSES.map((status) => ({
      value: status,
      label: PROPERTY_STATUS_LABELS[status].label,
    })),
  },
];

export function PropertiesFilters() {
  return (
    <ListFilters
      searchLabel="Buscar inmuebles por torre o apartamento"
      searchPlaceholder="Buscar por torre o apartamento (p. ej. 1 101)"
      selects={FILTERS}
    />
  );
}
