"use client";

import { ListFilters, type SelectFilter } from "@/components/shared/list-filters";
import { ASSEMBLY_STATUS_LABELS, ASSEMBLY_TYPE_LABELS } from "../content/assembly-labels";
import { ASSEMBLY_STATUSES, ASSEMBLY_TYPES } from "../types/assembly.types";

const FILTERS: readonly SelectFilter[] = [
  {
    param: "type",
    label: "Filtrar por tipo",
    allLabel: "Todos los tipos",
    options: ASSEMBLY_TYPES.map((type) => ({ value: type, label: ASSEMBLY_TYPE_LABELS[type] })),
  },
  {
    param: "status",
    label: "Filtrar por estado",
    allLabel: "Todos los estados",
    options: ASSEMBLY_STATUSES.map((status) => ({
      value: status,
      label: ASSEMBLY_STATUS_LABELS[status].label,
    })),
  },
];

export function AssembliesFilters() {
  return (
    <ListFilters
      searchLabel="Buscar asambleas por código"
      searchPlaceholder="Buscar por código (p. ej. ASM-2026-001)"
      selects={FILTERS}
    />
  );
}
