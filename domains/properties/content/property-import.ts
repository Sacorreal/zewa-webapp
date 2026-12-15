import { unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp } from "@/lib/forms/csv-import";

/** Expensa común: la comparten la carga de inmuebles (administrador) y la de estructura (ZEWA). */
export const MONTHLY_FEE_COLUMN: CsvColumnHelp = {
  key: "expensa_comun",
  required: false,
  description:
    "Expensa común mensual en pesos, sin decimales (p. ej. 350000 o 350.000). Vacío conserva el valor actual.",
};

/** Ayuda de la plantilla de inmuebles (la genera zewa-api con las columnas de ubicación del conjunto). */
export const propertyCsvColumns = (scheme: UnitLocationScheme): CsvColumnHelp[] => [
  ...unitLocationCsvColumns(scheme, "tal como está en la estructura del conjunto"),
  MONTHLY_FEE_COLUMN,
];
