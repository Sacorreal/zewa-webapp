"use client";

import { ListFilters, type SelectFilter } from "@/components/shared/list-filters";
import {
  OCCUPANT_STATUS_LABELS,
  RELATION_LABELS,
} from "@/domains/properties/content/property-labels";
import { OCCUPANT_STATUSES, PROPERTY_RELATIONS } from "@/domains/properties/types/property.types";

const FILTERS: readonly SelectFilter[] = [
  {
    param: "relation",
    label: "Filtrar por relación",
    allLabel: "Propietarios y arrendatarios",
    options: PROPERTY_RELATIONS.map((relation) => ({
      value: relation,
      label: RELATION_LABELS[relation].plural,
    })),
  },
  {
    param: "status",
    label: "Filtrar por estado",
    allLabel: "Todos los estados",
    options: OCCUPANT_STATUSES.map((status) => ({
      value: status,
      label: OCCUPANT_STATUS_LABELS[status].label,
    })),
    className: "sm:w-44",
  },
];

export function CensusFilters() {
  return (
    <ListFilters
      searchLabel="Buscar en el censo"
      searchPlaceholder="Buscar por nombre, correo, documento o inmueble"
      selects={FILTERS}
    />
  );
}
