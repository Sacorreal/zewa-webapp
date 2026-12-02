"use client";

import { ListFilters } from "@/components/shared/list-filters";

/** Búsqueda por clave o nombre y filtro por dominio, en la URL. */
export function CapabilitiesFilters({ domains }: { domains: readonly string[] }) {
  return (
    <ListFilters
      searchLabel="Buscar capacidades"
      searchPlaceholder="Buscar por clave o nombre"
      selects={[
        {
          param: "domain",
          label: "Dominio",
          allLabel: "Todos los dominios",
          options: domains.map((domain) => ({ value: domain, label: domain })),
          className: "sm:w-56",
        },
      ]}
    />
  );
}
