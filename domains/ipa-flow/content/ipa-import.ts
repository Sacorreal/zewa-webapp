import { unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp } from "@/lib/forms/csv-import";

/** Ayuda de la plantilla IPA (la genera zewa-api con las columnas de ubicación del conjunto). */
export const ipaCsvColumns = (scheme: UnitLocationScheme): CsvColumnHelp[] => [
  ...unitLocationCsvColumns(scheme, "tal como está en la estructura del conjunto"),
  { key: "motivo", required: true, description: "Motivo del proceso para esa unidad." },
];
