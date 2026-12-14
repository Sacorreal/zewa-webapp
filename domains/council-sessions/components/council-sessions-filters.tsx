"use client";

import { ListFilters, type SelectFilter } from "@/components/shared/list-filters";
import { SESSION_STATUS_LABELS } from "../content/council-session-labels";
import { COUNCIL_SESSION_STATUSES } from "../types/council-sessions.types";

const YEARS_BACK = 5;

function yearFilter(currentYear: number): SelectFilter {
  const years = Array.from({ length: YEARS_BACK + 2 }, (_, index) => String(currentYear + 1 - index));
  return {
    param: "year",
    label: "Filtrar por año",
    allLabel: "Todos los años",
    options: years.map((year) => ({ value: year, label: year })),
  };
}

const STATUS_FILTER: SelectFilter = {
  param: "status",
  label: "Filtrar por estado",
  allLabel: "Todos los estados",
  options: COUNCIL_SESSION_STATUSES.map((status) => ({ value: status, label: SESSION_STATUS_LABELS[status].label })),
};

/** Búsqueda por código del acta, año y estado (en la URL). */
export function CouncilSessionsFilters({ currentYear }: { currentYear: number }) {
  return (
    <ListFilters
      searchLabel="Buscar sesiones por código del acta"
      searchPlaceholder="Buscar por acta (p. ej. ACTA-CA-2026-001)"
      selects={[yearFilter(currentYear), STATUS_FILTER]}
    />
  );
}
