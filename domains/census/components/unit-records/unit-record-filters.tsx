"use client";

import { ListFilters } from "@/components/shared/list-filters";
import { PET_KIND_LABELS, VEHICLE_KIND_LABELS } from "../../content/unit-record-labels";
import { PET_KINDS, VEHICLE_KINDS } from "../../types/unit-records.types";

const kindFilter = <K extends string>(kinds: readonly K[], labels: Record<K, string>, allLabel: string) => ({
  param: "kind",
  label: "Filtrar por clase",
  allLabel,
  options: kinds.map((kind) => ({ value: kind, label: labels[kind] })),
  className: "sm:w-48",
});

const VEHICLE_FILTERS = [kindFilter(VEHICLE_KINDS, VEHICLE_KIND_LABELS, "Todas las clases")];
const PET_FILTERS = [kindFilter(PET_KINDS, PET_KIND_LABELS, "Todos los tipos")];

export function VehicleFilters() {
  return (
    <ListFilters
      searchLabel="Buscar vehículos"
      searchPlaceholder="Buscar por placa, marca, color o inmueble"
      selects={VEHICLE_FILTERS}
    />
  );
}

export function PetFilters() {
  return (
    <ListFilters
      searchLabel="Buscar mascotas"
      searchPlaceholder="Buscar por nombre, raza o inmueble"
      selects={PET_FILTERS}
    />
  );
}
