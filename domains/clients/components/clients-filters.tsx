"use client";

import { ListFilters, type SelectFilter } from "@/components/shared/list-filters";
import { CLIENT_STATUS_LABELS } from "../content/client-labels";
import { CLIENT_STATUSES, type ClientSort } from "../types/client.types";

const SORT_OPTIONS: { value: ClientSort; label: string }[] = [
  { value: "createdAt:desc", label: "Más recientes" },
  { value: "createdAt:asc", label: "Más antiguos" },
];

const FILTERS: readonly SelectFilter[] = [
  {
    param: "status",
    label: "Filtrar por estado",
    allLabel: "Todos los estados",
    options: CLIENT_STATUSES.map((status) => ({
      value: status,
      label: CLIENT_STATUS_LABELS[status].label,
    })),
  },
  {
    param: "sort",
    label: "Ordenar por fecha de creación",
    options: SORT_OPTIONS,
    className: "sm:w-44",
  },
];

/** Búsqueda, estado y orden del listado de clientes. */
export function ClientsFilters() {
  return (
    <ListFilters
      searchLabel="Buscar clientes por nombre, sigla o NIT"
      searchPlaceholder="Buscar por nombre, sigla o NIT"
      selects={FILTERS}
    />
  );
}
