"use client";

import { ListFilters, type SelectFilter } from "@/components/shared/list-filters";
import { SANCTION_STATUS_LABELS, sanctionTypeLabel } from "../content/sanction-labels";
import { SANCTION_PROCESS_STATUSES, SANCTION_PROCESS_TYPES } from "../types/sanction-process.types";

const FILTERS: readonly SelectFilter[] = [
  {
    param: "type",
    label: "Filtrar por tipo",
    allLabel: "Todos los tipos",
    options: SANCTION_PROCESS_TYPES.map((type) => ({ value: type, label: sanctionTypeLabel(type) })),
  },
  {
    param: "status",
    label: "Filtrar por estado",
    allLabel: "Todos los estados",
    options: SANCTION_PROCESS_STATUSES.map((status) => ({
      value: status,
      label: SANCTION_STATUS_LABELS[status].label,
    })),
  },
];

export function SanctionProcessesFilters() {
  return (
    <ListFilters
      searchLabel="Buscar procesos por código"
      searchPlaceholder="Buscar por código o unidad (p. ej. 21301)"
      selects={FILTERS}
    />
  );
}
