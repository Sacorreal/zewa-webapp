import { unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp } from "@/lib/forms/csv-import";

const COEFFICIENT_COLUMN: CsvColumnHelp = {
  key: "coeficiente",
  required: false,
  description:
    "Coeficiente de copropiedad en porcentaje (p. ej. 0,8532). Acepta coma decimal; vacío conserva el valor actual.",
};

/** Ayuda de la plantilla de coeficientes (la genera zewa-api con las columnas de ubicación del conjunto). */
export const propertyCsvColumns = (scheme: UnitLocationScheme): CsvColumnHelp[] => [
  ...unitLocationCsvColumns(scheme, "tal como está en la estructura del conjunto"),
  COEFFICIENT_COLUMN,
];
